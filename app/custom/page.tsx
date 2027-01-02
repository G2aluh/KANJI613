import type { Metadata } from "next";
import { CustomKanjiApp } from "@/components/CustomKanjiApp";

export const metadata: Metadata = {
  title: "Kanji Kustom — Shikashi",
  description:
    "Buat, edit, dan pelajari daftar kanji pribadimu sendiri dengan Flashcard 3D dan Kuis di Shikashi.",
};

export default function CustomKanjiPage() {
  return <CustomKanjiApp />;
}
