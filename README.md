<img src="static/icon-192.png" alt="" width="72">

# normieshack

Strava, tapi untuk latihan coding. Tiap pagi kerjakan satu soal dengan timer, tulis solusinya, dan jaga streak.

![Beranda normieshack: streak minggu ini, soal yang sedang dikerjakan, dan feed aktivitas](docs/beranda.png)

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

Butuh Node 24, pnpm 11, proyek [Supabase](https://supabase.com/dashboard), dan proyek [Google Cloud](https://console.cloud.google.com). Login hanya lewat Google.

1. Jalankan isi `supabase/migrations` di SQL Editor Supabase.
2. Di [Google Auth Platform](https://console.cloud.google.com/auth/clients), buat OAuth client jenis Web application. Isi Authorized redirect URIs dengan `https://<ref-proyek>.supabase.co/auth/v1/callback`.
3. Di Supabase, buka Authentication, Sign In / Providers, lalu aktifkan Google dengan Client ID dan Client Secret tadi. Matikan provider Email.
4. Di Authentication, URL Configuration, isi Site URL dengan `http://localhost:5180` dan tambahkan `http://localhost:5180/auth/confirm` ke Redirect URLs.
5. Pasang dan jalankan aplikasinya:

```bash
git clone https://github.com/Fth87/normieshack.git
cd normieshack
pnpm install
cp .env.example .env
```

Isi `.env` dengan URL proyek dan publishable key, lalu:

```bash
pnpm dev
```

Buka http://localhost:5180. Client Secret hanya disimpan di Supabase, jangan ditaruh di `.env` atau di kode.

### Supabase lokal

Untuk database di komputer sendiri lewat Docker, tambahkan `http://127.0.0.1:55321/auth/v1/callback` ke Authorized redirect URIs. Lalu buat `supabase/.env`, yang tidak ikut ke git:

```
SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=
SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET=
```

Jalankan `pnpm db:start` dan salin `API_URL` serta `PUBLISHABLE_KEY` ke `.env`. `supabase db reset` menghapus semua data.

Tiap tabel memakai Row Level Security, jadi satu akun hanya bisa membaca dan mengubah datanya sendiri.

## Teknologi

SvelteKit 3 dan Svelte 5, Supabase (Postgres dan login Google), Tailwind CSS 4, shadcn-svelte, dan Tiptap.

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
- Logo Google pada tombol masuk: dari [panduan merek Google](https://developers.google.com/identity/branding-guidelines)
- Logo normieshack dibuat untuk proyek ini

normieshack tidak berafiliasi dengan Strava, NeetCode, LeetCode, atau Google.
