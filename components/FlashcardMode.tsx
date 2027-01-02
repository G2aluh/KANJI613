"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Infinity as InfinityIcon,
  LayoutGrid,
  RotateCw,
  Shuffle,
  Trophy,
  Volume2,
  X,
} from "lucide-react";
import { formatRemainingTime } from "@/lib/kanji-data";
import { speakJapanese } from "@/lib/speech";
import type { LevelConfig, NormalizedKanjiItem } from "@/types/kanji";

const REVIEW_OPTIONS = [
  { label: "30 dtk", ms: 30 * 1000 },
  { label: "1 menit", ms: 60 * 1000 },
  { label: "10 menit", ms: 10 * 60 * 1000 },
  { label: "40 menit", ms: 40 * 60 * 1000 },
] as const;

interface FlashcardModeProps {
  level: LevelConfig;
  items: NormalizedKanjiItem[];
  pageNumber: number;
  isMemorized: (no: number) => boolean;
  isPermanent: (no: number) => boolean;
  isDueReview: (no: number) => boolean;
  getRemainingMs: (no: number) => number;
  onToggleMemorized: (no: number) => void;
  onMarkPermanent?: (no: number) => void;
  onScheduleReview?: (no: number, durationMs: number) => void;
  onGoToPage?: (page: number) => void;
  onGoToQuiz?: () => void;
  onGoToList?: () => void;
}

