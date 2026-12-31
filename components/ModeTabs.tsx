"use client";

import { HelpCircle, Layers, LayoutGrid } from "lucide-react";
import type { LevelConfig, StudyMode } from "@/types/kanji";

interface ModeTabsProps {
  level: LevelConfig;
  mode: StudyMode;
  onChangeMode: (mode: StudyMode) => void;
}

const MODES: { id: StudyMode; label: string; icon: typeof LayoutGrid }[] = [
  { id: "list", label: "Daftar", icon: LayoutGrid },
  { id: "flashcard", label: "Flashcard", icon: Layers },
  { id: "quiz", label: "Kuis", icon: HelpCircle },
];

export function ModeTabs({ level, mode, onChangeMode }: ModeTabsProps) {
  return (
    <div
      className="clay-inset inline-flex w-full gap-1 rounded-[22px] p-1.5 sm:w-auto"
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
            className={`relative flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[18px] px-3.5 text-sm font-bold sm:flex-initial sm:min-w-[122px] ${
              active ? "text-[#F4F2FA]" : "text-[#9A94B0]"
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
            <Icon
              className={`h-4 w-4 ${active ? "text-white" : "text-[#9A94B0]"}`}
            />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
