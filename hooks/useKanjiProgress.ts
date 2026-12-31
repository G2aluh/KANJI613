"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { allKanjiItems, getPageItems, ONE_HOUR_MS } from "@/lib/kanji-data";
import type { KanjiProgressEntry, MemorizedMap } from "@/types/kanji";

const STORAGE_KEY = "kanji-613-progress-v2";
const STORAGE_EVENT = "kanji-progress-change";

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
        // Backwards compatibility with older numeric timestamp format
        if (typeof v === "number" && Number.isFinite(v)) {
          map[numKey] = { at: v, permanent: false };
        } else if (v && typeof v === "object") {
          const entry = v as Partial<KanjiProgressEntry>;
          if (typeof entry.at === "number" && Number.isFinite(entry.at)) {
            map[numKey] = {
              at: entry.at,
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

function subscribeStorage(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

function getStorageSnapshot(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerSnapshot(): string | null {
  return null;
}

const emptySubscribe = () => () => {};

export function useKanjiProgress() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const rawStorage = useSyncExternalStore(
    subscribeStorage,
    getStorageSnapshot,
    getServerSnapshot
  );

  const memorizedMap = useMemo(() => parseStoredProgress(rawStorage), [rawStorage]);

  const [now, setNow] = useState<number>(() => 0);

  // Sync clock on client mount via timer callback and refresh every 30s
  // so 1-hour expiry timers update automatically.
  useEffect(() => {
    if (!mounted) return;
    const initTimer = window.setTimeout(() => {
      setNow(Date.now());
    }, 0);
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 30_000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, [mounted]);

  const persist = useCallback((next: MemorizedMap) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(STORAGE_EVENT));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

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
      return current - entry.at < ONE_HOUR_MS;
    },
    [memorizedMap, mounted, now]
  );

  const isDueReview = useCallback(
    (no: number): boolean => {
      if (!mounted) return false;
      const entry = memorizedMap[no];
      if (!entry || entry.permanent || !now) return false;
      return now - entry.at >= ONE_HOUR_MS;
    },
    [memorizedMap, mounted, now]
  );

  const getRemainingMs = useCallback(
    (no: number): number => {
      if (!mounted) return 0;
      const entry = memorizedMap[no];
      if (!entry || entry.permanent) return 0;
      const current = now || entry.at;
      const remaining = ONE_HOUR_MS - (current - entry.at);
      return remaining > 0 ? remaining : 0;
    },
    [memorizedMap, mounted, now]
  );

  const toggleMemorized = useCallback(
    (no: number) => {
      const current = Date.now();
      setNow(current);
      const entry = memorizedMap[no];
      const next: MemorizedMap = { ...memorizedMap };

      if (!entry) {
        // First time memorized -> temporary for 1 hour
        next[no] = { at: current, permanent: false };
      } else if (entry.permanent) {
        // Unmark permanent memorized
        delete next[no];
      } else if (current - entry.at >= ONE_HOUR_MS) {
        // Marked memorized a 2nd time after review -> PERMANENT!
        next[no] = { at: current, permanent: true };
      } else {
        // Currently within 1-hour window -> unmark
        delete next[no];
      }

      persist(next);
    },
    [memorizedMap, persist]
  );

  const markMemorized = useCallback(
    (no: number) => {
      const current = Date.now();
      setNow(current);
      const existing = memorizedMap[no];
      const makePermanent =
        existing !== undefined &&
        (Boolean(existing.permanent) || current - existing.at >= ONE_HOUR_MS);
      persist({ ...memorizedMap, [no]: { at: current, permanent: makePermanent } });
    },
    [memorizedMap, persist]
  );

  const unmarkMemorized = useCallback(
    (no: number) => {
      if (!(no in memorizedMap)) return;
      const next: MemorizedMap = { ...memorizedMap };
      delete next[no];
      persist(next);
    },
    [memorizedMap, persist]
  );

  const resetProgress = useCallback(() => {
    persist({});
  }, [persist]);

  const { totalMemorized, totalDueReview } = useMemo(() => {
    if (!mounted) return { totalMemorized: 0, totalDueReview: 0 };
    let mem = 0;
    let due = 0;
    for (const item of allKanjiItems) {
      const entry = memorizedMap[item.no];
      if (!entry) continue;
      if (entry.permanent) {
        mem += 1;
        continue;
      }
      const current = now || entry.at;
      if (current - entry.at < ONE_HOUR_MS) mem += 1;
      else due += 1;
    }
    return { totalMemorized: mem, totalDueReview: due };
  }, [memorizedMap, mounted, now]);

  const getPageStats = useCallback(
    (pageNumber: number) => {
      const items = getPageItems(pageNumber);
      const total = items.length;
      if (!mounted) return { total, memorized: 0, due: 0 };
      let memorized = 0;
      let due = 0;
      for (const item of items) {
        const entry = memorizedMap[item.no];
        if (!entry) continue;
        if (entry.permanent) {
          memorized += 1;
          continue;
        }
        const current = now || entry.at;
        if (current - entry.at < ONE_HOUR_MS) memorized += 1;
        else due += 1;
      }
      return { total, memorized, due };
    },
    [memorizedMap, mounted, now]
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
    unmarkMemorized,
    resetProgress,
    totalMemorized,
    totalDueReview,
    getPageStats,
  };
}
