"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  X,
  XCircle,
} from "lucide-react";
import { getShortMeaning } from "@/lib/kanji-data";
import { speakJapanese } from "@/lib/speech";
import type { LevelConfig, NormalizedKanjiItem, QuizType } from "@/types/kanji";

type QuizScope = "page" | "custom";
type CountPreset = 10 | 20 | 30 | "custom";

interface QuizQuestion {
  item: NormalizedKanjiItem;
  options: string[];
  correctAnswer: string;
}

interface QuizModeProps {
  level: LevelConfig;
  items: NormalizedKanjiItem[];
  pageNumber: number;
  onActiveChange?: (active: boolean) => void;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getQuizValue(item: NormalizedKanjiItem, type: QuizType): string {
  return type === "imi" ? getShortMeaning(item.meaning) : item.primaryReading;
}

function generateQuestions(
  level: LevelConfig,
  poolItems: NormalizedKanjiItem[],
  type: QuizType,
  limit: number
): QuizQuestion[] {
  const ordered = shuffle(poolItems).slice(0, Math.max(1, limit));
  return ordered.map((item) => {
    const correctAnswer = getQuizValue(item, type);
    const pool = poolItems
      .filter((other) => other.no !== item.no)
      .map((other) => getQuizValue(other, type));

    const uniqueDistractors = Array.from(
      new Set(pool.filter((val) => val && val !== correctAnswer))
    );

    let distractors = shuffle(uniqueDistractors).slice(0, 3);

    if (distractors.length < 3) {
      const globalPool = Array.from(
        new Set(
          level.allItems
            .map((other) => getQuizValue(other, type))
            .filter(
              (val) =>
                val && val !== correctAnswer && !distractors.includes(val)
            )
        )
      );
      distractors = [
        ...distractors,
        ...shuffle(globalPool).slice(0, 3 - distractors.length),
      ];
    }

    return {
      item,
      correctAnswer,
      options: shuffle([correctAnswer, ...distractors]),
    };
  });
}

export function QuizMode({
  level,
  items,
  pageNumber,
  onActiveChange,
}: QuizModeProps) {
  const [quizScope, setQuizScope] = useState<QuizScope>("page");
  const [rangeFrom, setRangeFrom] = useState<number>(1);
  const [rangeTo, setRangeTo] = useState<number>(() =>
    Math.min(level.totalPages, 3)
  );
  const [countPreset, setCountPreset] = useState<CountPreset>(20);
  const [customCountInput, setCustomCountInput] = useState<string>("15");
  const [pagePickerTarget, setPagePickerTarget] = useState<"from" | "to" | null>(
    null
  );

  useEffect(() => {
    if (!pagePickerTarget) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setPagePickerTarget(null);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pagePickerTarget]);

  const [quizType, setQuizType] = useState<QuizType>("imi");
  const [started, setStarted] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [wrongItems, setWrongItems] = useState<NormalizedKanjiItem[]>([]);
  const [finished, setFinished] = useState(false);

  const customPool = useMemo(() => {
    const start = Math.min(rangeFrom, rangeTo);
    const end = Math.max(rangeFrom, rangeTo);
    return level.pages
      .filter((p) => p.page >= start && p.page <= end)
      .flatMap((p) => p.items);
  }, [level.pages, rangeFrom, rangeTo]);

  const maxAvailable = quizScope === "page" ? items.length : customPool.length;

  const effectiveCount = useMemo(() => {
    if (quizScope === "page") return items.length;
    if (maxAvailable === 0) return 0;
    const requested =
      countPreset === "custom" ? Number(customCountInput) : countPreset;
    if (!Number.isFinite(requested) || requested < 1) return 1;
    return Math.min(Math.floor(requested), maxAvailable);
  }, [quizScope, items.length, maxAvailable, countPreset, customCountInput]);

  const rangeLabel = useMemo(() => {
    if (quizScope === "page") return `Halaman ${pageNumber}`;
    const start = Math.min(rangeFrom, rangeTo);
    const end = Math.max(rangeFrom, rangeTo);
    return start === end ? `Halaman ${start}` : `Halaman ${start}–${end}`;
  }, [quizScope, pageNumber, rangeFrom, rangeTo]);

  const handleFromChange = (val: number) => {
    setRangeFrom(val);
    if (val > rangeTo) {
      setRangeTo(val);
    }
  };

  const handleToChange = (val: number) => {
    setRangeTo(val);
    if (val < rangeFrom) {
      setRangeFrom(val);
    }
  };

  const startQuiz = useCallback(
    (type: QuizType = quizType) => {
      const pool = quizScope === "page" ? items : customPool;
      if (pool.length === 0) return;
      const limit = quizScope === "page" ? pool.length : effectiveCount;
      const q = generateQuestions(level, pool, type, limit);
      setQuestions(q);
      setCurrentIdx(0);
      setSelectedOption(null);
      setScore(0);
      setWrongItems([]);
      setFinished(false);
      setStarted(true);
      onActiveChange?.(true);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    },
    [level, items, customPool, quizScope, effectiveCount, quizType, onActiveChange]
  );

  const exitQuiz = useCallback(() => {
    setStarted(false);
    setFinished(false);
    setSelectedOption(null);
    onActiveChange?.(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [onActiveChange]);

  const handleSelectOption = (option: string) => {
    if (selectedOption !== null) return;
    const current = questions[currentIdx];
    if (!current) return;

    setSelectedOption(option);
    if (option === current.correctAnswer) {
      setScore((prev) => prev + 1);
    } else {
      setWrongItems((prev) => [...prev, current.item]);
    }
  };

  const handleNextQuestion = () => {
    if (currentIdx + 1 >= questions.length) {
      setFinished(true);
    } else {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
    }
  };

  // Start screen
  if (!started) {
    const presets: CountPreset[] = [10, 20, 30, "custom"];
    const showScopeSwitch = level.totalPages > 1;
    const isTooFewForQuiz = level.allItems.length < 4;

    return (
      <div className="clay-surface mx-auto max-w-lg rounded-[32px] p-5 text-center sm:p-8">
        <div
          className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl sm:h-14 sm:w-14 ${level.accentSoftClass} ${level.accentTextClass}`}
        >
          <Trophy className="h-6 w-6 sm:h-7 sm:w-7" />
        </div>
        <h2 className="mt-3.5 text-lg font-extrabold text-[#F4F2FA] sm:mt-4 sm:text-xl">
          Kuis {level.title}
          {showScopeSwitch
            ? ` — ${quizScope === "page" ? `Halaman ${pageNumber}` : "Kuis Bebas"}`
            : ""}
        </h2>
        <p className="mt-1.5 text-xs text-[#9A94B0] sm:text-sm">
          {quizScope === "page"
            ? `${items.length} soal pilihan ganda acak dengan 4 opsi jawaban.`
            : `${effectiveCount} soal acak dari ${rangeLabel} dengan 4 opsi jawaban.`}
        </p>

        {/* Segmented Switch: Halaman Ini / Kuis Bebas */}
        {showScopeSwitch && (
        <div className="mt-5">
          <div
            className="clay-inset grid grid-cols-2 gap-1 rounded-[20px] p-1"
            role="tablist"
            aria-label="Cakupan kuis"
          >
            {(
              [
                { id: "page", label: "Halaman Ini" },
                { id: "custom", label: "Kuis Bebas" },
              ] as const
            ).map((tab) => {
              const active = quizScope === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setQuizScope(tab.id)}
                  className={`min-h-[40px] cursor-pointer rounded-[16px] px-3 text-xs font-extrabold sm:text-sm ${
                    active ? "text-white" : "text-[#9A94B0]"
                  }`}
                  style={
                    active
                      ? {
                          background: level.accentBarStyle,
                          boxShadow:
                            "inset 1px 1px 2px rgba(255,255,255,0.22), 0 4px 10px rgba(0,0,0,0.3)",
                        }
                      : undefined
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
        )}

        {/* Custom Quiz Settings */}
        {quizScope === "custom" && (
          <div className="clay-inset mt-4 space-y-4 rounded-[22px] p-4 text-left">
            {/* 1. Range of Pages */}
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A94B0]">
                  Pilih Halaman
                </p>
                <span className="text-[11px] font-bold text-[#F4F2FA]">
                  {customPool.length} kanji tersedia
                </span>
              </div>
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-[#9A94B0]">
                    Dari
                  </span>
                  <button
                    type="button"
                    onClick={() => setPagePickerTarget("from")}
                    className={`clay-elevated flex h-10 w-full cursor-pointer items-center justify-center rounded-[14px] px-3 text-xs font-extrabold text-[#F4F2FA] sm:text-sm ${
                      pagePickerTarget === "from"
                        ? `border ${level.accentBorderClass}`
                        : ""
                    }`}
                  >
                    Hal. {rangeFrom}
                  </button>
                </div>

                <span className="mt-4 text-xs font-bold text-[#9A94B0]">–</span>

                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-[#9A94B0]">
                    Sampai
                  </span>
                  <button
                    type="button"
                    onClick={() => setPagePickerTarget("to")}
                    className={`clay-elevated flex h-10 w-full cursor-pointer items-center justify-center rounded-[14px] px-3 text-xs font-extrabold text-[#F4F2FA] sm:text-sm ${
                      pagePickerTarget === "to"
                        ? `border ${level.accentBorderClass}`
                        : ""
                    }`}
                  >
                    Hal. {rangeTo}
                  </button>
                </div>
              </div>
            </div>

            {/* 2. Question Count */}
            <div>
              <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-[#9A94B0]">
                Jumlah Soal
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {presets.map((preset) => {
                  const active = countPreset === preset;
                  const disabled =
                    typeof preset === "number" && preset > customPool.length;
                  return (
                    <button
                      key={String(preset)}
                      type="button"
                      disabled={disabled}
                      onClick={() => setCountPreset(preset)}
                      className={`min-h-[38px] rounded-full px-2 text-xs font-extrabold ${
                        disabled
                          ? "bg-white/[0.04] text-[#9A94B0]/40"
                          : active
                          ? "text-white"
                          : "clay-elevated text-[#9A94B0]"
                      }`}
                      style={
                        active && !disabled
                          ? {
                              background: level.accentBarStyle,
                              boxShadow:
                                "inset 1px 1px 2px rgba(255,255,255,0.22), 0 3px 8px rgba(0,0,0,0.3)",
                            }
                          : undefined
                      }
                    >
                      {preset === "custom" ? "Isi" : preset}
                    </button>
                  );
                })}
              </div>

              {countPreset === "custom" && (
                <div className="mt-2.5 flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, customPool.length)}
                    value={customCountInput}
                    onChange={(e) => setCustomCountInput(e.target.value)}
                    onBlur={() => {
                      const n = Number(customCountInput);
                      if (!Number.isFinite(n) || n < 1) {
                        setCustomCountInput("1");
                      } else if (n > customPool.length) {
                        setCustomCountInput(String(customPool.length));
                      } else {
                        setCustomCountInput(String(Math.floor(n)));
                      }
                    }}
                    placeholder={`1–${customPool.length}`}
                    aria-label="Jumlah soal kustom"
                    className="clay-elevated h-10 w-28 rounded-[14px] px-3 text-sm font-bold text-[#F4F2FA] focus:outline-none focus:ring-2 focus:ring-white/15"
                  />
                  <span className="text-xs font-medium text-[#9A94B0]">
                    maks. {customPool.length} soal
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tipe Kuis */}
        <div className="mt-5 text-left">
          <p className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-[#9A94B0]">
            Pilih Tipe Kuis
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setQuizType("imi")}
              className={`clay-pressable rounded-[22px] p-4 text-left ${
                quizType === "imi"
                  ? "text-white"
                  : "clay-elevated text-[#9A94B0]"
              }`}
              style={
                quizType === "imi"
                  ? {
                      background: level.accentBarStyle,
                      boxShadow:
                        "inset 1.5px 1.5px 3px rgba(255,255,255,0.22), 0 6px 14px rgba(0,0,0,0.3)",
                    }
                  : undefined
              }
            >
              <p className="text-sm font-extrabold">Tebak Arti</p>
              <p className="mt-1 text-xs opacity-80">
                Dari kanji ke arti bahasa Indonesia
              </p>
            </button>

            <button
              type="button"
              onClick={() => setQuizType("yomikata")}
              className={`clay-pressable rounded-[22px] p-4 text-left ${
                quizType === "yomikata"
                  ? "text-white"
                  : "clay-elevated text-[#9A94B0]"
              }`}
              style={
                quizType === "yomikata"
                  ? {
                      background: level.accentBarStyle,
                      boxShadow:
                        "inset 1.5px 1.5px 3px rgba(255,255,255,0.22), 0 6px 14px rgba(0,0,0,0.3)",
                    }
                  : undefined
              }
            >
              <p className="text-sm font-extrabold">Tebak Bacaan</p>
              <p className="mt-1 text-xs opacity-80">
                Dari kanji ke cara baca utama
              </p>
            </button>
          </div>
        </div>

        {isTooFewForQuiz && (
          <p className="mt-5 rounded-2xl border border-amber-400/25 bg-amber-500/10 px-4 py-2.5 text-xs font-bold text-amber-300">
            Tambahkan minimal 4 kanji untuk memulai kuis
          </p>
        )}

        <button
          type="button"
          disabled={effectiveCount === 0 || isTooFewForQuiz}
          onClick={() => startQuiz(quizType)}
          className="clay-pressable mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-[20px] text-sm font-extrabold text-white disabled:opacity-50"
          style={{
            background: level.accentBarStyle,
            boxShadow:
              "inset 1.5px 1.5px 3px rgba(255,255,255,0.24), inset -2px -3px 6px rgba(0,0,0,0.32), 0 8px 18px rgba(0,0,0,0.35)",
          }}
        >
          <Play className="h-4 w-4" />
          Mulai Kuis
        </button>

        {/* Custom Page Picker Modal (rendered in portal above sticky header) */}
        {pagePickerTarget &&
          typeof document !== "undefined" &&
          createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center sm:p-4"
              onClick={() => setPagePickerTarget(null)}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="page-picker-modal-title"
                onClick={(e) => e.stopPropagation()}
                className="clay-surface w-full max-w-sm rounded-[28px] p-5 text-left"
              >
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div>
                    <h3
                      id="page-picker-modal-title"
                      className="text-base font-extrabold text-[#F4F2FA]"
                    >
                      {pagePickerTarget === "from"
                        ? "Pilih Halaman Awal"
                        : "Pilih Halaman Akhir"}
                    </h3>
                    <p className="text-[11px] font-medium text-[#9A94B0]">
                      Rentang saat ini: Hal. {Math.min(rangeFrom, rangeTo)}–
                      {Math.max(rangeFrom, rangeTo)} ({level.totalPages} halaman)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPagePickerTarget(null)}
                    aria-label="Tutup pilihan halaman"
                    className="clay-elevated flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#9A94B0]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="no-scrollbar grid max-h-[55vh] grid-cols-4 gap-2 overflow-y-auto pb-1 sm:grid-cols-5">
                  {level.pages.map((p) => {
                    const isSelected =
                      pagePickerTarget === "from"
                        ? p.page === rangeFrom
                        : p.page === rangeTo;
                    const inRange =
                      p.page >= Math.min(rangeFrom, rangeTo) &&
                      p.page <= Math.max(rangeFrom, rangeTo);

                    return (
                      <button
                        key={p.page}
                        type="button"
                        onClick={() => {
                          if (pagePickerTarget === "from") {
                            handleFromChange(p.page);
                          } else {
                            handleToChange(p.page);
                          }
                          setPagePickerTarget(null);
                        }}
                        className={`flex min-h-[52px] cursor-pointer flex-col items-center justify-center rounded-[16px] px-2 py-1.5 text-center ${
                          isSelected
                            ? "text-white"
                            : inRange
                            ? `border ${level.accentBorderClass} ${level.accentSoftClass} ${level.accentTextClass}`
                            : "clay-elevated text-[#F4F2FA]/85"
                        }`}
                        style={
                          isSelected
                            ? {
                                background: level.accentBarStyle,
                                boxShadow:
                                  "inset 1px 1px 2px rgba(255,255,255,0.24), 0 4px 10px rgba(0,0,0,0.3)",
                              }
                            : undefined
                        }
                      >
                        <span className="text-sm font-extrabold leading-tight">
                          {p.page}
                        </span>
                        <span
                          className={`text-[10px] font-bold ${
                            isSelected ? "text-white/80" : "text-[#9A94B0]"
                          }`}
                        >
                          {p.items.length} item
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRangeFrom(1);
                      setRangeTo(level.totalPages);
                      setPagePickerTarget(null);
                    }}
                    className="clay-elevated h-10 flex-1 cursor-pointer rounded-[16px] px-3 text-xs font-bold text-[#F4F2FA]"
                  >
                    Semua Halaman (1–{level.totalPages})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPagePickerTarget(null)}
                    className="h-10 cursor-pointer rounded-[16px] px-4 text-xs font-bold text-[#9A94B0]"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )}
      </div>
    );
  }

  // Summary screen
  if (finished) {
    const total = questions.length;
    const percent = total > 0 ? Math.round((score / total) * 100) : 0;

    return (
      <div className="mx-auto max-w-xl space-y-5">
        <div className="clay-surface rounded-[32px] p-6 text-center sm:p-8">
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ring-1 ${
              percent >= 80
                ? "bg-emerald-500/15 text-emerald-400 ring-emerald-500/30"
                : percent >= 50
                ? `${level.accentSoftClass} ${level.accentTextClass} ${level.accentRingClass}`
                : "bg-amber-500/15 text-amber-400 ring-amber-500/30"
            }`}
          >
            <Trophy className="h-7 w-7" />
          </div>

          <h2 className="mt-4 text-xl font-extrabold text-[#F4F2FA]">
            Kuis Selesai!
          </h2>
          <p className="mt-1 text-sm text-[#9A94B0]">
            {level.title} • {rangeLabel} • Tebak{" "}
            {quizType === "imi" ? "Arti" : "Bacaan"}
          </p>

          <div className="mt-5 flex items-center justify-center gap-6">
            <div>
              <p className="text-3xl font-extrabold text-[#F4F2FA]">
                {percent}%
              </p>
              <p className="text-xs font-medium text-[#9A94B0]">Akurasi</p>
            </div>
            <div className="h-10 w-px bg-white/10" />
            <div>
              <p className="text-3xl font-extrabold text-emerald-400">{score}</p>
              <p className="text-xs font-medium text-[#9A94B0]">Benar</p>
            </div>
            <div className="h-10 w-px bg-white/10" />
            <div>
              <p className="text-3xl font-extrabold text-rose-400">
                {wrongItems.length}
              </p>
              <p className="text-xs font-medium text-[#9A94B0]">Salah</p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => startQuiz(quizType)}
              className="clay-pressable flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-[18px] text-sm font-extrabold text-white sm:flex-1"
              style={{
                background: level.accentBarStyle,
                boxShadow:
                  "inset 1.5px 1.5px 3px rgba(255,255,255,0.22), 0 6px 14px rgba(0,0,0,0.3)",
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Ulangi Kuis
            </button>
            <button
              type="button"
              onClick={exitQuiz}
              className="clay-elevated clay-pressable flex h-12 w-full shrink-0 items-center justify-center rounded-[18px] text-sm font-bold text-[#F4F2FA] sm:flex-1"
            >
              Kembali
            </button>
          </div>
        </div>

        {wrongItems.length > 0 && (
          <div className="clay-surface rounded-[28px] p-5">
            <h3 className="text-sm font-extrabold text-[#F4F2FA]">
              Perlu Dipelajari Lagi ({wrongItems.length})
            </h3>
            <div className="mt-3 divide-y divide-white/[0.06]">
              {wrongItems.map((item) => (
                <div
                  key={item.no}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-jp text-lg font-bold text-[#F4F2FA]">
                        {item.kanji}
                      </span>
                      <span
                        className={`font-jp text-sm font-bold ${level.accentTextClass}`}
                      >
                        {item.primaryReading}
                      </span>
                    </div>
                    <p className="text-xs text-[#9A94B0]">{item.meaning}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakJapanese(item.primaryReading)}
                    className="clay-elevated clay-pressable flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-[#9A94B0]"
                    aria-label={`Putar audio ${item.kanji} (${item.primaryReading})`}
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const current = questions[currentIdx];
  if (!current) return null;

  const progressPct = Math.round(((currentIdx + 1) / questions.length) * 100);
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === current.correctAnswer;

  return (
    <div className="mx-auto max-w-xl space-y-4">
      {/* Focused Quiz Header */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={exitQuiz}
          className="clay-elevated clay-pressable inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold text-[#F4F2FA]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Keluar</span>
        </button>

        <div className="flex items-center gap-2.5 text-xs">
          <span className="font-bold text-[#F4F2FA]">
            {level.shortLabel}{" "}
            {quizScope === "page"
              ? `Hal. ${pageNumber}`
              : rangeLabel.replace("Halaman", "Hal.")}{" "}
            • {currentIdx + 1}/{questions.length}
          </span>
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 font-extrabold text-emerald-300">
            Skor {score}
          </span>
        </div>
      </div>

      <div className="clay-inset h-2 w-full overflow-hidden rounded-full p-0.5">
        <motion.div
          className="h-full rounded-full"
          style={{ background: level.accentBarStyle }}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.25 }}
        />
      </div>

      {/* Question Card */}
      <motion.div
        key={currentIdx}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="clay-surface rounded-[32px] p-5 sm:p-7"
      >
        <div className="flex items-center justify-between">
          <span className="clay-inset rounded-full px-3 py-1 text-xs font-bold text-[#9A94B0]">
            Tebak {quizType === "imi" ? "Arti" : "Bacaan"}
          </span>
          <button
            type="button"
            onClick={() => speakJapanese(current.item.primaryReading)}
            className="clay-elevated clay-pressable flex h-10 w-10 items-center justify-center rounded-2xl text-[#9A94B0]"
            aria-label={`Putar audio ${current.item.kanji} (${current.item.primaryReading})`}
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>

        <div className="py-6 text-center sm:py-8">
          <p className="font-jp text-5xl font-bold tracking-tight text-[#F4F2FA] sm:text-6xl">
            {current.item.kanji}
          </p>
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {current.options.map((option) => {
            const isSelected = selectedOption === option;
            const isRight = option === current.correctAnswer;

            let optionClass = "clay-elevated clay-pressable text-[#F4F2FA]";
            if (isAnswered) {
              if (isRight) {
                optionClass =
                  "border border-emerald-500/60 bg-emerald-500/15 text-emerald-200";
              } else if (isSelected && !isRight) {
                optionClass =
                  "border border-rose-500/60 bg-rose-500/15 text-rose-200";
              } else {
                optionClass = "clay-inset text-[#9A94B0]/60 opacity-65";
              }
            }

            return (
              <button
                key={option}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelectOption(option)}
                className={`flex min-h-[54px] items-center justify-between gap-2 rounded-[20px] px-4 py-3 text-left text-sm font-bold ${optionClass} ${
                  quizType === "yomikata" ? "font-jp text-base" : ""
                }`}
              >
                <span className="leading-snug">{option}</span>
                {isAnswered && isRight && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                )}
                {isAnswered && isSelected && !isRight && (
                  <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback + Next */}
        {isAnswered && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="clay-inset mt-5 flex flex-col gap-3 rounded-[22px] p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p
                className={`text-sm font-extrabold ${
                  isCorrect ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {isCorrect ? "Benar!" : "Kurang tepat"}
              </p>
              <p className="mt-0.5 text-xs text-[#9A94B0]">
                <span className="font-jp font-bold text-[#F4F2FA]">
                  {current.item.kanji}
                </span>{" "}
                ({current.item.primaryReading}) — {current.item.meaning}
              </p>
            </div>
            <button
              type="button"
              onClick={handleNextQuestion}
              className="clay-pressable inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-[18px] px-5 text-sm font-extrabold text-white"
              style={{
                background: level.accentBarStyle,
                boxShadow:
                  "inset 1px 1px 2px rgba(255,255,255,0.22), 0 4px 10px rgba(0,0,0,0.3)",
              }}
            >
              <span>
                {currentIdx + 1 >= questions.length ? "Lihat Skor" : "Lanjut"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
