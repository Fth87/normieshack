import type { Seed } from './index';

// Semua dari LeetCode SQL 50. [slug, judul, tingkat, topik, nomor, petunjuk]
const rows: [string, string, Seed['level'], string, number, string][] = [
	['recyclable-and-low-fat-products', 'Recyclable and Low Fat Products', 'E', 'Filter', 1757, 'Dua syarat harus benar bersamaan.'],
	['find-customer-referee', 'Find Customer Referee', 'E', 'NULL', 584, 'Apa hasil NULL <> 2? Baris yang referee-nya kosong mudah hilang.'],
	['article-views-i', 'Article Views I', 'E', 'Filter', 1148, 'Penulis dan pembaca orang yang sama, dan hasilnya tidak boleh berulang.'],
	['replace-employee-id-with-the-unique-identifier', 'Replace Employee ID With The Unique Identifier', 'E', 'Join', 1378, 'Karyawan tanpa pasangan tetap harus muncul.'],
	['customer-who-visited-but-did-not-make-any-transactions', 'Customer Who Visited but Did Not Make Any Transactions', 'E', 'Join', 1581, 'Gabungkan dulu, lalu simpan yang tidak punya pasangan.'],
	['rising-temperature', 'Rising Temperature', 'E', 'Join', 197, 'Pasangkan tabel dengan dirinya sendiri lewat tanggal, bukan lewat id.'],
	['average-selling-price', 'Average Selling Price', 'E', 'Agregasi', 1251, 'Rata-rata ini berbobot jumlah unit. Bagaimana dengan produk yang belum terjual?'],
	['project-employees-i', 'Project Employees I', 'E', 'Agregasi', 1075, 'Gabungkan, kelompokkan per proyek, baru bulatkan.'],
	['queries-quality-and-percentage', 'Queries Quality and Percentage', 'E', 'Agregasi', 1211, 'Persentase bisa dihitung sebagai rata-rata dari nilai 0 dan 1.'],
	['students-and-examinations', 'Students and Examinations', 'E', 'Join', 1280, 'Buat semua pasangan siswa dan pelajaran lebih dulu.'],
	['second-highest-salary', 'Second Highest Salary', 'M', 'Subquery', 176, 'Gaji yang sama dihitung sekali, dan hasil kosong harus menjadi NULL.'],
	['managers-with-at-least-5-direct-reports', 'Managers with at Least 5 Direct Reports', 'M', 'Agregasi', 570, 'Hitung bawahan per manajer, saring kelompoknya, lalu ambil namanya.'],
	['confirmation-rate', 'Confirmation Rate', 'M', 'Agregasi', 1934, 'Pengguna tanpa permintaan tetap muncul dengan nilai 0.'],
	['monthly-transactions-i', 'Monthly Transactions I', 'M', 'Agregasi', 1193, 'Satu GROUP BY, beberapa hitungan bersyarat di dalamnya.'],
	['immediate-food-delivery-ii', 'Immediate Food Delivery II', 'M', 'Subquery', 1174, 'Cari pesanan pertama tiap pelanggan sebelum menghitung persentase.'],
	['game-play-analysis-iv', 'Game Play Analysis IV', 'M', 'Subquery', 550, 'Mulai dari tanggal login pertama tiap pemain, lalu cek sehari setelahnya.'],
	['product-price-at-a-given-date', 'Product Price at a Given Date', 'M', 'Window', 1164, 'Ambil perubahan terakhir sebelum tanggal itu. Yang belum pernah berubah punya harga awal.'],
	['last-person-to-fit-in-the-bus', 'Last Person to Fit in the Bus', 'M', 'Window', 1204, 'Jumlahkan berat secara berjalan menurut giliran.'],
	['consecutive-numbers', 'Consecutive Numbers', 'M', 'Window', 180, 'Bandingkan tiap baris dengan dua baris di dekatnya.'],
	['restaurant-growth', 'Restaurant Growth', 'M', 'Window', 1321, 'Jumlahkan per hari dulu, baru buat jendela 7 hari.'],
	['movie-rating', 'Movie Rating', 'M', 'Agregasi', 1341, 'Ini dua pertanyaan terpisah yang hasilnya ditumpuk.'],
	['friend-requests-ii-who-has-the-most-friends', 'Friend Requests II: Who Has the Most Friends', 'M', 'Agregasi', 602, 'Pertemanan berlaku dua arah. Tumpuk kedua kolom menjadi satu.'],
	['department-top-three-salaries', 'Department Top Three Salaries', 'H', 'Window', 185, 'Tiga gaji berbeda tertinggi, bukan tiga orang. Fungsi peringkat mana yang tepat?']
];

export const sql: Seed[] = rows.map(([id, title, level, topic, number, hint]) => ({
	id,
	title,
	level,
	topic,
	number,
	hint,
	url: `https://leetcode.com/problems/${id}/`
}));
