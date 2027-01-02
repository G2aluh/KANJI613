"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { FlashcardMode } from "@/components/FlashcardMode";
import { Header } from "@/components/Header";
import { ModeTabs } from "@/components/ModeTabs";
import { QuizMode } from "@/components/QuizMode";
import { useCustomKanji, type CustomKanjiInput } from "@/hooks/useCustomKanji";
import { clearAllLevelsStorage } from "@/hooks/useKanjiProgress";
import { buildCustomLevelConfig } from "@/lib/custom-level";
import { speakJapanese } from "@/lib/speech";
import type { CustomKanjiItem, ListFilter, StudyMode } from "@/types/kanji";

interface FormModalProps {
  initial?: CustomKanjiItem | null;
  onClose: () => void;
  onSave: (input: CustomKanjiInput) => void;
  accentBarStyle: string;
}

function CustomKanjiFormModal({
  initial,
  onClose,
  onSave,
  accentBarStyle,
}: FormModalProps) {
  const [kanji, setKanji] = useState(initial?.kanji ?? "");
  const [yomikata, setYomikata] = useState(initial?.yomikata ?? "");
  const [imi, setImi] = useState(initial?.imi ?? "");
  const [note, setNote] = useState(initial?.note ?? "");
  const [error, setError] = useState("");
  const kanjiInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    kanjiInputRef.current?.focus();
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kanji.trim() || !yomikata.trim() || !imi.trim()) {
      setError("Kanji, Yomikata, dan Arti wajib diisi.");
      return;
    }
    onSave({
      kanji: kanji.trim(),
      yomikata: yomikata.trim(),
      imi: imi.trim(),
      note: note.trim() || undefined,
    });
    onClose();
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="custom-kanji-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="clay-surface w-full max-w-md rounded-[30px] p-5 sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2
              id="custom-kanji-modal-title"
              className="text-lg font-extrabold text-[#F4F2FA]"
            >
              {initial ? "Edit Kanji" : "Tambah Kanji Baru"}
            </h2>
            <p className="text-xs font-medium text-[#9A94B0]">
              Tersimpan otomatis di perangkat ini.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form"
            className="clay-elevated flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#9A94B0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label
              htmlFor="custom-kanji-input"
              className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[#9A94B0]"
            >
              Kanji <span className="text-rose-400">*</span>
            </label>
            <input
              ref={kanjiInputRef}
              id="custom-kanji-input"
              type="text"
              value={kanji}
              onChange={(e) => {
                setKanji(e.target.value);
                setError("");
              }}
              placeholder="Contoh: 桜 atau 魚"
              className="clay-inset font-jp h-12 w-full rounded-[18px] px-4 text-lg font-bold text-[#F4F2FA] placeholder-[#9A94B0]/50 focus:outline-none focus:ring-2 focus:ring-[#5B9BD5]/60"
            />
          </div>

          <div>
            <label
              htmlFor="custom-yomikata-input"
              className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[#9A94B0]"
            >
              Yomikata (Hiragana) <span className="text-rose-400">*</span>
            </label>
            <input
              id="custom-yomikata-input"
              type="text"
              value={yomikata}
              onChange={(e) => {
                setYomikata(e.target.value);
                setError("");
              }}
              placeholder="Contoh: さくら"
              className="clay-inset font-jp h-11 w-full rounded-[18px] px-4 text-sm font-bold text-[#F4F2FA] placeholder-[#9A94B0]/50 focus:outline-none focus:ring-2 focus:ring-[#5B9BD5]/60"
            />
          </div>

          <div>
            <label
              htmlFor="custom-imi-input"
              className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[#9A94B0]"
            >
              Arti <span className="text-rose-400">*</span>
            </label>
            <input
              id="custom-imi-input"
              type="text"
              value={imi}
              onChange={(e) => {
                setImi(e.target.value);
                setError("");
              }}
              placeholder="Contoh: Bunga sakura"
              className="clay-inset h-11 w-full rounded-[18px] px-4 text-sm font-bold text-[#F4F2FA] placeholder-[#9A94B0]/50 focus:outline-none focus:ring-2 focus:ring-[#5B9BD5]/60"
            />
          </div>

          <div>
            <label
              htmlFor="custom-note-input"
              className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[#9A94B0]"
            >
              Catatan <span className="text-[#9A94B0]/60">(Opsional)</span>
            </label>
            <textarea
              id="custom-note-input"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh kalimat, tips hafal, atau konteks..."
              className="clay-inset w-full resize-none rounded-[18px] px-4 py-2.5 text-sm text-[#F4F2FA] placeholder-[#9A94B0]/50 focus:outline-none focus:ring-2 focus:ring-[#5B9BD5]/60"
            />
          </div>

          {error && (
            <p className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-300">
              {error}
            </p>
          )}

          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="clay-elevated h-11 flex-1 cursor-pointer rounded-[18px] text-sm font-bold text-[#9A94B0]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="h-11 flex-1 cursor-pointer rounded-[18px] text-sm font-extrabold text-white"
              style={{
                background: accentBarStyle,
                boxShadow:
                  "inset 1.5px 1.5px 3px rgba(255,255,255,0.24), 0 6px 14px rgba(0,0,0,0.3)",
              }}
            >
              {initial ? "Simpan Perubahan" : "Simpan Kanji"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

export function CustomKanjiApp() {
  const {
    mounted,
    now,
    items,
    masteredCount,
    dueCount,
    unlearnedCount,
    addItem,
    updateItem,
    deleteItem,
    toggleStatus,
    markMastered,
    scheduleReview,
    resetAll,
  } = useCustomKanji();

  const level = useMemo(() => buildCustomLevelConfig(items), [items]);
  const [mode, setMode] = useState<StudyMode>("list");
  const [filter, setFilter] = useState<ListFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isQuizActive, setIsQuizActive] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CustomKanjiItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<CustomKanjiItem | null>(null);

  const [notice, setNotice] = useState<{
    text: string;
    tone: "sky" | "emerald" | "rose";
  } | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback(
    (text: string, tone: "sky" | "emerald" | "rose" = "sky") => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      setNotice({ text, tone });
      noticeTimerRef.current = window.setTimeout(() => {
        setNotice(null);
        noticeTimerRef.current = null;
      }, 3200);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filter === "unmemorized" && item.status !== "unlearned") return false;
      if (filter === "memorized" && item.status !== "mastered") return false;
      if (!trimmedQuery) return true;
      return (
        item.kanji.toLowerCase().includes(trimmedQuery) ||
        item.yomikata.toLowerCase().includes(trimmedQuery) ||
        item.imi.toLowerCase().includes(trimmedQuery) ||
        (item.note?.toLowerCase().includes(trimmedQuery) ?? false)
      );
    });
  }, [items, filter, trimmedQuery]);

  // Index mapping for reused FlashcardMode (expects `no: number`)
  const indexToId = useMemo(() => {
    const map = new Map<number, string>();
    items.forEach((item, idx) => map.set(idx + 1, item.id));
    return map;
  }, [items]);

  const isMemorizedByNo = useCallback(
    (no: number) => {
      const id = indexToId.get(no);
      if (!id) return false;
      const item = items.find((i) => i.id === id);
      if (!item) return false;
      if (item.status === "mastered") return true;
      if (item.reviewAt !== undefined && now > 0 && now < item.reviewAt) {
        return true;
      }
      return false;
    },
    [indexToId, items, now]
  );

  const isPermanentByNo = useCallback(
    (no: number) => {
      const id = indexToId.get(no);
      if (!id) return false;
      return items.find((i) => i.id === id)?.status === "mastered";
    },
    [indexToId, items]
  );

  const isDueReviewByNo = useCallback(
    (no: number) => {
      const id = indexToId.get(no);
      if (!id) return false;
      const item = items.find((i) => i.id === id);
      if (!item || item.status === "mastered" || item.reviewAt === undefined) {
        return false;
      }
      return now >= item.reviewAt;
    },
    [indexToId, items, now]
  );

  const getRemainingMsByNo = useCallback(
    (no: number) => {
      const id = indexToId.get(no);
      if (!id) return 0;
      const item = items.find((i) => i.id === id);
      if (!item || item.status === "mastered" || item.reviewAt === undefined) {
        return 0;
      }
      const remaining = item.reviewAt - now;
      return remaining > 0 ? remaining : 0;
    },
    [indexToId, items, now]
  );

  const handleToggleByNo = useCallback(
    (no: number) => {
      const id = indexToId.get(no);
      if (id) toggleStatus(id);
    },
    [indexToId, toggleStatus]
  );

  const handleMarkPermanentByNo = useCallback(
    (no: number) => {
      const id = indexToId.get(no);
      if (id) markMastered(id);
    },
    [indexToId, markMastered]
  );

  const handleScheduleReviewByNo = useCallback(
    (no: number, durationMs: number) => {
      const id = indexToId.get(no);
      if (id) scheduleReview(id, durationMs);
    },
    [indexToId, scheduleReview]
  );

  const handleChangeMode = (nextMode: StudyMode) => {
    setMode(nextMode);
    if (nextMode !== "quiz") setIsQuizActive(false);
  };

  const showFocusedQuiz = mode === "quiz" && isQuizActive;

  const filters: { id: "all" | "unmemorized" | "memorized"; label: string; count: number }[] = [
    { id: "all", label: "Semua", count: items.length },
    { id: "unmemorized", label: "Belum", count: unlearnedCount },
    { id: "memorized", label: "Hafal", count: masteredCount },
  ];

  return (
    <div className="min-h-screen bg-[#0D0C14] text-[#F4F2FA]">
      {!showFocusedQuiz && (
        <Header
          level={level}
          totalMemorized={masteredCount}
          totalPermanent={masteredCount}
          totalDueReview={dueCount}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onResetCurrentLevel={() => {
            resetAll();
            showNotice("Seluruh kanji kustom telah dihapus.", "rose");
          }}
          onResetAllLevels={() => {
            clearAllLevelsStorage();
            resetAll();
            showNotice("Seluruh progress & kanji kustom direset.", "rose");
          }}
          mounted={mounted}
        />
      )}

      <main
        className={`relative mx-auto max-w-6xl px-3.5 sm:px-6 ${
          showFocusedQuiz
            ? "py-3.5 pb-8 sm:py-4"
            : "space-y-3.5 pt-3.5 pb-14 sm:space-y-4 sm:pt-4 sm:pb-16"
        }`}
      >
        {!showFocusedQuiz && (
          <>
            {/* Top Action Bar */}
            <section className="clay-surface flex flex-col gap-3 rounded-[26px] p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
              <div>
                <h2 className="text-base font-extrabold tracking-tight text-[#F4F2FA] sm:text-lg">
                  Kanji Kustom (Personal Deck)
                </h2>
                <p className="text-[11px] font-medium text-[#9A94B0] sm:text-xs">
                  {mounted ? items.length : 0} kanji tersimpan •{" "}
                  {mounted ? masteredCount : 0} hafal
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(null);
                      setFormOpen(true);
                    }}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[16px] px-4 text-xs font-extrabold text-white sm:text-sm"
                    style={{
                      background: level.accentBarStyle,
                      boxShadow:
                        "inset 1.5px 1.5px 3px rgba(255,255,255,0.24), 0 4px 10px rgba(0,0,0,0.3)",
                    }}
                  >
                    <Plus className="h-4 w-4" />
                    <span>Tambah Kanji</span>
                  </button>
                )}
              </div>
            </section>

            {/* Mode Tabs */}
            <div className="flex justify-end">
              <ModeTabs
                level={level}
                mode={mode}
                onChangeMode={handleChangeMode}
              />
            </div>
          </>
        )}

        {/* Mode Content */}
        {mode === "list" && (
          <div className="space-y-3 sm:space-y-4">
            {items.length === 0 ? (
              <div className="clay-surface flex flex-col items-center justify-center rounded-[30px] px-6 py-14 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#5B9BD5]/15 text-[#8CC0EC] ring-1 ring-[#5B9BD5]/30">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-[#F4F2FA]">
                  Belum ada kanji kustom
                </h3>
                <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#9A94B0] sm:text-sm">
                  Mulai bangun deck pribadimu sendiri. Tambahkan kanji sulit
                  atau kosakata baru, lalu pelajari dengan Flashcard 3D dan Kuis.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(null);
                      setFormOpen(true);
                    }}
                    className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-[18px] px-5 text-sm font-extrabold text-white"
                    style={{
                      background: level.accentBarStyle,
                      boxShadow:
                        "inset 1.5px 1.5px 3px rgba(255,255,255,0.24), 0 6px 14px rgba(0,0,0,0.3)",
                    }}
                  >
                    <Plus className="h-4 w-4" />
                    <span>Tambah Kanji</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* 1-Row Filter Bar */}
                <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center">
                  {filters.map((f) => {
                    const active = filter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFilter(f.id)}
                        className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-bold sm:px-3.5 sm:py-2 sm:text-sm ${
                          active ? "text-white" : "clay-elevated text-[#9A94B0]"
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
                        <span className="truncate">{f.label}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] sm:ml-0.5 sm:px-2 sm:text-[11px] ${
                            active
                              ? "bg-black/25 text-current"
                              : "bg-black/30 text-[#9A94B0]"
                          }`}
                        >
                          {f.count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {filteredItems.length === 0 ? (
                  <div className="clay-surface rounded-[28px] px-6 py-12 text-center">
                    <p className="text-sm font-bold text-[#F4F2FA]">
                      Tidak ada kanji yang cocok dengan filter atau pencarian.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setFilter("all");
                        setSearchQuery("");
                      }}
                      className="clay-elevated mt-4 h-10 cursor-pointer rounded-full px-5 text-xs font-bold text-[#F4F2FA]"
                    >
                      Tampilkan semua
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredItems.map((item, idx) => {
                      const mastered = item.status === "mastered";
                      return (
                        <article
                          key={item.id}
                          className={`clay-surface flex flex-col justify-between rounded-[28px] p-5 ${
                            mastered ? "border border-[#5B9BD5]/45" : ""
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <span className="clay-inset rounded-full px-2.5 py-0.5 text-[11px] font-bold text-[#9A94B0]">
                                  #{idx + 1}
                                </span>
                                {mastered && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#5B9BD5]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#8CC0EC]">
                                    Hafal
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => speakJapanese(item.yomikata)}
                                  className="clay-elevated flex h-9 w-9 cursor-pointer items-center justify-center rounded-2xl text-[#9A94B0]"
                                  aria-label={`Putar pengucapan ${item.kanji} (${item.yomikata})`}
                                  title="Putar audio"
                                >
                                  <Volume2 className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingItem(item);
                                    setFormOpen(true);
                                  }}
                                  className="clay-elevated flex h-9 w-9 cursor-pointer items-center justify-center rounded-2xl text-[#9A94B0]"
                                  aria-label={`Edit ${item.kanji}`}
                                  title="Edit"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeletingItem(item)}
                                  className="clay-elevated flex h-9 w-9 cursor-pointer items-center justify-center rounded-2xl text-rose-400"
                                  aria-label={`Hapus ${item.kanji}`}
                                  title="Hapus"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>

                            <div className="mt-3">
                              <h3 className="font-jp text-4xl font-bold tracking-tight text-[#F4F2FA]">
                                {item.kanji}
                              </h3>
                              <p className="font-jp mt-2 text-sm font-bold text-[#8CC0EC]">
                                {item.yomikata}
                              </p>
                              <p className="mt-1.5 text-sm font-semibold leading-snug text-[#F4F2FA]/90">
                                {item.imi}
                              </p>
                              {item.note && (
                                <p className="clay-inset mt-3 rounded-[16px] px-3 py-2 text-xs leading-relaxed text-[#9A94B0]">
                                  {item.note}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="mt-4 pt-2">
                            <button
                              type="button"
                              onClick={() => toggleStatus(item.id)}
                              className={`flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[18px] text-xs font-extrabold sm:text-sm ${
                                mastered
                                  ? "border border-[#5B9BD5]/45 bg-[#5B9BD5]/15 text-[#8CC0EC]"
                                  : "clay-elevated text-[#F4F2FA]"
                              }`}
                            >
                              {mastered ? (
                                <>
                                  <CheckCircle2 className="h-4 w-4" />
                                  Hafal
                                </>
                              ) : (
                                <>
                                  <Circle className="h-4 w-4" />
                                  Tandai Hafal
                                </>
                              )}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {mode === "flashcard" &&
          (items.length === 0 ? (
            <div className="clay-surface mx-auto max-w-lg rounded-[30px] px-6 py-12 text-center">
              <p className="text-base font-extrabold text-[#F4F2FA]">
                Tambahkan kanji dulu untuk mulai Flashcard
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingItem(null);
                  setFormOpen(true);
                }}
                className="mt-4 inline-flex h-11 cursor-pointer items-center gap-2 rounded-[18px] px-5 text-sm font-extrabold text-white"
                style={{ background: level.accentBarStyle }}
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Kanji</span>
              </button>
            </div>
          ) : (
            <FlashcardMode
              level={level}
              items={level.allItems}
              pageNumber={1}
              isMemorized={isMemorizedByNo}
              isPermanent={isPermanentByNo}
              isDueReview={isDueReviewByNo}
              getRemainingMs={getRemainingMsByNo}
              onToggleMemorized={handleToggleByNo}
              onMarkPermanent={handleMarkPermanentByNo}
              onScheduleReview={handleScheduleReviewByNo}
              onGoToQuiz={() => handleChangeMode("quiz")}
              onGoToList={() => handleChangeMode("list")}
            />
          ))}

        {mode === "quiz" && (
          <QuizMode
            level={level}
            items={level.allItems}
            pageNumber={1}
            onActiveChange={setIsQuizActive}
          />
        )}
      </main>

      {/* Add / Edit Modal */}
      {formOpen && (
        <CustomKanjiFormModal
          initial={editingItem}
          onClose={() => {
            setFormOpen(false);
            setEditingItem(null);
          }}
          onSave={(input) => {
            if (editingItem) {
              updateItem(editingItem.id, input);
              showNotice(`Kanji ${input.kanji} berhasil diperbarui.`, "sky");
            } else {
              addItem(input);
              showNotice(`Kanji ${input.kanji} ditambahkan ke deck!`, "emerald");
            }
          }}
          accentBarStyle={level.accentBarStyle}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingItem &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={() => setDeletingItem(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              className="clay-surface w-full max-w-sm rounded-[30px] p-6"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-extrabold text-[#F4F2FA]">
                Hapus kanji{" "}
                <span className="font-jp text-[#8CC0EC]">
                  {deletingItem.kanji}
                </span>
                ?
              </h2>
              <p className="mt-1.5 text-sm text-[#9A94B0]">
                Kanji ini akan dihapus permanen dari daftar Kanji Kustom di
                perangkat ini.
              </p>
              <div className="mt-6 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeletingItem(null)}
                  className="clay-elevated h-11 flex-1 cursor-pointer rounded-[18px] text-sm font-bold text-[#9A94B0]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const label = deletingItem.kanji;
                    deleteItem(deletingItem.id);
                    setDeletingItem(null);
                    showNotice(`Kanji ${label} dihapus.`, "rose");
                  }}
                  className="h-11 flex-1 cursor-pointer rounded-[18px] bg-rose-600 text-sm font-extrabold text-white"
                >
                  Ya, Hapus
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Toast Notice */}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className={`clay-surface fixed left-4 right-4 top-3 z-50 flex items-center justify-between gap-2.5 rounded-[20px] border px-4 py-3 text-xs font-bold sm:bottom-5 sm:left-auto sm:right-5 sm:top-auto sm:max-w-sm sm:justify-start sm:text-sm ${
            notice.tone === "emerald"
              ? "border-emerald-500/45 bg-[#11201b] text-emerald-200"
              : notice.tone === "rose"
              ? "border-rose-500/45 bg-[#231419] text-rose-200"
              : "border-[#5B9BD5]/45 bg-[#121c29] text-[#B3D4F1]"
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Tutup notifikasi"
            className="ml-1 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#9A94B0]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
