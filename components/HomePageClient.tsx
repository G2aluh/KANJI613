"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  Flower2,
  Infinity as InfinityIcon,
  Layers,
  Sparkles,
  Trophy,
  Volume2,
} from "lucide-react";
import { useAllLevelsProgress } from "@/hooks/useKanjiProgress";
import { useCustomKanji } from "@/hooks/useCustomKanji";
import { CUSTOM_ACCENT } from "@/lib/custom-level";
import { LEVEL_ORDER, LEVELS, TOTAL_ALL_KANJI } from "@/lib/kanji-data";

export function HomePageClient() {
  const {
    mounted,
    byLevel,
    grandTotalMemorized,
    grandTotalPermanent,
    grandTotalDue,
  } = useAllLevelsProgress();
  const { items: customItems, masteredCount: customMastered } = useCustomKanji();

  const overallPercent =
    TOTAL_ALL_KANJI > 0
      ? Math.round((grandTotalMemorized / TOTAL_ALL_KANJI) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-[#0D0C14] text-[#F4F2FA]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#0D0C14]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/15 bg-[#121118] text-[#F4F2FA]"
              style={{
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.14), 0 4px 12px rgba(0,0,0,0.45)",
              }}
            >
              <Flower2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-extrabold leading-tight tracking-tight text-[#F4F2FA]">
                Shikashi
              </p>
              <p className="text-[11px] font-medium text-[#9A94B0]">
                Dibuat oleh Galuh Saputra 35A LPK OPI.
              </p>
            </div>
          </Link>

          <nav
            aria-label="Pilih deck kanji"
            className="clay-inset inline-flex items-center gap-1 rounded-full p-1"
          >
            {LEVEL_ORDER.map((id) => {
              const lvl = LEVELS[id];
              return (
                <Link
                  key={id}
                  href={lvl.href}
                  className="clay-pressable inline-flex h-8 min-w-[36px] items-center justify-center rounded-full px-2 text-xs font-bold text-[#9A94B0] sm:px-3"
                >
                  {lvl.shortLabel}
                </Link>
              );
            })}
            <Link
              href="/custom"
              className="clay-pressable inline-flex h-8 min-w-[44px] items-center justify-center rounded-full px-2.5 text-xs font-bold text-[#8CC0EC] sm:px-3"
            >
              Kustom
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 pb-16 sm:px-6 sm:py-12">
        {/* Hero Card */}
        <section className="clay-surface relative overflow-hidden rounded-[32px] p-6 sm:p-10">
          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <span className="clay-elevated inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-[#B8A6F0]">
                <Sparkles className="h-3.5 w-3.5" />
                Belajar jadi lebih mudah.
              </span>
              <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[#F4F2FA] sm:text-4xl">
                Cara yang lebih lembut untuk menghafal kanji.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#9A94B0] sm:text-base">
                Pilih deck belajarmu dari tiga kurikulum utama:{" "}
                <span className="font-bold text-[#B8A6F0]">JFT-Basic 613</span>,{" "}
                <span className="font-bold text-[#92D1B4]">JLPT N5</span>, dan{" "}
                <span className="font-bold text-[#F0B4A2]">JLPT N4</span>. Semua
                progress tersimpan otomatis di perangkatmu.
              </p>
            </div>

            {/* Overall Progress Card */}
            <div className="clay-elevated w-full rounded-[28px] p-5 lg:w-[320px] lg:shrink-0">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#9A94B0]">
                Progress Total
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-[#F4F2FA]">
                  {mounted ? grandTotalMemorized : 0}
                </span>
                <span className="text-sm font-bold text-[#9A94B0]">
                  / {TOTAL_ALL_KANJI} kanji
                </span>
              </div>

              <div className="clay-inset mt-3 h-3 w-full overflow-hidden rounded-full p-0.5">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background:
                      "linear-gradient(90deg, #7C63C9 0%, #5E9E82 55%, #D48772 100%)",
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: `${mounted ? overallPercent : 0}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-[#9A94B0]">
                  {mounted ? overallPercent : 0}% selesai
                </span>
                {mounted && grandTotalPermanent > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-bold text-sky-300">
                    <InfinityIcon className="h-3 w-3" />
                    {grandTotalPermanent} hafal
                  </span>
                )}
                {mounted && grandTotalDue > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                    <Clock className="h-3 w-3" />
                    {grandTotalDue} review
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 3 Tactile Level Picker Cards */}
        <section aria-labelledby="level-picker-heading" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2
                id="level-picker-heading"
                className="text-xl font-extrabold tracking-tight text-[#F4F2FA]"
              >
                Pilih Level Kanji
              </h2>
              <p className="text-xs font-medium text-[#9A94B0]">
                Setiap level punya penyimpanan progress terpisah di perangkat ini.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {LEVEL_ORDER.map((id, idx) => {
              const lvl = LEVELS[id];
              const stats = byLevel[id];
              const pct =
                stats.total > 0
                  ? Math.round((stats.memorized / stats.total) * 100)
                  : 0;

              return (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: idx * 0.06 }}
                >
                  <Link
                    href={lvl.href}
                    className="clay-surface clay-pressable group flex h-full flex-col justify-between rounded-[30px] p-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className="inline-flex items-center rounded-full px-3 py-1 text-xs font-extrabold text-white"
                          style={{
                            background: lvl.accentBarStyle,
                            boxShadow:
                              "inset 1px 1px 2px rgba(255,255,255,0.25), 0 4px 10px rgba(0,0,0,0.3)",
                          }}
                        >
                          {lvl.shortLabel}
                        </span>
                        <span className="text-xs font-bold text-[#9A94B0]">
                          {lvl.totalPages} halaman
                        </span>
                      </div>

                      <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-[#F4F2FA]">
                        {lvl.title}
                      </h3>
                      <p className={`text-xs font-bold ${lvl.accentTextClass}`}>
                        {lvl.subtitle}
                      </p>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#9A94B0]">
                        {lvl.description}
                      </p>
                    </div>

                    <div className="mt-6 space-y-3">
                      {/* Inset Progress Pill */}
                      <div>
                        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1 text-xs">
                          <span className="font-bold text-[#F4F2FA]">
                            {mounted ? stats.memorized : 0} / {stats.total} hafal
                          </span>
                          <span className="font-bold text-[#9A94B0]">
                            {mounted ? pct : 0}%
                          </span>
                        </div>
                        <div className="clay-inset h-2.5 w-full overflow-hidden rounded-full p-0.5">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${mounted ? pct : 0}%`,
                              background: lvl.accentBarStyle,
                            }}
                          />
                        </div>
                      </div>

                      {/* Badges */}
                      {mounted && (stats.permanent > 0 || stats.due > 0) && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {stats.permanent > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-bold text-sky-300">
                              <InfinityIcon className="h-3 w-3" />
                              {stats.permanent} hafal
                            </span>
                          )}
                          {stats.due > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                              <Clock className="h-3 w-3" />
                              {stats.due} review ulang
                            </span>
                          )}
                        </div>
                      )}

                      {/* CTA Button */}
                      <div
                        className="mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-[18px] text-sm font-extrabold text-white transition-transform"
                        style={{
                          background: lvl.accentBarStyle,
                          boxShadow:
                            "inset 1.5px 1.5px 3px rgba(255,255,255,0.22), inset -2px -3px 5px rgba(0,0,0,0.3), 0 6px 14px rgba(0,0,0,0.3)",
                        }}
                      >
                        <span>Mulai Belajar</span>
                        <ArrowRight className="h-4 w-4 transition-transform" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Personal Custom Deck Card */}
        <section>
          <Link
            href="/custom"
            className="clay-surface clay-pressable flex flex-col gap-4 rounded-[30px] border border-[#5B9BD5]/30 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
          >
            <div className="min-w-0">
              <span
                className="inline-flex items-center rounded-full px-3 py-1 text-xs font-extrabold text-white"
                style={{
                  background: CUSTOM_ACCENT.barStyle,
                  boxShadow:
                    "inset 1px 1px 2px rgba(255,255,255,0.25), 0 4px 10px rgba(0,0,0,0.3)",
                }}
              >
                Kustom
              </span>
              <h3 className="mt-3 text-xl font-extrabold tracking-tight text-[#F4F2FA]">
                Kanji Kustom (Personal Deck)
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#9A94B0] sm:text-sm">
                Tambah kanji buatanmu sendiri, simpan catatan, lalu latih dengan Daftar, Flashcard 3D, dan Kuis.
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-2 sm:items-end">
              <span className="text-xs font-bold text-[#8CC0EC]">
                {mounted ? customMastered : 0} / {mounted ? customItems.length : 0} hafal
              </span>
              <div
                className="flex h-11 items-center justify-center gap-2 rounded-[18px] px-5 text-sm font-extrabold text-white"
                style={{
                  background: CUSTOM_ACCENT.barStyle,
                  boxShadow:
                    "inset 1.5px 1.5px 3px rgba(255,255,255,0.22), inset -2px -3px 5px rgba(0,0,0,0.3), 0 6px 14px rgba(0,0,0,0.3)",
                }}
              >
                <span>Buka Deck</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </div>
          </Link>
        </section>

        {/* Feature Highlights */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="clay-surface rounded-[26px] p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#7C63C9]/15 text-[#B8A6F0]">
              <Layers className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-sm font-extrabold text-[#F4F2FA]">
              Flashcard 3D + Review 1 Jam
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#9A94B0]">
              Hafal pertama disimpan sementara 60 menit (hijau). Setelah review
              ulang dan dihafal lagi, status menjadi hafal (biru).
            </p>
          </div>

          <div className="clay-surface rounded-[26px] p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#5E9E82]/15 text-[#92D1B4]">
              <Volume2 className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-sm font-extrabold text-[#F4F2FA]">
              Audio Pengucapan Hiragana
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#9A94B0]">
              Audio diputar langsung berdasarkan bacaan hiragana agar akurat di
              semua perangkat, lengkap dengan fallback Web Speech API.
            </p>
          </div>

          <div className="clay-surface rounded-[26px] p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#D48772]/15 text-[#F0B4A2]">
              <Trophy className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-sm font-extrabold text-[#F4F2FA]">
              Kuis Fokus Tanpa Scroll
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#9A94B0]">
              Tebak arti atau bacaan dengan 4 opsi acak. Saat dimulai, tampilan
              otomatis fokus penuh supaya nyaman dipakai di HP.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
