"use client";

import { motion } from "framer-motion";
import { HelpCircle, Layers, LayoutGrid } from "lucide-react";
import type { StudyMode } from "@/types/kanji";

interface ModeTabsProps {
  mode: StudyMode;
  onChangeMode: (mode: StudyMode) => void;
}

const MODES: { id: StudyMode; label: string; icon: typeof LayoutGrid }[] = [
  { id: "list", label: "Daftar", icon: LayoutGrid },
  { id: "flashcard", label: "Flashcard", icon: Layers },
  { id: "quiz", label: "Kuis", icon: HelpCircle },
];

export function ModeTabs({ mode, onChangeMode }: ModeTabsProps) {
  return (
    <div
      className="inline-flex w-full rounded-xl border border-zinc-800 bg-zinc-900/90 p-1 sm:w-auto"
      role="tablist"
      aria-label="Mode belajar"
    >
      {MODES.map((item) => {
        const Icon = item.icon;
        const active = mode === item.id;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChangeMode(item.id)}
            className={`relative flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors sm:flex-initial sm:min-w-[120px] ${
              active ? "text-zinc-100" : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {active && (
              <motion.span
                layoutId="activeStudyMode"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-indigo-500/20 ring-1 ring-indigo-500/40"
              />
            )}
            <Icon
              className={`relative z-10 h-4 w-4 ${
                active ? "text-indigo-400" : "text-zinc-500"
              }`}
            />
            <span className="relative z-10">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
