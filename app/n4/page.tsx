import type { Metadata } from "next";
import { KanjiApp } from "@/components/KanjiApp";

export const metadata: Metadata = {
  title: "JLPT N4 — Shikashi",
  description:
    "Belajar 166 kanji JLPT N4 lengkap dengan onyomi dan kunyomi dalam 17 halaman.",
};

export default function N4Page() {
  return <KanjiApp levelId="n4" />;
}
