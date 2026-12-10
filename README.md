Nama    :Fitri Kurnia Wati
Nim     :G.231.22.0015
Matkul  :Keamanan Data dan Blockchain

1. Nama Proyek

CukaiGuard (Prototipe Sistem Anti-Pemalsuan Pita Cukai dan Validasi Silang Kemasan Rokok Berbasis Web3)

2. Ringkasan Singkat

CukaiGuard adalah aplikasi prototipe berbasis web yang memadukan validasi nomor seri/QR pita cukai dengan pencocokan fisik Kode Area KPPBC, Personalisasi Pabrik, dan Kode Emboss Bawah Bungkus yang diikat menggunakan hash kriptografi SHA-256 pada simulasi antarmuka jaringan Solana Devnet.

3. Masalah yang Diselesaikan (Problem Statement)

Peredaran rokok ilegal di Indonesia masih marak dalam empat modus pelanggaran utama (2P 2B: Polos tanpa pita cukai, Palsu menggunakan pita tiruan, Bekas mendaur ulang pita cukai bekas pakai, dan Berbeda menempelkan pita asli pada kemasan/golongan yang tidak sesuai). Verifikasi visual konvensional sulit dilakukan masyarakat awam dan rentan terhadap pemindahan pita cukai ke kemasan lain.

4. Target Pengguna dan Role

Aplikasi ini memiliki 3 peran (role) utama sesuai alur pengawasan cukai:

Publik / Pedagang: Memeriksa keaslian pita cukai melalui nomor seri/QR, mencocokkan kode emboss bawah bungkus, mendeteksi pita bekas (scan counter), dan melaporkan temuan rokok ilegal secara anonim.

Produsen Resmi (Pabrik Terotorisasi): Mendaftarkan batch pita cukai baru dengan mengikat nomor seri, kode area KPPBC, personalisasi pabrik, dan kode emboss kemasan menjadi hash SHA-256 serta menghasilkan QR Code siap cetak.

Admin Bea Cukai (Otoritas): Melakukan whitelist atau suspend wallet produsen resmi, mencabut (revoke) status pita cukai yang terbukti ilegal, serta memantau jejak audit (Audit Trail).

5. Fitur Utama (MVP)

Verifikasi Keaslian & Deteksi 2P 2B: Klasifikasi otomatis status pita (Valid, Waspada Pita Bekas, Revoked/Ilegal, dan Tidak Terdaftar/Polos).

Validasi Silang Emboss Kemasan: Pencocokan interaktif antara kode emboss fisik di bawah bungkus dengan hash yang tercatat.

Penerbitan Batch & Generator QR Deterministik: Pembuatan bukti kriptografi SHA-256 dan QR Code unik untuk setiap batch produksi.

Panel Otoritas & Audit Trail Kronologis: Manajemen izin pabrik, pencabutan pita cukai ilegal, dan pencatatan riwayat transaksi.

6. Teknologi yang Digunakan

Frontend: React, Vite, Tailwind CSS, Lucide Icons

Kriptografi & Simulasi: Web Crypto API (SHA-256) & Simulasi Adapter Solana (src/services/solanaAdapter.js)

Deployment & Kontrol Versi: GitHub & Vercel