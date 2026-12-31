"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Infinity as InfinityIcon,
  LayoutGrid,
  RotateCw,
  Shuffle,
  Trophy,
  Volume2,
} from "lucide-react";
import { allKanjiPages, formatRemainingTime } from "@/lib/kanji-data";
import { speakJapanese } from "@/lib/speech";
import type { KanjiItem } from "@/types/kanji";

interface FlashcardModeProps {
  items: KanjiItem[];
  pageNumber: number;
  isMemorized: (no: number) => boolean;
  isPermanent: (no: number) => boolean;
  isDueReview: (no: number) => boolean;
  getRemainingMs: (no: number) => number;
  onToggleMemorized: (no: number) => void;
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
  items,
  pageNumber,
  isMemorized,
  isPermanent,
  isDueReview,
  getRemainingMs,
  onToggleMemorized,
  onGoToPage,
  onGoToQuiz,
  onGoToList,
}: FlashcardModeProps) {
  const [shuffled, setShuffled] = useState(false);
  const [shuffleOrder, setShuffleOrder] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Exclude all currently memorized kanji (both permanent and active 60m cooldown)
  // Items in their 60m window reappear automatically once due for review.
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
    setIndex((prev) => (prev + 1) % deck.length);
  }, [deck.length]);

  const handlePrev = useCallback(() => {
    if (deck.length === 0) return;
    setIsFlipped(false);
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

  // Keyboard shortcuts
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
        speakJapanese(current.yomikata);
      } else if (e.key.toLowerCase() === "h") {
        e.preventDefault();
        onToggleMemorized(current.no);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [current, handleNext, handlePrev, onToggleMemorized]);

  // All kanji in this page are memorized (permanent or cooling down for 60m)!
  if (deck.length === 0) {
    const hasNextPage = pageNumber < allKanjiPages.length;

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
        className={`mx-auto max-w-lg rounded-3xl border bg-gradient-to-b to-[#18181b] p-6 text-center shadow-xl sm:p-8 ${
          allPermanent
            ? "border-sky-500/40 from-sky-950/35"
            : "border-emerald-500/40 from-emerald-950/35"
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
          className={`mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ${
            allPermanent
              ? "bg-sky-500/15 text-sky-300 ring-sky-500/25"
              : "bg-emerald-500/15 text-emerald-300 ring-emerald-500/25"
          }`}
        >
          {allPermanent ? (
            <>
              <InfinityIcon className="h-3.5 w-3.5" />
              Hafal Permanen
            </>
          ) : (
            <>
              <Clock className="h-3.5 w-3.5" />
              {hiddenCooldownCount} menunggu review 1 jam
            </>
          )}
        </span>

        <h2 className="mt-3 text-xl font-bold text-zinc-100 sm:text-2xl">
          {allPermanent
            ? `Halaman ${pageNumber} Sudah Dihafal Permanen!`
            : `Halaman ${pageNumber} Sudah Dihafal!`}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
          {allPermanent ? (
            <>
              Luar biasa! Seluruh{" "}
              <span className="font-semibold text-sky-300">
                {items.length} kanji
              </span>{" "}
              di halaman ini sudah hafal permanen sehingga tidak muncul lagi di
              flashcard.
            </>
          ) : (
            <>
              Semua{" "}
              <span className="font-semibold text-emerald-300">
                {items.length} kanji
              </span>{" "}
              sudah dihafal (
              <span className="font-medium text-sky-300">
                {hiddenPermanentCount} permanen
              </span>
              ,{" "}
              <span className="font-medium text-emerald-300">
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
              className={`flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white transition-colors active:scale-[0.98] ${
                allPermanent
                  ? "bg-sky-600 hover:bg-sky-500"
                  : "bg-emerald-600 hover:bg-emerald-500"
              }`}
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
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-indigo-500/40 bg-indigo-500/15 text-sm font-medium text-indigo-200 transition-colors hover:bg-indigo-500/25"
              >
                <Trophy className="h-4 w-4" />
                <span>Uji di Kuis</span>
              </button>
            )}
            {onGoToList && (
              <button
                type="button"
                onClick={onGoToList}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800/80 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
              >
                <LayoutGrid className="h-4 w-4" />
                <span>Lihat Daftar</span>
              </button>
            )}
          </div>
        </div>
      </motion.div>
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
          <span className="font-medium text-zinc-200">
            Kartu {safeIndex + 1} / {deck.length}
          </span>
          <span className="text-zinc-500">• Hal. {pageNumber}</span>
          {hiddenCooldownCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
              <Clock className="h-3 w-3" />
              {hiddenCooldownCount} hafal disembunyikan
            </span>
          )}
          {hiddenPermanentCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-md bg-sky-500/15 px-2 py-0.5 text-[11px] font-medium text-sky-300">
              <InfinityIcon className="h-3 w-3" />
              {hiddenPermanentCount} permanen
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleToggleShuffle}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
            shuffled
              ? "border-violet-500/50 bg-violet-500/15 text-violet-300"
              : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
          }`}
        >
          <Shuffle className="h-3.5 w-3.5" />
          <span>{shuffled ? "Diacak" : "Acak"}</span>
        </button>
      </div>

      {/* Deck progress bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
        <motion.div
          className="h-full rounded-full bg-indigo-500"
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.25 }}
        />
      </div>

      {/* 3D Flip Card */}
      <div
        className="perspective-1000 relative h-[320px] w-full cursor-pointer select-none sm:h-[360px]"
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
            className={`backface-hidden absolute inset-0 flex flex-col justify-between rounded-3xl border p-6 shadow-xl transition-colors ${
              memorized
                ? "border-emerald-500/40 bg-[#18181b]"
                : due
                ? "border-amber-500/40 bg-[#18181b]"
                : "border-zinc-800 bg-[#18181b]"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-400">
                  #{current.no}
                </span>
                {memorized && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1 text-[11px] font-medium text-emerald-300">
                    <Clock className="h-3 w-3" />
                    Hafal ({formatRemainingTime(remaining)})
                  </span>
                )}
                {!memorized && due && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-1 text-[11px] font-medium text-amber-300">
                    <Clock className="h-3 w-3" />
                    Review ulang
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  speakJapanese(current.yomikata);
                }}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-300 transition-colors hover:border-indigo-500/50 hover:bg-indigo-500/15 hover:text-indigo-300 active:scale-95"
                aria-label={`Putar audio ${current.kanji} (${current.yomikata})`}
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <p className="font-jp text-5xl font-bold tracking-tight text-zinc-100 sm:text-7xl">
                {current.kanji}
              </p>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-xs text-zinc-500">
              <RotateCw className="h-3.5 w-3.5" />
              <span>Ketuk kartu untuk melihat cara baca & arti</span>
            </div>
          </div>

          {/* Back Side */}
          <div
            className={`backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl border p-6 shadow-xl ${
              memorized
                ? "border-emerald-500/40 bg-gradient-to-b from-emerald-950/30 to-[#18181b]"
                : "border-indigo-500/40 bg-gradient-to-b from-indigo-950/30 to-[#18181b]"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-jp rounded-lg bg-zinc-800/90 px-2.5 py-1 text-sm font-medium text-zinc-200">
                {current.kanji}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  speakJapanese(current.yomikata);
                }}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-300 transition-colors hover:border-indigo-500/50 hover:bg-indigo-500/15 hover:text-indigo-300 active:scale-95"
                aria-label={`Putar audio ${current.kanji} (${current.yomikata})`}
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-widest text-zinc-500">
                  Yomikata
                </p>
                <p className="font-jp mt-1 text-3xl font-semibold text-indigo-300 sm:text-4xl">
                  {current.yomikata}
                </p>
              </div>
              <div className="h-px w-16 bg-zinc-800" />
              <div>
                <p className="text-[11px] font-medium uppercase tracking-widest text-zinc-500">
                  Arti
                </p>
                <p className="mt-1 text-xl font-medium text-zinc-100 sm:text-2xl">
                  {current.imi}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-xs text-zinc-500">
              <RotateCw className="h-3.5 w-3.5" />
              <span>Ketuk untuk kembali ke kanji</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-[52px_1fr_52px] gap-2.5 sm:grid-cols-3">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Sebelumnya"
          className="flex h-12 items-center justify-center gap-1.5 rounded-2xl border border-zinc-800 bg-zinc-900 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-800 active:scale-[0.98]"
        >
          <ChevronLeft className="h-5 w-5 sm:h-4 sm:w-4" />
          <span className="hidden sm:inline">Sebelumnya</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleMemorized(current.no)}
          className={`flex h-12 items-center justify-center gap-1.5 rounded-2xl border text-sm font-medium transition-colors active:scale-[0.98] ${
            memorized
              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
              : "border-indigo-500/40 bg-indigo-500/15 text-indigo-200 hover:bg-indigo-500/25"
          }`}
        >
          {memorized ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              <span>Hafal</span>
            </>
          ) : (
            <>
              <Circle className="h-4 w-4" />
              <span>{due ? "Hafal Lagi" : "Tandai Hafal"}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Berikutnya"
          className="flex h-12 items-center justify-center gap-1.5 rounded-2xl border border-zinc-800 bg-zinc-900 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-800 active:scale-[0.98]"
        >
          <span className="hidden sm:inline">Berikutnya</span>
          <ChevronRight className="h-5 w-5 sm:h-4 sm:w-4" />
        </button>
      </div>

      {/* Keyboard hints (desktop) */}
      <p className="hidden text-center text-[11px] text-zinc-500 sm:block">
        Pintasan keyboard:{" "}
        <kbd className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 text-zinc-400">
          Space
        </kbd>{" "}
        balik •{" "}
        <kbd className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 text-zinc-400">
          ←
        </kbd>{" "}
        <kbd className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 text-zinc-400">
          →
        </kbd>{" "}
        pindah •{" "}
        <kbd className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 text-zinc-400">
          A
        </kbd>{" "}
        audio •{" "}
        <kbd className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 text-zinc-400">
          H
        </kbd>{" "}
        hafal
      </p>
    </div>
  );
}
