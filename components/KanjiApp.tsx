"use client";

import { useMemo, useState } from "react";
import { FlashcardMode } from "@/components/FlashcardMode";
import { Header } from "@/components/Header";
import { ListMode } from "@/components/ListMode";
import { ModeTabs } from "@/components/ModeTabs";
import { PageSelector } from "@/components/PageSelector";
import { QuizMode } from "@/components/QuizMode";
import { SearchResults } from "@/components/SearchResults";
import { useKanjiProgress } from "@/hooks/useKanjiProgress";
import { getLevelConfig, getLevelPageItems } from "@/lib/kanji-data";
import type { BuiltInLevelId, ListFilter, StudyMode } from "@/types/kanji";

interface KanjiAppProps {
  levelId: BuiltInLevelId;
}

export function KanjiApp({ levelId }: KanjiAppProps) {
  const level = getLevelConfig(levelId);
  const [currentPage, setCurrentPage] = useState(1);
  const [mode, setMode] = useState<StudyMode>("list");
  const [listFilter, setListFilter] = useState<ListFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isQuizActive, setIsQuizActive] = useState(false);

  const {
    mounted,
    isMemorized,
    isPermanent,
    isDueReview,
    getRemainingMs,
    toggleMemorized,
    markPermanent,
    scheduleReview,
    resetProgress,
    resetAllLevels,
    totalMemorized,
    totalPermanent,
    totalDueReview,
    getPageStats,
  } = useKanjiProgress(levelId);

  const pageItems = useMemo(
    () => getLevelPageItems(levelId, currentPage),
    [levelId, currentPage]
  );

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!trimmedQuery) return [];
    return level.allItems.filter((item) => {
      if (item.kanji.toLowerCase().includes(trimmedQuery)) return true;
      if (item.meaning.toLowerCase().includes(trimmedQuery)) return true;
      if (item.primaryReading.toLowerCase().includes(trimmedQuery)) return true;
      if (item.yomikata?.toLowerCase().includes(trimmedQuery)) return true;
      if (item.onyomi?.some((r) => r.toLowerCase().includes(trimmedQuery)))
        return true;
      if (item.kunyomi?.some((r) => r.toLowerCase().includes(trimmedQuery)))
        return true;
      if (
        item.kosakata?.some(
          (k) =>
            k.word.toLowerCase().includes(trimmedQuery) ||
            k.reading.toLowerCase().includes(trimmedQuery) ||
            k.meaning.toLowerCase().includes(trimmedQuery)
        )
      ) {
        return true;
      }
      if (String(item.no) === trimmedQuery) return true;
      return false;
    });
  }, [level.allItems, trimmedQuery]);

  const handleJumpToPage = (page: number) => {
    setCurrentPage(page);
    setSearchQuery("");
    setMode("list");
    setListFilter("all");
    setIsQuizActive(false);
  };

  const handleReviewClick = () => {
    setSearchQuery("");
    setIsQuizActive(false);
    setMode("list");
    setListFilter("review");
    const currentHasDue = getPageStats(currentPage).due > 0;
    if (!currentHasDue) {
      const firstDuePage = level.pages.find(
        (p) => getPageStats(p.page).due > 0
      );
      if (firstDuePage) {
        setCurrentPage(firstDuePage.page);
      }
    }
  };

  const handleChangeMode = (nextMode: StudyMode) => {
    setMode(nextMode);
    if (nextMode !== "quiz") {
      setIsQuizActive(false);
    }
  };

  const showFocusedQuiz = mode === "quiz" && isQuizActive && !trimmedQuery;

  return (
    <div className="min-h-screen bg-[#0D0C14] text-[#F4F2FA]">
      {!showFocusedQuiz && (
        <Header
          level={level}
          totalMemorized={totalMemorized}
          totalPermanent={totalPermanent}
          totalDueReview={totalDueReview}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onReviewClick={handleReviewClick}
          onResetCurrentLevel={resetProgress}
          onResetAllLevels={resetAllLevels}
          mounted={mounted}
        />
      )}

      <main
        className={`relative mx-auto max-w-6xl px-3.5 sm:px-6 ${
          showFocusedQuiz
            ? "py-3.5 pb-8 sm:py-4"
            : "space-y-3 pt-3.5 pb-14 sm:space-y-4 sm:pt-4 sm:pb-16"
        }`}
      >
        {trimmedQuery ? (
          <SearchResults
            level={level}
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
                  key={`pages-${mode}`}
                  level={level}
                  currentPage={currentPage}
                  onSelectPage={setCurrentPage}
                  getPageStats={getPageStats}
                  defaultCollapsed={mode !== "list"}
                />

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                  <div>
                    <h2 className="text-base font-extrabold tracking-tight text-[#F4F2FA] sm:text-lg">
                      {level.title} — Halaman {currentPage}
                    </h2>
                    <p className="text-[11px] font-medium text-[#9A94B0] sm:text-xs">
                      {pageItems.length} kanji • No. {pageItems[0]?.no}–
                      {pageItems[pageItems.length - 1]?.no}
                    </p>
                  </div>
                  <ModeTabs
                    level={level}
                    mode={mode}
                    onChangeMode={handleChangeMode}
                  />
                </div>
              </>
            )}

            <div key={`${levelId}-${mode}-${currentPage}`}>
              {mode === "list" && (
                <ListMode
                  level={level}
                  items={pageItems}
                  pageNumber={currentPage}
                  isMemorized={isMemorized}
                  isPermanent={isPermanent}
                  isDueReview={isDueReview}
                  getRemainingMs={getRemainingMs}
                  onToggleMemorized={toggleMemorized}
                  onGoToPage={setCurrentPage}
                  filter={listFilter}
                  onFilterChange={setListFilter}
                />
              )}

              {mode === "flashcard" && (
                <FlashcardMode
                  level={level}
                  items={pageItems}
                  pageNumber={currentPage}
                  isMemorized={isMemorized}
                  isPermanent={isPermanent}
                  isDueReview={isDueReview}
                  getRemainingMs={getRemainingMs}
                  onToggleMemorized={toggleMemorized}
                  onMarkPermanent={markPermanent}
                  onScheduleReview={scheduleReview}
                  onGoToPage={setCurrentPage}
                  onGoToQuiz={() => handleChangeMode("quiz")}
                  onGoToList={() => handleChangeMode("list")}
                />
              )}

              {mode === "quiz" && (
                <QuizMode
                  level={level}
                  items={pageItems}
                  pageNumber={currentPage}
                  onActiveChange={setIsQuizActive}
                />
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
