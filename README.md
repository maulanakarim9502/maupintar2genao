# Dunia Belajar Kotak — MauPintar (SD/MI Kelas 2 Semester Genap)

Aplikasi web pembelajaran interaktif bertema dunia kotak (piksel orisinal) untuk **SD/MI Kelas 2 Semester Genap — Kurikulum Merdeka (Fase A)** dengan konteks lokal **Kecamatan Porong, Kabupaten Sidoarjo, Jawa Timur**.

## Ringkasan Konten
- **8 Mata Pelajaran Resmi Fase A:** PAI & Budi Pekerti, Pendidikan Pancasila, Bahasa Indonesia, Matematika, PJOK, Seni & Budaya, Bahasa Inggris *(opsional)*, dan Bahasa Jawa *(muatan lokal Jawa Timur)*.
  > *Catatan:* Sesuai Kurikulum Merdeka, mata pelajaran IPAS baru dimulai pada Kelas 3 (Fase B) sehingga tidak disertakan di Kelas 2.
- **13 Sub Bab Lengkap** berisi ringkasan materi ramah anak usia 7–8 tahun, kosakata, kotak hafalkan, **260 soal Pilihan Ganda** (20 per sub bab), dan **130 soal Uraian** (10 per sub bab, skor total 100, minimal 6 soal tulis kembali).
- **Diagram SVG Presisi Matematika:** pecahan `1/2` & `1/4`, jam analog (`07.00`, `09.00`, `07.30`), dan balok puluhan–satuan (`34`, `52`).
- **Pemandu Suara `MauPintar`:** Web Speech API `id-ID` untuk membacakan pengantar & ringkasan.
- **Mode Ujian Aman:** layar penuh, deteksi pindah tab/kehilangan fokus/ubah ukuran/tombol kembali, anti salin-tempel, timer tahan *refresh* (`localStorage` berprefiks `dbk_k2_*`), kunci jawaban disembunyikan selama ujian, PIN guru (bawaan `1234`), dan ekspor CSV.
- **Pusat Cetak A4 Hemat Tinta:** `Times New Roman` 11 pt, hitam-putih murni, margin A4 potret (`20mm 15mm 20mm 20mm`), mencakup **Paket Belajar Hafalan** dan lembar garis kosong *Tulis Ulang Materi*.

## Perintah Penting
```bash
npm install        # Memasang dependensi
npm run dev        # Menjalankan server pengembangan (port 3000)
npm run validate   # Memeriksa mutu seluruh 13 berkas JSON sub bab
npm run build      # Validasi data otomatis + build produksi Vite
npm run lint       # Pengecekan tipe TypeScript (tsc --noEmit)
```

Lihat detail status verifikasi halaman buku & audit ilustrasi pada `CATATAN_VERIFIKASI.md`.
