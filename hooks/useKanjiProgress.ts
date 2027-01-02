"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { getLevelConfig, LEVEL_ORDER, LEVELS, ONE_HOUR_MS } from "@/lib/kanji-data";
import type { BuiltInLevelId, KanjiProgressEntry, MemorizedMap } from "@/types/kanji";

const STORAGE_EVENT = "shikashi-progress-change";

function getDueAt(entry: KanjiProgressEntry): number {
  return entry.reviewAt ?? entry.at + ONE_HOUR_MS;
}

function parseStoredProgress(raw: string | null): MemorizedMap {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const now = Date.now();
      const map: MemorizedMap = {};
      for (const n of parsed) {
        if (typeof n === "number") map[n] = { at: now, permanent: false };
      }
      return map;
    }
    if (parsed && typeof parsed === "object") {
      const map: MemorizedMap = {};
      for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
        const numKey = Number(k);
        if (!Number.isFinite(numKey)) continue;
        if (typeof v === "number" && Number.isFinite(v)) {
          map[numKey] = { at: v, permanent: false };
        } else if (v && typeof v === "object") {
          const entry = v as Partial<KanjiProgressEntry>;
          if (typeof entry.at === "number" && Number.isFinite(entry.at)) {
            map[numKey] = {
              at: entry.at,
              reviewAt:
                typeof entry.reviewAt === "number" && Number.isFinite(entry.reviewAt)
                  ? entry.reviewAt
                  : undefined,
              permanent: Boolean(entry.permanent),
            };
          }
        }
      }
      return map;
    }
  } catch {
    // Ignore malformed localStorage
  }
  return {};
}

function readLevelRaw(levelId: BuiltInLevelId): string | null {
  try {
    const config = LEVELS[levelId];
    const current = window.localStorage.getItem(config.storageKey);
    if (current !== null) return current;
    if (config.legacyStorageKey) {
      return window.localStorage.getItem(config.legacyStorageKey);
    }
    return null;
  } catch {
    return null;
  }
}

