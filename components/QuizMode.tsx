"use client";

import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  XCircle,
} from "lucide-react";
import { getShortMeaning } from "@/lib/kanji-data";
import { speakJapanese } from "@/lib/speech";
import type { LevelConfig, NormalizedKanjiItem, QuizType } from "@/types/kanji";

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
  items: NormalizedKanjiItem[],
  type: QuizType
): QuizQuestion[] {
  const ordered = shuffle(items);
  return ordered.map((item) => {
    const correctAnswer = getQuizValue(item, type);
    const pool = items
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
  const [quizType, setQuizType] = useState<QuizType>("imi");
  const [started, setStarted] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [wrongItems, setWrongItems] = useState<NormalizedKanjiItem[]>([]);
  const [finished, setFinished] = useState(false);

  const startQuiz = useCallback(
    (type: QuizType = quizType) => {
      const q = generateQuestions(level, items, type);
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
    [level, items, quizType, onActiveChange]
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
    return (
      <div className="clay-surface mx-auto max-w-lg rounded-[32px] p-6 text-center sm:p-8">
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${level.accentSoftClass} ${level.accentTextClass}`}
        >
          <Trophy className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-xl font-extrabold text-[#F4F2FA]">
          Kuis {level.title} — Halaman {pageNumber}
        </h2>
        <p className="mt-1.5 text-sm text-[#9A94B0]">
          {items.length} soal pilihan ganda acak dengan 4 opsi jawaban.
        </p>

        <div className="mt-6 text-left">
          <p className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-[#9A94B0]">
            Pilih Tipe Kuis
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setQuizType("imi")}
              className={`clay-pressable rounded-[22px] p-4 text-left transition-all ${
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
              className={`clay-pressable rounded-[22px] p-4 text-left transition-all ${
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

        <button
          type="button"
          onClick={() => startQuiz(quizType)}
          className="clay-pressable mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-[20px] text-sm font-extrabold text-white"
          style={{
            background: level.accentBarStyle,
            boxShadow:
              "inset 1.5px 1.5px 3px rgba(255,255,255,0.24), inset -2px -3px 6px rgba(0,0,0,0.32), 0 8px 18px rgba(0,0,0,0.35)",
          }}
        >
          <Play className="h-4 w-4" />
          Mulai Kuis
        </button>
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
            {level.title} • Halaman {pageNumber} • Tebak{" "}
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
              className="clay-pressable flex h-12 flex-1 items-center justify-center gap-2 rounded-[18px] text-sm font-extrabold text-white"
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
              className="clay-elevated clay-pressable flex h-12 flex-1 items-center justify-center rounded-[18px] text-sm font-bold text-[#F4F2FA]"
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
            {level.shortLabel} Hal. {pageNumber} • {currentIdx + 1}/
            {questions.length}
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

            let optionClass =
              "clay-elevated clay-pressable text-[#F4F2FA]";
            if (isAnswered) {
              if (isRight) {
                optionClass =
                  "border border-emerald-500/60 bg-emerald-500/15 text-emerald-200";
              } else if (isSelected && !isRight) {
                optionClass =
                  "border border-rose-500/60 bg-rose-500/15 text-rose-200";
              } else {
                optionClass =
                  "clay-inset text-[#9A94B0]/60 opacity-65";
              }
            }

            return (
              <button
                key={option}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelectOption(option)}
                className={`flex min-h-[54px] items-center justify-between gap-2 rounded-[20px] px-4 py-3 text-left text-sm font-bold transition-all ${optionClass} ${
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
