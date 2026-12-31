import type { Metadata } from "next";
import { Noto_Sans_JP, Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Shikashi — Belajar Kanji JFT, N5 & N4",
  description:
    "Little steps. Big bloom. Platform belajar mandiri kanji bahasa Jepang (JFT-Basic 613, JLPT N5, dan JLPT N4) bergaya Dark Claymorphism dengan flashcard 3D, kuis, audio, dan review 1 jam.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${nunito.variable} ${notoSansJP.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full bg-[#0D0C14] text-[#F4F2FA] font-sans selection:bg-[#7C63C9]/35 selection:text-[#F4F2FA]"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
