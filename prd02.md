Product Requirements Document (PRD): Shikashi — Aplikasi Belajar Kanji

1. Ringkasan Proyek

Nama Produk: Shikashi

Tagline: "Little steps. Big bloom." — Cara yang lebih lembut untuk bertumbuh.

Tujuan: Menyediakan platform belajar mandiri berbasis web yang cepat, responsif, dan nyaman di mata (Dark Claymorphism / Soft 3D) untuk menghafal kosakata & kanji dari tiga kurikulum berbeda (JFT-Basic 613, JLPT N5, dan JLPT N4).

Target Pengguna: Pelajar bahasa Jepang (penggunaan pribadi / mandiri) di perangkat mobile maupun desktop.

2. Tech Stack & Arsitektur

Framework: Next.js (App Router) dengan React Client Components ('use client').

Styling: Tailwind CSS v4.

Ikon: lucide-react.

Animasi: framer-motion (transisi halaman, animasi 3D flip flashcard, dan animasi progress bar).

Penyimpanan Data: localStorage (100% client-side, tanpa backend/database).

Audio: Web Speech API bawaan browser (lang = 'ja-JP').

Tipografi: Nunito (UI utama) dan Noto Sans JP (huruf Jepang) melalui next/font/google.

Deployment: Vercel.

3. Struktur Data (3 Deck Kanji)

Seluruh file data statis diletakkan di folder src/data/:

JFT-Basic (kanji_613-v2.json)

Total: 613 kanji | 21 halaman (30/halaman; hal. 21 berisi 13 item).

Skema item: { no, kanji, yomikata, imi }.

JLPT N5 (kanji_n5_satuan.json)

Total: 102 kanji | 11 halaman (10/halaman; hal. 11 berisi 2 item).

Skema item: { no, kanji, arti, onyomi: string[], kunyomi: string[], kosakata: { word, reading, meaning }[] }.

JLPT N4 (kanji_n4.json)

Total: 166 kanji | 17 halaman (10/halaman; hal. 17 berisi 6 item).

Skema item: { no, kanji, arti, onyomi: string[], kunyomi: string[] }.

4. Desain UI/UX — Dark Claymorphism (Soft 3D)

4.1. Palet Warna & Material

Canvas / Page Background: #0D0C14 (gelap tenang, nyaman untuk sesi malam).

Primary Dark Clay Surface (Card): #181625 dengan highlight atas-kiri dan bayangan dalam bawah-kanan.

Elevated / Secondary Clay Surface: #211E33.

Primary Text: #F4F2FA.

Muted Text: #9A94B0.

Aksen Warna per Level:

JFT 613: Orchid #7C63C9 (shaded base #523B96).

JLPT N5: Sage #5E9E82 (shaded base #3B6D57).

JLPT N4: Peach #D48772 (shaded base #9E5947).

4.2. Volumetric Dark Clay Recipe

Setiap permukaan clay dibangun dari 4 lapis bayangan (highlight atas-kiri, inner shading bawah-kanan, close contact shadow, dan ambient shadow) dengan sudut membulat besar (28px–36px untuk card utama, 18px–22px untuk tombol, dan full pill untuk progress track & badge). Tombol aktif memiliki efek kompresi fisik (pressable) saat diklik.

4.3. Responsivitas & Aksesibilitas

Pendekatan mobile-first dengan target sentuh minimal 44px dan tanpa horizontal overflow pada lebar layar 320px.

Mendukung prefers-reduced-motion untuk mengurangi transisi bagi pengguna sensitif gerak.

Fokus keyboard yang jelas dan kontras teks yang terbaca baik pada tema gelap.

5. Fitur Utama & Kebutuhan Fungsional

5.1. Header & Navigation

Logo Shikashi dengan ikon buku/bunga bergaya Dark Clay di sisi kiri.

Menu switch level ringkas: JFT, N5, N4.

Search bar cepat (pencarian berdasarkan huruf kanji, bacaan/yomikata/onyomi/kunyomi, atau arti).

Tombol Reset Progress dengan modal konfirmasi (opsi reset per level atau seluruh level).

5.2. Level Picker (Hero Ringkas)

Tiga kartu clay taktil untuk memilih deck aktif (JFT 613, JLPT N5, JLPT N4).

Masing-masing kartu menampilkan inset pill progress bar (contoh: 12 / 102 hafal) dan badge Aktif ketika dipilih.

5.3. Selector Halaman

Deretan tombol halaman berbentuk kotak clay membulat yang dapat di-scroll secara horizontal di HP, dilengkapi opsi tampilan Grid semua halaman.

Indikator progress tipis pada setiap tombol halaman dan perubahan warna ketika seluruh kanji di halaman tersebut telah hafal.

5.4. Tiga Mode Belajar per Halaman (Tab Clay Pressable)

Mode Daftar (List/Grid)

JFT: Menampilkan no, kanji, yomikata, imi.

N5: Menampilkan no, kanji, arti, pill onyomi & kunyomi, serta daftar contoh kosakata.

N4: Menampilkan no, kanji, arti, pill onyomi & kunyomi.

Setiap kartu dilengkapi tombol Audio (Web Speech API ja-JP) dan tombol Tandai Hafal.

Filter tampilan: Semua, Belum Hafal, Sudah Hafal.

Mode Flashcard

Satu kartu besar di tengah layar dengan animasi 3D flip (framer-motion).

Kontrol navigasi: Sebelumnya, Berikutnya, Acak (Shuffle), Audio, dan tombol cepat Tandai Hafal.

Mode Kuis Pilihan Ganda

Soal acak dari halaman yang sedang aktif (4 opsi jawaban per soal).

Pilihan tipe kuis: tebak Arti atau tebak Bacaan.

Indikator benar/salah instan dan ringkasan skor di akhir sesi kuis.

5.5. Persistensi Data (localStorage)

Progress disimpan terpisah per level menggunakan key:

shikashi_progress_jft

shikashi_progress_n5

shikashi_progress_n4

Pembacaan localStorage dilakukan di dalam useEffect (pengecekan mounted state) untuk mencegah hydration mismatch error pada Next.js.

6. Kebutuhan Non-Fungsional

Performa: Cepat karena seluruh data dimuat lokal dari file JSON statis.

Stabilitas: Bebas hydration error pada Next.js App Router.

Maintainability: Struktur kode modular (components/, types/, lib/ atau utils/).

7. Checklist Implementasi

[ ] Pastikan lucide-react dan framer-motion terpasang

[ ] Tempatkan kanji_613-v2.json, kanji_n5_satuan.json, dan kanji_n4.json di src/data/

[ ] Konfigurasi font Nunito dan Noto Sans JP di layout.tsx

[ ] Implementasi token warna & utilitas CSS Dark Claymorphism di globals.css

[ ] Buat helper localStorage terpisah untuk key JFT, N5, dan N4

[ ] Bangun komponen Header, Level Picker, Search Bar, dan Page Selector

[ ] Bangun komponen Mode Daftar (adaptif untuk skema JFT, N5, dan N4)

[ ] Bangun komponen Mode Flashcard (3D Flip + Shuffle + Audio)

[ ] Bangun komponen Mode Kuis Pilihan Ganda + Ringkasan Skor

[ ] Pengujian responsivitas mobile (mulai dari 320px) & aksesibilitas