function subscribeStorage(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

function getServerSnapshot(): string | null {
  return null;
}

const emptySubscribe = () => () => {};

function computeStats(
  levelId: BuiltInLevelId,
  map: MemorizedMap,
  now: number
): { total: number; memorized: number; permanent: number; due: number } {
  const items = LEVELS[levelId].allItems;
  let memorized = 0;
  let permanent = 0;
  let due = 0;
  for (const item of items) {
    const entry = map[item.no];
    if (!entry) continue;
    if (entry.permanent) {
      memorized += 1;
      permanent += 1;
      continue;
    }
    const current = now || entry.at;
    if (current < getDueAt(entry)) memorized += 1;
    else due += 1;
  }
  return { total: items.length, memorized, permanent, due };
}

export function clearLevelStorage(levelId: BuiltInLevelId): void {
  try {
    const config = LEVELS[levelId];
    window.localStorage.setItem(config.storageKey, JSON.stringify({}));
    if (config.legacyStorageKey) {
      window.localStorage.removeItem(config.legacyStorageKey);
    }
    window.dispatchEvent(new Event(STORAGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function clearAllLevelsStorage(): void {
  try {
    for (const id of LEVEL_ORDER) {
      const config = LEVELS[id];
      window.localStorage.setItem(config.storageKey, JSON.stringify({}));
      if (config.legacyStorageKey) {
        window.localStorage.removeItem(config.legacyStorageKey);
      }
    }
    window.dispatchEvent(new Event(STORAGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function useKanjiProgress(levelId: BuiltInLevelId) {
  const config = getLevelConfig(levelId);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const rawStorage = useSyncExternalStore(
    subscribeStorage,
    () => readLevelRaw(levelId),
    getServerSnapshot
  );

  const memorizedMap = useMemo(() => parseStoredProgress(rawStorage), [rawStorage]);

  const [now, setNow] = useState<number>(() => 0);

  // Use a 1s tick when any short review timer (< 2 min remaining) is active,
  // otherwise tick every 15s to stay lightweight.
  const hasShortTimer = useMemo(() => {
    if (!mounted || !now) return false;
    for (const entry of Object.values(memorizedMap)) {
      if (entry.permanent) continue;
      const remaining = getDueAt(entry) - now;
      if (remaining > 0 && remaining <= 2 * 60 * 1000) return true;
    }
    return false;
  }, [memorizedMap, mounted, now]);

  useEffect(() => {
    if (!mounted) return;
    const initTimer = window.setTimeout(() => {
      setNow(Date.now());
    }, 0);
    const interval = window.setInterval(
      () => {
        setNow(Date.now());
      },
      hasShortTimer ? 1000 : 15_000
    );
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, [mounted, hasShortTimer]);

  const persist = useCallback(
    (next: MemorizedMap) => {
      try {
        window.localStorage.setItem(config.storageKey, JSON.stringify(next));
        if (config.legacyStorageKey) {
          window.localStorage.removeItem(config.legacyStorageKey);
        }
        window.dispatchEvent(new Event(STORAGE_EVENT));
      } catch {
        // Ignore storage quota errors
      }
    },
    [config.storageKey, config.legacyStorageKey]
  );

  const isPermanent = useCallback(
    (no: number): boolean => {
      if (!mounted) return false;
      return Boolean(memorizedMap[no]?.permanent);
    },
    [memorizedMap, mounted]
  );

  const isMemorized = useCallback(
    (no: number): boolean => {
      if (!mounted) return false;
      const entry = memorizedMap[no];
      if (!entry) return false;
      if (entry.permanent) return true;
      const current = now || entry.at;
      return current < getDueAt(entry);
    },
    [memorizedMap, mounted, now]
  );

  const isDueReview = useCallback(
    (no: number): boolean => {
      if (!mounted) return false;
      const entry = memorizedMap[no];
      if (!entry || entry.permanent || !now) return false;
      return now >= getDueAt(entry);
    },
    [memorizedMap, mounted, now]
  );

  const getRemainingMs = useCallback(
    (no: number): number => {
      if (!mounted) return 0;
      const entry = memorizedMap[no];
      if (!entry || entry.permanent) return 0;
      const current = now || entry.at;
      const remaining = getDueAt(entry) - current;
      return remaining > 0 ? remaining : 0;
    },
    [memorizedMap, mounted, now]
  );

  /** Marks kanji as permanently memorized ("Hafal") so it won't reappear. */
  const markPermanent = useCallback(
    (no: number) => {
      const current = Date.now();
      setNow(current);
      persist({ ...memorizedMap, [no]: { at: current, permanent: true } });
    },
    [memorizedMap, persist]
  );

  /** Schedules a review timer in ms (can be repeated as many times as desired). */
  const scheduleReview = useCallback(
    (no: number, durationMs: number) => {
      const current = Date.now();
      setNow(current);
      persist({
        ...memorizedMap,
        [no]: {
          at: current,
          reviewAt: current + durationMs,
          permanent: false,
        },
      });
    },
    [memorizedMap, persist]
  );

  const toggleMemorized = useCallback(
    (no: number) => {
      const current = Date.now();
      setNow(current);
      const entry = memorizedMap[no];
      const next: MemorizedMap = { ...memorizedMap };

      if (!entry) {
        next[no] = { at: current, reviewAt: current + ONE_HOUR_MS, permanent: false };
      } else if (entry.permanent) {
        delete next[no];
      } else if (current >= getDueAt(entry)) {
        next[no] = { at: current, permanent: true };
      } else {
        delete next[no];
      }

      persist(next);
    },
    [memorizedMap, persist]
  );

  const markMemorized = useCallback(
    (no: number) => {
      markPermanent(no);
    },
    [markPermanent]
  );

  const resetProgress = useCallback(() => {
    clearLevelStorage(levelId);
  }, [levelId]);

  const resetAllLevels = useCallback(() => {
    clearAllLevelsStorage();
  }, []);

  const stats = useMemo(() => {
    if (!mounted) {
      return {
        totalMemorized: 0,
        totalPermanent: 0,
        totalDueReview: 0,
      };
    }
    const s = computeStats(levelId, memorizedMap, now);
    return {
      totalMemorized: s.memorized,
      totalPermanent: s.permanent,
      totalDueReview: s.due,
    };
  }, [levelId, memorizedMap, mounted, now]);

  const getPageStats = useCallback(
    (pageNumber: number) => {
      const found = config.pages.find((p) => p.page === pageNumber);
      const items = found ? found.items : [];
      const total = items.length;
      if (!mounted) return { total, memorized: 0, permanent: 0, due: 0 };
      let memorized = 0;
      let permanent = 0;
      let due = 0;
      for (const item of items) {
        const entry = memorizedMap[item.no];
        if (!entry) continue;
        if (entry.permanent) {
          memorized += 1;
          permanent += 1;
          continue;
        }
        const current = now || entry.at;
        if (current < getDueAt(entry)) memorized += 1;
        else due += 1;
      }
      return { total, memorized, permanent, due };
    },
    [config.pages, memorizedMap, mounted, now]
  );

  return {
    mounted,
    now,
    isMemorized,
    isPermanent,
    isDueReview,
    getRemainingMs,
    toggleMemorized,
    markMemorized,
    markPermanent,
    scheduleReview,
    resetProgress,
    resetAllLevels,
    totalMemorized: stats.totalMemorized,
    totalPermanent: stats.totalPermanent,
    totalDueReview: stats.totalDueReview,
    getPageStats,
  };
}

/** Reads summary stats for all 3 decks (used on Home page & Level Picker). */
export function useAllLevelsProgress() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const rawJft = useSyncExternalStore(
    subscribeStorage,
    () => readLevelRaw("jft"),
    getServerSnapshot
  );
  const rawN5 = useSyncExternalStore(
    subscribeStorage,
    () => readLevelRaw("n5"),
    getServerSnapshot
  );
  const rawN4 = useSyncExternalStore(
    subscribeStorage,
    () => readLevelRaw("n4"),
    getServerSnapshot
  );

  const [now, setNow] = useState<number>(() => 0);

  useEffect(() => {
    if (!mounted) return;
    const initTimer = window.setTimeout(() => setNow(Date.now()), 0);
    const interval = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, [mounted]);

  const byLevel = useMemo(() => {
    if (!mounted) {
      return {
        jft: { total: LEVELS.jft.totalItems, memorized: 0, permanent: 0, due: 0 },
        n5: { total: LEVELS.n5.totalItems, memorized: 0, permanent: 0, due: 0 },
        n4: { total: LEVELS.n4.totalItems, memorized: 0, permanent: 0, due: 0 },
      };
    }
    return {
      jft: computeStats("jft", parseStoredProgress(rawJft), now),
      n5: computeStats("n5", parseStoredProgress(rawN5), now),
      n4: computeStats("n4", parseStoredProgress(rawN4), now),
    };
  }, [mounted, rawJft, rawN5, rawN4, now]);

  const grandTotalMemorized =
    byLevel.jft.memorized + byLevel.n5.memorized + byLevel.n4.memorized;
  const grandTotalPermanent =
    byLevel.jft.permanent + byLevel.n5.permanent + byLevel.n4.permanent;
  const grandTotalDue = byLevel.jft.due + byLevel.n5.due + byLevel.n4.due;

  return {
    mounted,
    byLevel,
    grandTotalMemorized,
    grandTotalPermanent,
    grandTotalDue,
  };
}
