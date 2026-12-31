<img src="static/icon-192.png" alt="" width="72">

# mycode

Strava, tapi untuk latihan coding. Tiap pagi kerjakan satu soal dengan timer, tulis solusinya, dan jaga streak.

![Beranda mycode: streak minggu ini, soal yang sedang dikerjakan, dan feed aktivitas](docs/beranda.png)

## Cara kerjanya

1. **Pilih soal.** Aplikasi merekomendasikan satu soal tiap hari. Kamu bebas memilih yang lain atau memasukkan soal sendiri.
2. **Rekam.** Ada dua timer yang durasinya bisa diatur: mencoba sendiri, lalu mempelajari solusi dan menulis ulang kodenya.
3. **Simpan.** Catat hasil dan ide kuncinya. Hari itu tetap masuk streak walau soalnya belum selesai.
4. **Ingat lagi.** Soal yang sudah selesai muncul kembali beberapa hari kemudian untuk diingat ulang.

| Soal dan editor solusi | Progres dan kalender streak |
| --- | --- |
| ![Halaman soal dengan timer dan editor kode](docs/soal.png) | ![Grafik 12 minggu, kalender streak, dan rekor pribadi](docs/progres.png) |

## Isi soal

Ada 221 soal bawaan untuk persiapan tes kerja AI Engineer.

| Jenis | Jumlah | Sumber |
| --- | --- | --- |
| Algoritma | 150 | Daftar NeetCode 150, dengan tautan ke soalnya |
| SQL | 23 | Dipilih dari LeetCode SQL 50, dengan tautan ke soalnya |
| Coding ML | 16 | Ditulis untuk aplikasi ini |
| RAG dan agent | 16 | Ditulis untuk aplikasi ini |
| Teori interview | 16 | Ditulis untuk aplikasi ini |

## Menjalankan

Butuh Node 24, pnpm 11, dan Docker.

```bash
git clone https://github.com/Fth87/mycode.git
cd mycode
pnpm install
pnpm db:start
cp .env.example .env
```

Isi `PUBLIC_SUPABASE_PUBLISHABLE_KEY` di `.env` dengan `PUBLISHABLE_KEY` dari keluaran `pnpm db:start`, lalu:

```bash
pnpm dev
```

Buka http://localhost:5180 dan buat akun. Data tersimpan di Docker dan tetap ada setelah `pnpm db:stop`, tetapi `supabase db reset` menghapus semuanya.

### Memakai Supabase online

1. Buat proyek di [Supabase](https://supabase.com/dashboard).
2. Jalankan isi `supabase/migrations` di SQL Editor proyek itu.
3. Di Authentication, URL Configuration, isi Site URL dengan alamat aplikasi dan tambahkan `<alamat aplikasi>/auth/confirm` ke Redirect URLs.
4. Isi `.env` dengan URL proyek dan publishable key. Docker tidak diperlukan lagi.

Tiap tabel memakai Row Level Security, jadi satu akun hanya bisa membaca dan mengubah datanya sendiri.

## Teknologi

SvelteKit 3 dan Svelte 5, Supabase (Postgres dan Auth), Tailwind CSS 4, shadcn-svelte, dan Tiptap.

| Lokasi | Isi |
| --- | --- |
| `src/lib/catalog` | Soal bawaan per jenis |
| `src/lib/plan.ts` | Urutan harian, streak, dan jadwal pengulangan |
| `src/lib/timer.ts` | Dua fase timer |
| `src/routes/(app)` | Beranda, Soal, Rekam, Catatan, Progres, dan Aktivitas |
| `supabase/migrations` | Tabel dan aturan akses |

```bash
pnpm test
pnpm check
```

Setelah mengubah tabel, jalankan `pnpm db:types`.

## Aset

- Ikon: [Phosphor Icons](https://phosphoricons.com), lisensi MIT
- Ilustrasi: [Open Doodles](https://www.opendoodles.com) oleh Pablo Stanley, CC0, warnanya disesuaikan
- Huruf: [Schibsted Grotesk](https://github.com/schibsted/schibsted-grotesk), lisensi OFL
- Logo mycode dibuat untuk proyek ini

mycode tidak berafiliasi dengan Strava, NeetCode, atau LeetCode.