function shuffleArray<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function FlashcardMode({
  level,
  items,
  pageNumber,
  isMemorized,
  isPermanent,
  isDueReview,
  getRemainingMs,
  onToggleMemorized,
  onMarkPermanent,
  onScheduleReview,
  onGoToPage,
  onGoToQuiz,
  onGoToList,
}: FlashcardModeProps) {
  const [shuffled, setShuffled] = useState(false);
  const [shuffleOrder, setShuffleOrder] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showReviewOptions, setShowReviewOptions] = useState(false);
  const [toast, setToast] = useState<{
    id: number;
    kanji: string;
    type: "temporary" | "permanent";
    label?: string;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const triggerToast = useCallback(
    (kanji: string, type: "temporary" | "permanent", label?: string) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), kanji, type, label });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 3500);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleMarkMemorized = useCallback(
    (item: NormalizedKanjiItem) => {
      if (onMarkPermanent) {
        onMarkPermanent(item.no);
      } else {
        onToggleMemorized(item.no);
      }
      setShowReviewOptions(false);
      setIsFlipped(false);
      triggerToast(item.kanji, "permanent");
    },
    [onMarkPermanent, onToggleMemorized, triggerToast]
  );

  const handleScheduleReview = useCallback(
    (item: NormalizedKanjiItem, durationMs: number, label: string) => {
      if (onScheduleReview) {
        onScheduleReview(item.no, durationMs);
      } else {
        onToggleMemorized(item.no);
      }
      setShowReviewOptions(false);
      setIsFlipped(false);
      triggerToast(item.kanji, "temporary", label);
    },
    [onScheduleReview, onToggleMemorized, triggerToast]
  );

  // Exclude all currently memorized kanji (both permanent and active 60m cooldown)
  const availableItems = useMemo(
    () => items.filter((item) => !isMemorized(item.no)),
    [items, isMemorized]
  );

  const hiddenPermanentCount = useMemo(
    () => items.filter((item) => isPermanent(item.no)).length,
    [items, isPermanent]
  );
  const hiddenCooldownCount =
    items.length - availableItems.length - hiddenPermanentCount;
  const allPermanent = items.length > 0 && hiddenPermanentCount === items.length;

  const deck = useMemo(() => {
    if (!shuffled || shuffleOrder.length === 0) {
      return availableItems;
    }
    const orderMap = new Map(shuffleOrder.map((no, i) => [no, i]));
    return [...availableItems].sort(
      (a, b) => (orderMap.get(a.no) ?? 9999) - (orderMap.get(b.no) ?? 9999)
    );
  }, [availableItems, shuffled, shuffleOrder]);

  const safeIndex = deck.length > 0 ? Math.min(index, deck.length - 1) : 0;
  const current = deck[safeIndex];

  const handleNext = useCallback(() => {
    if (deck.length === 0) return;
    setIsFlipped(false);
    setShowReviewOptions(false);
    setIndex((prev) => (prev + 1) % deck.length);
  }, [deck.length]);

  const handlePrev = useCallback(() => {
    if (deck.length === 0) return;
    setIsFlipped(false);
    setShowReviewOptions(false);
    setIndex((prev) => (prev - 1 + deck.length) % deck.length);
  }, [deck.length]);

  const handleToggleShuffle = () => {
    setShuffled((prev) => {
      const next = !prev;
      if (next) {
        setShuffleOrder(shuffleArray(availableItems.map((item) => item.no)));
      } else {
        setShuffleOrder([]);
      }
      setIndex(0);
      setIsFlipped(false);
      return next;
    });
  };

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (
        !current ||
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key.toLowerCase() === "a") {
        e.preventDefault();
        speakJapanese(current.primaryReading);
      } else if (e.key.toLowerCase() === "h") {
        e.preventDefault();
        handleMarkMemorized(current);
      } else if (e.key.toLowerCase() === "t") {
        e.preventDefault();
        setShowReviewOptions((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [current, handleNext, handlePrev, handleMarkMemorized]);

  const toastElement = toast ? (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      className={`clay-surface fixed left-4 right-4 top-3 z-50 flex items-center gap-3 rounded-[22px] border px-4 py-3 sm:bottom-5 sm:left-auto sm:right-5 sm:top-auto sm:w-full sm:max-w-sm ${
        toast.type === "permanent"
          ? "border-sky-500/50 bg-[#121c29]"
          : "border-emerald-500/50 bg-[#11201b]"
      }`}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          toast.type === "permanent"
            ? "bg-sky-500/20 text-sky-300"
            : "bg-emerald-500/20 text-emerald-300"
        }`}
      >
        {toast.type === "permanent" ? (
          <InfinityIcon className="h-4 w-4" />
        ) : (
          <Clock className="h-4 w-4" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={`text-sm font-extrabold leading-snug ${
            toast.type === "permanent" ? "text-sky-200" : "text-emerald-200"
          }`}
        >
          <span className="font-jp">{toast.kanji}</span>{" "}
          {toast.type === "permanent"
            ? "sudah hafal!"
            : "ditandai hafal!"}
        </p>
        <p className="text-xs font-medium text-[#9A94B0]">
          {toast.type === "permanent"
            ? "Bisa dicek kembali di mode Daftar."
            : `Akan muncul lagi untuk ditinjau dalam ${toast.label ?? "1 jam"}.`}
        </p>
      </div>

      {toast.type === "permanent" && onGoToList && (
        <button
          type="button"
          onClick={() => {
            dismissToast();
            onGoToList();
          }}
          className="shrink-0 rounded-full bg-sky-500/20 px-3 py-1.5 text-xs font-bold text-sky-200"
        >
          Cek
        </button>
      )}

      <button
        type="button"
        onClick={dismissToast}
        aria-label="Tutup notifikasi"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#9A94B0]"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  ) : null;

  // All kanji in this page are memorized!
  if (deck.length === 0) {
    const hasNextPage = pageNumber < level.totalPages;

    return (
      <>
        <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
        className={`clay-surface mx-auto max-w-lg rounded-[32px] border p-6 text-center sm:p-8 ${
          allPermanent ? "border-sky-500/45" : "border-emerald-500/45"
        }`}
      >
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ring-1 ${
            allPermanent
              ? "bg-sky-500/15 text-sky-400 ring-sky-500/35"
              : "bg-emerald-500/15 text-emerald-400 ring-emerald-500/35"
          }`}
        >
          <Trophy className="h-8 w-8" />
        </div>

        <span
          className={`mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ${
            allPermanent
              ? "bg-sky-500/15 text-sky-300 ring-sky-500/25"
              : "bg-emerald-500/15 text-emerald-300 ring-emerald-500/25"
          }`}
        >
          {allPermanent ? (
            <>
              <InfinityIcon className="h-3.5 w-3.5" />
              Hafal
            </>
          ) : (
            <>
              <Clock className="h-3.5 w-3.5" />
              {hiddenCooldownCount} menunggu review 1 jam
            </>
          )}
        </span>

        <h2 className="mt-3 text-xl font-extrabold text-[#F4F2FA] sm:text-2xl">
          Halaman {pageNumber} Sudah Dihafal!
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#9A94B0]">
          {allPermanent ? (
            <>
              Luar biasa! Seluruh{" "}
              <span className="font-bold text-sky-300">
                {items.length} kanji
              </span>{" "}
              di halaman ini sudah hafal sehingga tidak muncul lagi di
              flashcard.
            </>
          ) : (
            <>
              Semua{" "}
              <span className="font-bold text-emerald-300">
                {items.length} kanji
              </span>{" "}
              sudah dihafal (
              <span className="font-bold text-sky-300">
                {hiddenPermanentCount} hafal
              </span>
              ,{" "}
              <span className="font-bold text-emerald-300">
                {hiddenCooldownCount} menunggu review
              </span>
              ). Kanji sementara akan otomatis muncul kembali di flashcard
              setelah 60 menit.
            </>
          )}
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          {hasNextPage && onGoToPage && (
            <button
              type="button"
              onClick={() => onGoToPage(pageNumber + 1)}
              className="clay-pressable flex h-11 w-full items-center justify-center gap-2 rounded-[18px] text-sm font-bold text-white"
              style={{
                background: allPermanent
                  ? "linear-gradient(90deg, #0284c7 0%, #38bdf8 100%)"
                  : "linear-gradient(90deg, #047857 0%, #10b981 100%)",
                boxShadow:
                  "inset 1px 1px 2px rgba(255,255,255,0.22), 0 4px 10px rgba(0,0,0,0.3)",
              }}
            >
              <span>Lanjut ke Halaman {pageNumber + 1}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {onGoToQuiz && (
              <button
                type="button"
                onClick={onGoToQuiz}
                className="clay-pressable flex h-11 items-center justify-center gap-2 rounded-[18px] text-sm font-bold text-white"
                style={{
                  background: level.accentBarStyle,
                  boxShadow:
                    "inset 1px 1px 2px rgba(255,255,255,0.22), 0 4px 10px rgba(0,0,0,0.3)",
                }}
              >
                <Trophy className="h-4 w-4" />
                <span>Uji di Kuis</span>
              </button>
            )}
            {onGoToList && (
              <button
                type="button"
                onClick={onGoToList}
                className="clay-elevated clay-pressable flex h-11 items-center justify-center gap-2 rounded-[18px] text-sm font-bold text-[#F4F2FA]"
              >
                <LayoutGrid className="h-4 w-4" />
                <span>Lihat Daftar</span>
              </button>
            )}
          </div>
        </div>
        </motion.div>
        {toastElement}
      </>
    );
  }

  const memorized = isMemorized(current.no);
  const due = isDueReview(current.no);
  const remaining = getRemainingMs(current.no);
  const progressPct = Math.round(((safeIndex + 1) / deck.length) * 100);

  return (
    <div className="mx-auto max-w-xl space-y-5">
      {/* Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-extrabold text-[#F4F2FA]">
            Kartu {safeIndex + 1} / {deck.length}
          </span>
          <span className="text-[#9A94B0]">• Hal. {pageNumber}</span>
          {hiddenCooldownCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
              {hiddenCooldownCount} tinjau
            </span>
          )}
          {hiddenPermanentCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-bold text-sky-300">
              {hiddenPermanentCount} hafal
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleToggleShuffle}
          className={`clay-pressable inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition-colors ${
            shuffled
              ? "text-white"
              : "clay-elevated text-[#9A94B0]"
          }`}
          style={
            shuffled
              ? {
                  background: level.accentBarStyle,
                  boxShadow:
                    "inset 1px 1px 2px rgba(255,255,255,0.22), 0 4px 10px rgba(0,0,0,0.3)",
                }
              : undefined
          }
        >
          <Shuffle className="h-3.5 w-3.5" />
          <span>{shuffled ? "Diacak" : "Acak"}</span>
        </button>
      </div>

      {/* Inset Progress Bar */}
      <div className="clay-inset h-2 w-full overflow-hidden rounded-full p-0.5">
        <motion.div
          className="h-full rounded-full"
          style={{ background: level.accentBarStyle }}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.25 }}
        />
      </div>

      {/* 3D Flip Card */}
      <div
        className="perspective-1000 relative h-[335px] w-full cursor-pointer select-none sm:h-[380px]"
        onClick={() => setIsFlipped((prev) => !prev)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter") setIsFlipped((prev) => !prev);
        }}
        aria-label={
          isFlipped
            ? `Sisi belakang flashcard ${current.kanji}. Klik untuk balik ke depan.`
            : `Sisi depan flashcard ${current.kanji}. Klik untuk lihat cara baca dan arti.`
        }
      >
        <motion.div
          className="transform-style-3d relative h-full w-full"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.45, type: "spring", stiffness: 260, damping: 24 }}
        >
          {/* Front Side */}
          <div
            className={`clay-surface backface-hidden absolute inset-0 flex flex-col justify-between rounded-[34px] p-6 ${
              memorized
                ? "border border-emerald-500/45"
                : due
                ? "border border-amber-500/45"
                : ""
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="clay-inset rounded-full px-3 py-1 text-xs font-bold text-[#9A94B0]">
                  #{current.no}
                </span>
                {memorized && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                    <Clock className="h-3 w-3" />
                    Hafal ({formatRemainingTime(remaining)})
                  </span>
                )}
                {!memorized && due && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-300">
                    <Clock className="h-3 w-3" />
                    Review ulang
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  speakJapanese(current.primaryReading);
                }}
                className="clay-elevated clay-pressable flex h-11 w-11 items-center justify-center rounded-2xl text-[#F4F2FA]"
                aria-label={`Putar audio ${current.kanji} (${current.primaryReading})`}
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <p className="font-jp text-6xl font-bold tracking-tight text-[#F4F2FA] sm:text-7xl">
                {current.kanji}
              </p>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#9A94B0]">
              <RotateCw className="h-3.5 w-3.5" />
              <span>Ketuk kartu untuk melihat cara baca & arti</span>
            </div>
          </div>

          {/* Back Side */}
          <div
            className="clay-surface backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-[34px] p-6"
            style={{
              borderColor: memorized
                ? "rgba(16, 185, 129, 0.45)"
                : `${level.accentHex}70`,
            }}
          >
            <div className="flex items-center justify-between">
              <span className="clay-inset font-jp rounded-full px-3 py-1 text-sm font-bold text-[#F4F2FA]">
                {current.kanji}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  speakJapanese(current.primaryReading);
                }}
                className="clay-elevated clay-pressable flex h-11 w-11 items-center justify-center rounded-2xl text-[#F4F2FA]"
                aria-label={`Putar audio ${current.kanji} (${current.primaryReading})`}
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-1 flex-col items-center justify-center gap-3 overflow-y-auto px-1 text-center">
              {/* JFT back */}
              {current.yomikata ? (
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#9A94B0]">
                    Yomikata
                  </p>
                  <p
                    className={`font-jp mt-1 text-3xl font-bold sm:text-4xl ${level.accentTextClass}`}
                  >
                    {current.yomikata}
                  </p>
                </div>
              ) : (
                /* N5 / N4 back */
                <div className="flex flex-col items-center gap-2">
                  {current.onyomi && current.onyomi.length > 0 && (
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#9A94B0]">
                        On
                      </span>
                      {current.onyomi.map((r) => (
                        <span
                          key={r}
                          className="font-jp rounded-full bg-white/[0.08] px-2.5 py-0.5 text-sm font-bold text-[#F4F2FA]"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  )}
                  {current.kunyomi && current.kunyomi.length > 0 && (
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#9A94B0]">
                        Kun
                      </span>
                      {current.kunyomi.map((r) => (
                        <span
                          key={r}
                          className={`font-jp rounded-full px-2.5 py-0.5 text-sm font-bold ${level.accentSoftClass} ${level.accentTextClass}`}
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="h-px w-16 bg-white/10" />

              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#9A94B0]">
                  Arti
                </p>
                <p className="mt-1 text-lg font-extrabold leading-snug text-[#F4F2FA] sm:text-xl">
                  {current.meaning}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#9A94B0]">
              <RotateCw className="h-3.5 w-3.5" />
              <span>Ketuk untuk kembali ke kanji</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Controls — arrow-only on mobile */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-[48px_1fr_1fr_48px] gap-2 sm:grid-cols-[auto_1fr_1fr_auto] sm:gap-2.5">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Sebelumnya"
            className="clay-elevated clay-pressable flex h-12 items-center justify-center gap-1.5 rounded-[20px] text-sm font-bold text-[#F4F2FA] sm:px-4"
          >
            <ChevronLeft className="h-5 w-5 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Sebelumnya</span>
          </button>

          <button
            type="button"
            onClick={() => handleMarkMemorized(current)}
            className="clay-pressable flex h-12 items-center justify-center gap-1.5 rounded-[20px] text-sm font-extrabold text-white"
            style={{
              background: "linear-gradient(90deg, #0284c7 0%, #38bdf8 100%)",
              boxShadow:
                "inset 1.5px 1.5px 3px rgba(255,255,255,0.24), inset -2px -3px 5px rgba(0,0,0,0.28), 0 6px 14px rgba(0,0,0,0.3)",
            }}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Hafal</span>
          </button>

          <button
            type="button"
            onClick={() => setShowReviewOptions((prev) => !prev)}
            aria-expanded={showReviewOptions}
            className={`clay-pressable flex h-12 items-center justify-center gap-1.5 rounded-[20px] border text-sm font-extrabold ${
              showReviewOptions
                ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                : "border-amber-400/35 bg-amber-500/12 text-amber-300"
            }`}
          >
            <Clock className="h-4 w-4 shrink-0" />
            <span>Tinjau</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Berikutnya"
            className="clay-elevated clay-pressable flex h-12 items-center justify-center gap-1.5 rounded-[20px] text-sm font-bold text-[#F4F2FA] sm:px-4"
          >
            <span className="hidden sm:inline">Berikutnya</span>
            <ChevronRight className="h-5 w-5 sm:h-4 sm:w-4" />
          </button>
        </div>

        {/* Review Interval Options */}
        {showReviewOptions && (
          <div className="clay-surface rounded-[22px] border border-amber-400/25 p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                Tinjau lagi dalam:
              </span>
              <button
                type="button"
                onClick={() => setShowReviewOptions(false)}
                aria-label="Tutup opsi tinjau"
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#9A94B0]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {REVIEW_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() =>
                    handleScheduleReview(current, opt.ms, opt.label)
                  }
                  className="clay-elevated flex h-10 cursor-pointer items-center justify-center rounded-[14px] border border-amber-400/20 px-1.5 text-xs font-extrabold text-[#F4F2FA]"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Keyboard hints (desktop) */}
      <p className="hidden text-center text-[11px] font-medium text-[#9A94B0] sm:block">
        Pintasan keyboard:{" "}
        <kbd className="rounded border border-white/10 bg-[#211E33] px-1.5 py-0.5 text-[#F4F2FA]">
          Space
        </kbd>{" "}
        balik •{" "}
        <kbd className="rounded border border-white/10 bg-[#211E33] px-1.5 py-0.5 text-[#F4F2FA]">
          ←
        </kbd>{" "}
        <kbd className="rounded border border-white/10 bg-[#211E33] px-1.5 py-0.5 text-[#F4F2FA]">
          →
        </kbd>{" "}
        pindah •{" "}
        <kbd className="rounded border border-white/10 bg-[#211E33] px-1.5 py-0.5 text-[#F4F2FA]">
          A
        </kbd>{" "}
        audio •{" "}
        <kbd className="rounded border border-white/10 bg-[#211E33] px-1.5 py-0.5 text-[#F4F2FA]">
          H
        </kbd>{" "}
        hafal •{" "}
        <kbd className="rounded border border-white/10 bg-[#211E33] px-1.5 py-0.5 text-[#F4F2FA]">
          T
        </kbd>{" "}
        tinjau
      </p>
      {toastElement}
    </div>
  );
}
