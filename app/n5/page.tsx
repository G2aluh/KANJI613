import type { Metadata } from "next";
import { KanjiApp } from "@/components/KanjiApp";

export const metadata: Metadata = {
  title: "JLPT N5 — Shikashi",
  description:
    "Belajar 102 kanji JLPT N5 lengkap dengan onyomi, kunyomi, dan contoh kosakata dalam 11 halaman.",
};

export default function N5Page() {
  return <KanjiApp levelId="n5" />;
}
