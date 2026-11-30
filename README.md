OMPRENG MBG INDONESIA

ISI FOLDER
- index.html : halaman aplikasi (login dan seluruh menu)
- style.css  : desain dan tampilan responsif
- app.js     : proses login, peminjaman, pengembalian, stok, jadwal, dan riwayat

AKUN DEMO
Petugas:
  Username: admin
  Password: admin123

Pengguna:
  Username: siswa
  Password: siswa123

PROSES PENGGUNAAN
PETUGAS
1. Login menggunakan akun admin.
2. Dashboard menampilkan total ompreng, jumlah dipinjam, stok tersedia, dan total transaksi.
3. Buka menu Peminjaman, isi nama, kelas, jurusan, jumlah, dan tanggal.
4. Klik Simpan Peminjaman. Sistem memeriksa stok sebelum menyimpan.
5. Buka menu Pengembalian, lalu klik Proses kembali pada transaksi yang sesuai.
6. Stok otomatis bertambah setelah pengembalian dicatat.
7. Buka Riwayat Transaksi untuk mencari, memfilter, atau mencetak laporan.

PENGGUNA
1. Login menggunakan akun siswa.
2. Lihat ringkasan dashboard dan jadwal pengambilan.
3. Buka Jadwal Pengambilan, cari jurusan atau filter kelas.
4. Menu pencatatan peminjaman, pengembalian, dan riwayat petugas tidak tersedia untuk akun pengguna.

CATATAN PENTING
- Aplikasi ini adalah versi demo frontend. Data disimpan di localStorage browser yang sedang digunakan.
- Data tidak otomatis tersinkron ke komputer/browser lain dan belum memakai database/server.
- Akun demo ditulis di JavaScript, jadi login ini untuk simulasi tugas, bukan keamanan aplikasi produksi.
- Jumlah awal inventaris adalah 300 ompreng sebagai data contoh dan dapat diubah pada bagian initial di app.js.
- Jadwal kelas dan statusnya mengikuti contoh dari file yang kamu kirim; sesuaikan dengan jadwal sekolah sebenarnya.

LOGO MILIK PENGGUNA
- Siapkan file logo milik Anda dalam format PNG atau JPG.
- Letakkan file tersebut di folder assets.
- Ubah nama file menjadi: logo-anda.png
- Logo akan tampil pada halaman login, sidebar, dan halaman Tentang Aplikasi.
- Jika file logo belum dipasang, aplikasi menampilkan kotak placeholder "LOGO".
