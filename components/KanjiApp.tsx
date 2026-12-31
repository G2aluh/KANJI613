"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FlashcardMode } from "@/components/FlashcardMode";
import { Header } from "@/components/Header";
import { ListMode } from "@/components/ListMode";
import { ModeTabs } from "@/components/ModeTabs";
import { PageSelector } from "@/components/PageSelector";
import { QuizMode } from "@/components/QuizMode";
import { SearchResults } from "@/components/SearchResults";
import { useKanjiProgress } from "@/hooks/useKanjiProgress";
import { allKanjiItems, getPageItems, kanjiData } from "@/lib/kanji-data";
import type { StudyMode } from "@/types/kanji";

export function KanjiApp() {
  const [currentPage, setCurrentPage] = useState(1);
  const [mode, setMode] = useState<StudyMode>("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [isQuizActive, setIsQuizActive] = useState(false);

  const {
    mounted,
    isMemorized,
    isPermanent,
    isDueReview,
    getRemainingMs,
    toggleMemorized,
    markMemorized,
    resetProgress,
    totalMemorized,
    totalDueReview,
    getPageStats,
  } = useKanjiProgress();

  const pageItems = useMemo(() => getPageItems(currentPage), [currentPage]);

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!trimmedQuery) return [];
    return allKanjiItems.filter(
      (item) =>
        item.kanji.toLowerCase().includes(trimmedQuery) ||
        item.yomikata.toLowerCase().includes(trimmedQuery) ||
        item.imi.toLowerCase().includes(trimmedQuery) ||
        String(item.no) === trimmedQuery
    );
  }, [trimmedQuery]);

  const handleJumpToPage = (page: number) => {
    setCurrentPage(page);
    setSearchQuery("");
    setMode("list");
    setIsQuizActive(false);
  };

  const handleChangeMode = (nextMode: StudyMode) => {
    setMode(nextMode);
    if (nextMode !== "quiz") {
      setIsQuizActive(false);
    }
  };

  const showFocusedQuiz = mode === "quiz" && isQuizActive && !trimmedQuery;

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      {!showFocusedQuiz && (
        <Header
          totalItems={kanjiData.total_items}
          totalMemorized={totalMemorized}
          totalDueReview={totalDueReview}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onResetProgress={resetProgress}
          mounted={mounted}
        />
      )}

      <main
        className={`mx-auto max-w-6xl px-4 sm:px-6 ${
          showFocusedQuiz ? "py-4 pb-8" : "space-y-6 py-6 pb-16"
        }`}
      >
        {trimmedQuery ? (
          <SearchResults
            query={searchQuery.trim()}
            results={searchResults}
            onClear={() => setSearchQuery("")}
            onJumpToPage={handleJumpToPage}
            isMemorized={isMemorized}
            isPermanent={isPermanent}
            isDueReview={isDueReview}
            getRemainingMs={getRemainingMs}
            onToggleMemorized={toggleMemorized}
          />
        ) : (
          <>
            {!showFocusedQuiz && (
              <>
                <PageSelector
                  currentPage={currentPage}
                  onSelectPage={setCurrentPage}
                  getPageStats={getPageStats}
                />

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-zinc-100">
                      Halaman {currentPage}
                    </h2>
                    <p className="text-xs text-zinc-400">
                      {pageItems.length} kanji • No. {pageItems[0]?.no}–
                      {pageItems[pageItems.length - 1]?.no}
                    </p>
                  </div>
                  <ModeTabs mode={mode} onChangeMode={handleChangeMode} />
                </div>
              </>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={`${mode}-${currentPage}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                {mode === "list" && (
                  <ListMode
                    items={pageItems}
                    pageNumber={currentPage}
                    isMemorized={isMemorized}
                    isPermanent={isPermanent}
                    isDueReview={isDueReview}
                    getRemainingMs={getRemainingMs}
                    onToggleMemorized={toggleMemorized}
                    onGoToPage={setCurrentPage}
                  />
                )}

                {mode === "flashcard" && (
                  <FlashcardMode
                    items={pageItems}
                    pageNumber={currentPage}
                    isMemorized={isMemorized}
                    isPermanent={isPermanent}
                    isDueReview={isDueReview}
                    getRemainingMs={getRemainingMs}
                    onToggleMemorized={toggleMemorized}
                    onGoToPage={setCurrentPage}
                    onGoToQuiz={() => handleChangeMode("quiz")}
                    onGoToList={() => handleChangeMode("list")}
                  />
                )}

                {mode === "quiz" && (
                  <QuizMode
                    items={pageItems}
                    pageNumber={currentPage}
                    onMarkMemorized={markMemorized}
                    onActiveChange={setIsQuizActive}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </>
        )}
      </main>
    </div>
  );
}
