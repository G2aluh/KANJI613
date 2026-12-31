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
import { allKanjiItems } from "@/lib/kanji-data";
import { speakJapanese } from "@/lib/speech";
import type { KanjiItem, QuizType } from "@/types/kanji";

interface QuizQuestion {
  item: KanjiItem;
  options: string[];
  correctAnswer: string;
}

interface QuizModeProps {
  items: KanjiItem[];
  pageNumber: number;
  onMarkMemorized?: (no: number) => void;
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

function generateQuestions(items: KanjiItem[], type: QuizType): QuizQuestion[] {
  const ordered = shuffle(items);
  return ordered.map((item) => {
    const correctAnswer = type === "imi" ? item.imi : item.yomikata;
    const pool = items
      .filter((other) => other.no !== item.no)
      .map((other) => (type === "imi" ? other.imi : other.yomikata));

    const uniqueDistractors = Array.from(
      new Set(pool.filter((val) => val !== correctAnswer))
    );

    let distractors = shuffle(uniqueDistractors).slice(0, 3);

    // Fallback to global items if current page lacks enough unique options
    if (distractors.length < 3) {
      const globalPool = Array.from(
        new Set(
          allKanjiItems
            .map((other) => (type === "imi" ? other.imi : other.yomikata))
            .filter((val) => val !== correctAnswer && !distractors.includes(val))
        )
      );
      distractors = [...distractors, ...shuffle(globalPool).slice(0, 3 - distractors.length)];
    }

    return {
      item,
      correctAnswer,
      options: shuffle([correctAnswer, ...distractors]),
    };
  });
}

export function QuizMode({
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
  const [wrongItems, setWrongItems] = useState<KanjiItem[]>([]);
  const [finished, setFinished] = useState(false);

  const startQuiz = useCallback(
    (type: QuizType = quizType) => {
      const q = generateQuestions(items, type);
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
    [items, quizType, onActiveChange]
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
      <div className="mx-auto max-w-lg rounded-3xl border border-zinc-800 bg-[#18181b] p-6 text-center sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/30">
          <Trophy className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-xl font-semibold text-zinc-100">
          Kuis Halaman {pageNumber}
        </h2>
        <p className="mt-1.5 text-sm text-zinc-400">
          {items.length} soal pilihan ganda acak dengan 4 opsi jawaban.
        </p>

        <div className="mt-6 text-left">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
            Pilih Tipe Kuis
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setQuizType("imi")}
              className={`rounded-2xl border p-4 text-left transition-all ${
                quizType === "imi"
                  ? "border-indigo-500/70 bg-indigo-500/15 text-zinc-100"
                  : "border-zinc-800 bg-zinc-900/90 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
              }`}
            >
              <p className="text-sm font-semibold">Tebak Arti</p>
              <p className="mt-1 text-xs opacity-75">
                Dari kanji ke arti bahasa Indonesia
              </p>
            </button>

            <button
              type="button"
              onClick={() => setQuizType("yomikata")}
              className={`rounded-2xl border p-4 text-left transition-all ${
                quizType === "yomikata"
                  ? "border-indigo-500/70 bg-indigo-500/15 text-zinc-100"
                  : "border-zinc-800 bg-zinc-900/90 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
              }`}
            >
              <p className="text-sm font-semibold">Tebak Yomikata</p>
              <p className="mt-1 text-xs opacity-75">
                Dari kanji ke cara baca hiragana
              </p>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => startQuiz(quizType)}
          className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 active:scale-[0.98]"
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
        <div className="rounded-3xl border border-zinc-800 bg-[#18181b] p-6 text-center sm:p-8">
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ring-1 ${
              percent >= 80
                ? "bg-emerald-500/15 text-emerald-400 ring-emerald-500/30"
                : percent >= 50
                ? "bg-indigo-500/15 text-indigo-400 ring-indigo-500/30"
                : "bg-amber-500/15 text-amber-400 ring-amber-500/30"
            }`}
          >
            <Trophy className="h-7 w-7" />
          </div>

          <h2 className="mt-4 text-xl font-semibold text-zinc-100">
            Kuis Selesai!
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Halaman {pageNumber} • Tebak{" "}
            {quizType === "imi" ? "Arti" : "Yomikata"}
          </p>

          <div className="mt-5 flex items-center justify-center gap-6">
            <div>
              <p className="text-3xl font-bold text-zinc-100">{percent}%</p>
              <p className="text-xs text-zinc-500">Akurasi</p>
            </div>
            <div className="h-10 w-px bg-zinc-800" />
            <div>
              <p className="text-3xl font-bold text-emerald-400">{score}</p>
              <p className="text-xs text-zinc-500">Benar</p>
            </div>
            <div className="h-10 w-px bg-zinc-800" />
            <div>
              <p className="text-3xl font-bold text-rose-400">{wrongItems.length}</p>
              <p className="text-xs text-zinc-500">Salah</p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => startQuiz(quizType)}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
            >
              <RotateCcw className="h-4 w-4" />
              Ulangi Kuis
            </button>
            <button
              type="button"
              onClick={exitQuiz}
              className="flex h-11 flex-1 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800/80 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
            >
              Kembali
            </button>
          </div>
        </div>

        {wrongItems.length > 0 && (
          <div className="rounded-2xl border border-zinc-800 bg-[#18181b] p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-zinc-200">
              Perlu Dipelajari Lagi ({wrongItems.length})
            </h3>
            <div className="mt-3 divide-y divide-zinc-800/80">
              {wrongItems.map((item) => (
                <div
                  key={item.no}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-jp text-lg font-semibold text-zinc-100">
                        {item.kanji}
                      </span>
                      <span className="font-jp text-sm text-indigo-300">
                        {item.yomikata}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">{item.imi}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakJapanese(item.yomikata)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 transition-colors hover:text-indigo-300"
                    aria-label={`Putar audio ${item.kanji} (${item.yomikata})`}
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
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-800"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Keluar</span>
        </button>

        <div className="flex items-center gap-3 text-xs">
          <span className="font-medium text-zinc-300">
            Hal. {pageNumber} • {currentIdx + 1}/{questions.length}
          </span>
          <span className="rounded-lg bg-emerald-500/15 px-2 py-1 font-semibold text-emerald-400">
            Skor {score}
          </span>
        </div>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
        <motion.div
          className="h-full rounded-full bg-indigo-500"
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
        className="rounded-3xl border border-zinc-800 bg-[#18181b] p-5 sm:p-7"
      >
        <div className="flex items-center justify-between">
          <span className="rounded-lg bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-400">
            Tebak {quizType === "imi" ? "Arti" : "Yomikata"}
          </span>
          <button
            type="button"
            onClick={() => speakJapanese(current.item.yomikata)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-400 transition-colors hover:border-indigo-500/40 hover:text-indigo-300"
            aria-label={`Putar audio ${current.item.kanji} (${current.item.yomikata})`}
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>

        <div className="py-6 text-center sm:py-8">
          <p className="font-jp text-5xl font-bold tracking-tight text-zinc-100 sm:text-6xl">
            {current.item.kanji}
          </p>
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {current.options.map((option) => {
            const isSelected = selectedOption === option;
            const isRight = option === current.correctAnswer;

            let optionClass =
              "border-zinc-800 bg-zinc-900 text-zinc-200 hover:border-indigo-500/50 hover:bg-indigo-500/10";
            if (isAnswered) {
              if (isRight) {
                optionClass =
                  "border-emerald-500/60 bg-emerald-500/15 text-emerald-200";
              } else if (isSelected && !isRight) {
                optionClass = "border-rose-500/60 bg-rose-500/15 text-rose-200";
              } else {
                optionClass =
                  "border-zinc-800/70 bg-zinc-900/50 text-zinc-500 opacity-70";
              }
            }

            return (
              <button
                key={option}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelectOption(option)}
                className={`flex min-h-[54px] items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-all ${optionClass} ${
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
            className="mt-5 flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p
                className={`text-sm font-semibold ${
                  isCorrect ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {isCorrect ? "Benar!" : "Kurang tepat"}
              </p>
              <p className="mt-0.5 text-xs text-zinc-400">
                <span className="font-jp text-zinc-200">{current.item.kanji}</span>{" "}
                ({current.item.yomikata}) — {current.item.imi}
              </p>
            </div>
            <button
              type="button"
              onClick={handleNextQuestion}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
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
