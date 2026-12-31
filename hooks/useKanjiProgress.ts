"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { allKanjiItems, getPageItems, ONE_HOUR_MS } from "@/lib/kanji-data";
import type { MemorizedMap } from "@/types/kanji";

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
        if (typeof n === "number") map[n] = now;
      }
      return map;
    }
    if (parsed && typeof parsed === "object") {
      const map: MemorizedMap = {};
      for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
        const numKey = Number(k);
        if (Number.isFinite(numKey) && typeof v === "number" && Number.isFinite(v)) {
          map[numKey] = v;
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

  const isMemorized = useCallback(
    (no: number): boolean => {
      if (!mounted) return false;
      const ts = memorizedMap[no];
      if (!ts) return false;
      const current = now || ts;
      return current - ts < ONE_HOUR_MS;
    },
    [memorizedMap, mounted, now]
  );

  const isDueReview = useCallback(
    (no: number): boolean => {
      if (!mounted) return false;
      const ts = memorizedMap[no];
      if (!ts || !now) return false;
      return now - ts >= ONE_HOUR_MS;
    },
    [memorizedMap, mounted, now]
  );

  const getRemainingMs = useCallback(
    (no: number): number => {
      if (!mounted) return 0;
      const ts = memorizedMap[no];
      if (!ts) return 0;
      const current = now || ts;
      const remaining = ONE_HOUR_MS - (current - ts);
      return remaining > 0 ? remaining : 0;
    },
    [memorizedMap, mounted, now]
  );

  const toggleMemorized = useCallback(
    (no: number) => {
      const current = Date.now();
      setNow(current);
      const ts = memorizedMap[no];
      const currentlyActive = ts !== undefined && current - ts < ONE_HOUR_MS;

      const next: MemorizedMap = { ...memorizedMap };
      if (currentlyActive) {
        delete next[no];
      } else {
        next[no] = current;
      }
      persist(next);
    },
    [memorizedMap, persist]
  );

  const markMemorized = useCallback(
    (no: number) => {
      const current = Date.now();
      setNow(current);
      persist({ ...memorizedMap, [no]: current });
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
      const ts = memorizedMap[item.no];
      if (!ts) continue;
      const current = now || ts;
      if (current - ts < ONE_HOUR_MS) mem += 1;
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
        const ts = memorizedMap[item.no];
        if (!ts) continue;
        const current = now || ts;
        if (current - ts < ONE_HOUR_MS) memorized += 1;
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
