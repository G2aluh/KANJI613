"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { CUSTOM_STORAGE_KEY } from "@/lib/custom-level";
import type { CustomKanjiItem, CustomKanjiStatus } from "@/types/kanji";

const CUSTOM_STORAGE_EVENT = "shikashi-custom-kanji-change";

function isValidStatus(value: unknown): value is CustomKanjiStatus {
  return value === "unlearned" || value === "mastered";
}

function parseCustomKanji(raw: string | null): CustomKanjiItem[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const result: CustomKanjiItem[] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== "object") continue;
      const obj = entry as Record<string, unknown>;
      const kanji = typeof obj.kanji === "string" ? obj.kanji.trim() : "";
      const yomikata =
        typeof obj.yomikata === "string" ? obj.yomikata.trim() : "";
      const imi = typeof obj.imi === "string" ? obj.imi.trim() : "";
      if (!kanji || !yomikata || !imi) continue;
      const id =
        typeof obj.id === "string" && obj.id.trim()
          ? obj.id.trim()
          : `custom_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const note =
        typeof obj.note === "string" && obj.note.trim()
          ? obj.note.trim()
          : undefined;
      const status: CustomKanjiStatus = isValidStatus(obj.status)
        ? obj.status
        : "unlearned";
      const reviewAt =
        typeof obj.reviewAt === "number" && Number.isFinite(obj.reviewAt)
          ? obj.reviewAt
          : undefined;
      const createdAt =
        typeof obj.createdAt === "number" && Number.isFinite(obj.createdAt)
          ? obj.createdAt
          : Date.now();
      result.push({ id, kanji, yomikata, imi, note, status, reviewAt, createdAt });
    }
    return result;
  } catch {
    return [];
  }
}

function subscribeStorage(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(CUSTOM_STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CUSTOM_STORAGE_EVENT, callback);
  };
}

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(CUSTOM_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerSnapshot(): string | null {
  return null;
}

const emptySubscribe = () => () => {};

function writeItems(next: CustomKanjiItem[]): void {
  try {
    window.localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(CUSTOM_STORAGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export interface CustomKanjiInput {
  kanji: string;
  yomikata: string;
  imi: string;
  note?: string;
}

export function useCustomKanji() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const rawStorage = useSyncExternalStore(
    subscribeStorage,
    readRaw,
    getServerSnapshot
  );

  const items = useMemo(
    () => (mounted ? parseCustomKanji(rawStorage) : []),
    [mounted, rawStorage]
  );

  const [now, setNow] = useState<number>(() => 0);

  const hasShortTimer = useMemo(() => {
    if (!mounted || !now) return false;
    return items.some(
      (i) =>
        i.status !== "mastered" &&
        i.reviewAt !== undefined &&
        i.reviewAt > now &&
        i.reviewAt - now <= 2 * 60 * 1000
    );
  }, [items, mounted, now]);

  useEffect(() => {
    if (!mounted) return;
    const initTimer = window.setTimeout(() => setNow(Date.now()), 0);
    const interval = window.setInterval(
      () => setNow(Date.now()),
      hasShortTimer ? 1000 : 15_000
    );
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, [mounted, hasShortTimer]);

  const addItem = useCallback((input: CustomKanjiInput) => {
    const current = parseCustomKanji(readRaw());
    const newItem: CustomKanjiItem = {
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      kanji: input.kanji.trim(),
      yomikata: input.yomikata.trim(),
      imi: input.imi.trim(),
      note: input.note?.trim() || undefined,
      status: "unlearned",
      createdAt: Date.now(),
    };
    writeItems([newItem, ...current]);
  }, []);

  const updateItem = useCallback((id: string, input: CustomKanjiInput) => {
    const current = parseCustomKanji(readRaw());
    const next = current.map((item) =>
      item.id === id
        ? {
            ...item,
            kanji: input.kanji.trim(),
            yomikata: input.yomikata.trim(),
            imi: input.imi.trim(),
            note: input.note?.trim() || undefined,
          }
        : item
    );
    writeItems(next);
  }, []);

  const deleteItem = useCallback((id: string) => {
    const current = parseCustomKanji(readRaw());
    writeItems(current.filter((item) => item.id !== id));
  }, []);

  const toggleStatus = useCallback((id: string) => {
    const current = parseCustomKanji(readRaw());
    const next = current.map((item) =>
      item.id === id
        ? {
            ...item,
            status:
              item.status === "mastered"
                ? ("unlearned" as const)
                : ("mastered" as const),
            reviewAt: undefined,
          }
        : item
    );
    writeItems(next);
  }, []);

  const markMastered = useCallback((id: string) => {
    const current = parseCustomKanji(readRaw());
    writeItems(
      current.map((item) =>
        item.id === id
          ? { ...item, status: "mastered" as const, reviewAt: undefined }
          : item
      )
    );
  }, []);

  const scheduleReview = useCallback((id: string, durationMs: number) => {
    const ts = Date.now();
    setNow(ts);
    const current = parseCustomKanji(readRaw());
    writeItems(
      current.map((item) =>
        item.id === id
          ? { ...item, status: "unlearned" as const, reviewAt: ts + durationMs }
          : item
      )
    );
  }, []);

  const resetAll = useCallback(() => {
    writeItems([]);
  }, []);

  const resetStatuses = useCallback(() => {
    const current = parseCustomKanji(readRaw());
    writeItems(
      current.map((item) => ({
        ...item,
        status: "unlearned" as const,
        reviewAt: undefined,
      }))
    );
  }, []);

  const masteredCount = useMemo(
    () => items.filter((item) => item.status === "mastered").length,
    [items]
  );

  const dueCount = useMemo(() => {
    if (!now) return 0;
    return items.filter(
      (item) =>
        item.status !== "mastered" &&
        item.reviewAt !== undefined &&
        now >= item.reviewAt
    ).length;
  }, [items, now]);

  return {
    mounted,
    now,
    items,
    masteredCount,
    dueCount,
    unlearnedCount: items.length - masteredCount,
    addItem,
    updateItem,
    deleteItem,
    toggleStatus,
    markMastered,
    scheduleReview,
    resetAll,
    resetStatuses,
  };
}
