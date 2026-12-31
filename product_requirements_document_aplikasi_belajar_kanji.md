# Product Requirements Document (PRD): Website Belajar Kanji (613 Kanji)

## 1. Ringkasan Proyek
* **Nama Produk:** Aplikasi Web Belajar Kanji (613 Kosakata & Kanji)
* **Tujuan:** Menyediakan platform belajar mandiri berbasis web yang cepat, responsif, dan nyaman di mata (dark mode) untuk menghafal 613 kanji yang terbagi dalam 21 halaman.
* **Target Pengguna:** Pelajar bahasa Jepang (penggunaan pribadi / mandiri) di perangkat mobile maupun desktop.

---

## 2. Tech Stack & Arsitektur
* **Framework:** Next.js (App Router) dengan React Client Components (`'use client'`).
* **Styling:** Tailwind CSS v4.
* **Ikon:** `lucide-react`.
* **Animasi:** `framer-motion` (transisi halaman, animasi 3D flip flashcard, dan animasi progress bar).
* **Penyimpanan Data:** `localStorage` (100% *client-side*, tanpa backend/database).
* **Audio:** Web Speech API bawaan browser (`lang = 'ja-JP'`).
* **Tipografi:** `Noto Sans JP` melalui `next/font/google` untuk keterbacaan huruf Jepang yang optimal.
* **Deployment:** Vercel.

---

## 3. Struktur Data
Sumber data berasal dari file statis `kanji_613-v2.json` yang diletakkan di `src/data/kanji_613-v2.json` (atau `data/kanji_613-v2.json`).

* **Total Item:** 613 kanji
* **Item per Halaman:** 30 kanji (Halaman 1–20), 13 kanji (Halaman 21)
* **Total Halaman:** 21 halaman

```json
{
  "total_items": 613,
  "per_page": 30,
  "total_pages": 21,
  "pages": [
    {
      "page": 1,
      "items": [
        {
          "no": 1,
          "kanji": "魚",
          "yomikata": "さかな",
          "imi": "Ikan"
        }
      ]
    }
  ]
}
```

---

## 4. Desain UI/UX
* **Tema:** Dark Mode elegan, minimalis, dan nyaman untuk sesi belajar malam.
  * **Background Utama:** `#09090b` (Zinc-950)
  * **Permukaan Kartu:** `#18181b` (Zinc-900)
  * **Border:** `#27272a` (Zinc-800) tipis
  * **Aksen Warna:** Lembut (Indigo / Emerald / Violet) untuk indikator aktif, tombol, dan status hafal.
* **Responsivitas (Mobile-First):**
  * Ukuran tombol ramah jempol (*touch-friendly*).
  * Navigasi dan kartu proporsional tanpa tumpang tindih di layar HP maupun desktop.

---

## 5. Fitur Utama & Kebutuhan Fungsional

### 5.1. Header & Dashboard Progress
* Menampilkan total progress hafalan secara keseluruhan (contoh: `45 / 613 Kanji Hafal`) beserta *progress bar* yang teranimasi.
* Tombol **Reset Progress** yang dilengkapi modal/dialog konfirmasi.
* Fitur **Pencarian Cepat (Search)** berdasarkan huruf kanji, *yomikata*, atau arti (*imi*).

### 5.2. Navigasi 21 Halaman
* Pemilih halaman (*page selector*) berbentuk grid atau *horizontal scrollable bar* untuk berpindah dari Page 1 hingga Page 21.
* Indikator visual/progress kecil pada setiap tombol halaman, serta perubahan warna apabila seluruh kanji di halaman tersebut telah selesai dihafal.

### 5.3. Tiga Mode Belajar per Halaman
1. **Mode Daftar (List/Grid)**
   * Menampilkan kartu-kartu kanji lengkap dengan nomor (`no`), huruf (`kanji`), cara baca (`yomikata`), dan arti (`imi`).
   * Tombol audio (`Web Speech API`) pada setiap kartu.
   * Tombol *toggle* status: **Sudah Hafal / Belum Hafal**.
   * Filter tampilan: *Semua*, *Belum Hafal*, *Sudah Hafal(nanti 1 jam lagi muncul lagi)*.
2. **Mode Flashcard**
   * Satu kartu besar di tengah layar dengan animasi *flip* 3D saat di-klik/tap.
   * **Sisi Depan:** Kanji berukuran besar + tombol audio.
   * **Sisi Belakang:** *Yomikata* + Arti (*imi*).
   * Kontrol navigasi: *Sebelumnya*, *Berikutnya*, *Acak (Shuffle)*, dan tombol cepat *Tandai Hafal*.
3. **Mode Kuis Pilihan Ganda**
   * Menghasilkan soal acak dari halaman yang sedang aktif.
   * Pilihan tipe kuis:
     * Tebak **Arti** dari Kanji.
     * Tebak **Yomikata** dari Kanji.
   * Menampilkan 4 opsi jawaban per soal.
   * Umpan balik (*feedback*) visual instan untuk jawaban benar/salah.
   * Ringkasan skor akhir setelah kuis selesai.

### 5.4. Persistensi Data (`localStorage`)
* Menyimpan array/daftar nomor (`no`) kanji yang sudah ditandai hafal ke dalam `localStorage`.
* Menangani pembacaan `localStorage` di dalam `useEffect` (atau pengecekan *mounted state*) untuk mencegah *hydration error* pada Next.js.

---

## 6. Kebutuhan Non-Fungsional
* **Performa:** Cepat karena seluruh data dimuat secara lokal tanpa panggilan API eksternal.
* **Stabilitas:** Bebas *hydration mismatch error* di sisi Next.js App Router.
* **Maintainability:** Kode terstruktur modular di dalam folder `components/` dengan pemisahan logika dan tampilan yang jelas.

---

## 7. Checklist Implementasi
- [ ] Instalasi dependency: `npm install lucide-react framer-motion`
- [ ] Menempatkan `kanji_613-v2.json` di folder `src/data/` (atau `data/`)
- [ ] Konfigurasi font `Noto Sans JP` di `layout.tsx`
- [ ] Pembuatan helper/hook `localStorage` yang aman dari *hydration error*
- [ ] Pembuatan komponen Header, Progress Bar, Search, dan Page Selector
- [ ] Pembuatan komponen Mode List/Grid + Filter + Audio
- [ ] Pembuatan komponen Mode Flashcard (3D Flip + Shuffle)
- [ ] Pembuatan komponen Mode Kuis Pilihan Ganda + Ringkasan Skor
- [ ] Pengujian tampilan responsif di perangkat mobile & desktop
- [ ] Deploy ke Vercel