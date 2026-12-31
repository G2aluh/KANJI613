import type { Metadata } from "next";
import { KanjiApp } from "@/components/KanjiApp";

export const metadata: Metadata = {
  title: "JFT 613 — Shikashi",
  description:
    "Belajar 613 kosakata & kanji JFT-Basic dalam 21 halaman dengan mode daftar, flashcard 3D, kuis pilihan ganda, dan review 1 jam.",
};

export default function JftPage() {
  return <KanjiApp levelId="jft" />;
}
