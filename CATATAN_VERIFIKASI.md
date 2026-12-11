# Catatan Verifikasi — Dunia Belajar Kotak (MauPintar)

**Jenjang:** SD/MI Kelas 2 Semester Genap — Kurikulum Merdeka (**Fase A**, usia 7–8 tahun)  
**Rujukan CP:** Keputusan Kepala BSKAP No. 032/H/KR/2024  
**Konteks Lokal:** Kecamatan Porong, Kabupaten Sidoarjo, Jawa Timur  
**Status Modul Lokal Porong:** *belum tersedia* (belum ada dokumen PDF/foto modul pendamping lokal yang diunggah pengguna).

---

## 1. Catatan Struktur Mata Pelajaran Kelas 2 (Fase A)

Sesuai struktur resmi Kurikulum Merdeka SD/MI Fase A (Kelas 1–2), **mata pelajaran IPAS belum diajarkan secara terpisah** (baru dimulai pada Kelas 3 Fase B). Oleh karena itu, seluruh materi dan soal pada aplikasi ini mencakup **8 mata pelajaran resmi** dengan total **13 sub bab**, **260 soal Pilihan Ganda**, dan **130 soal Uraian** (masing-masing 20 PG + 10 Uraian dengan total skor uraian 100 dan minimal 6 soal tulis kembali).

| No | Mata Pelajaran | Kode Sub Bab | Judul Sub Bab | PG | Uraian | Status Halaman PDF |
|---|---|---|---|---:|---:|---|
| 1 | PAI & Budi Pekerti | `pai-6-1` | Mengenal Surah Al-Falaq dan Al-Kautsar | 20 | 10 | `verifikasi: false` |
| 2 | PAI & Budi Pekerti | `pai-7-1` | Sepuluh Malaikat Allah dan Tugasnya | 20 | 10 | `verifikasi: false` |
| 3 | Pendidikan Pancasila | `pancasila-3-1` | Menghargai Keberagaman dan Hidup Rukun | 20 | 10 | `verifikasi: false` |
| 4 | Pendidikan Pancasila | `pancasila-4-1` | Peduli Kebersihan dan Kerja Sama di Sekitar | 20 | 10 | `verifikasi: false` |
| 5 | Bahasa Indonesia | `bindo-5-1` | Tanda Koma, Kata Ajaib, dan Lawan Kata | 20 | 10 | `verifikasi: false` |
| 6 | Bahasa Indonesia | `bindo-6-1` | Kebutuhan, Keinginan, Menabung, dan Pantun | 20 | 10 | `verifikasi: false` |
| 7 | Matematika | `matematika-5-1` | Setengah (1/2) dan Seperempat (1/4) | 20 | 10 | `verifikasi: false` |
| 8 | Matematika | `matematika-6-1` | Berat Benda dan Membaca Jam | 20 | 10 | `verifikasi: false` |
| 9 | Matematika | `matematika-7-1` | Puluhan, Satuan, dan Membandingkan Bilangan 1–100 | 20 | 10 | `verifikasi: false` |
| 10 | PJOK | `pjok-6-1` | Gerak Keseimbangan dan Hidup Bersih Sehat | 20 | 10 | `verifikasi: false` |
| 11 | Seni & Budaya | `seni-5-1` | Kolase Bahan Alam dan Bunyi Kuat-Lemah | 20 | 10 | `verifikasi: false` |
| 12 | Bahasa Inggris *(Opsional)* | `bing-6-1` | My Family (Anggota Keluarga) | 20 | 10 | `verifikasi: false` |
| 13 | Bahasa Jawa *(Mulok Jatim)* | `bjawa-5-1` | Njaga Karesikan, Basa Sopan, lan Tembang Dolanan | 20 | 10 | `verifikasi: false` |
| | **TOTAL** | **13 Sub Bab** | | **260** | **130** | |

> Seluruh nomor halaman buku masih ditandai `"verifikasi": false` karena berkas PDF buku resmi SIBI Kemendikbudristek belum diunggah langsung untuk pengecekan halaman eksak. Guru dapat memperbarui nomor halaman dan mengubah `"verifikasi": true` setelah mencocokkan dengan buku cetak sekolah.

---

## 2. Audit Ilustrasi Statis & Diagram Matematika

- **Matematika (3 sub bab):** tidak menggunakan gambar AI; memakai **diagram vektor SVG presisi** (`src/components/MathVisuals.tsx`) untuk pecahan `1/2` & `1/4`, tiga jam analog (`07.00`, `09.00`, `07.30`), dan balok nilai tempat puluhan–satuan (`34` dan `52`).
- **6 Ilustrasi Vektor Statis** (`/src/assets/images/*.jpg`):

| Berkas | Dipakai Pada | Status Cek | Catatan Audit |
|---|---|---|---|
| `ilustrasi_ipas_bentang_alam_1796563861649.jpg` | Pancasila Bab 4 (`pancasila-4-1`) | `ok` | Bersih, tanpa teks, ilustrasi lingkungan delta Sidoarjo (sungai, tambak, sawah, candi). |
| `ilustrasi_pancasila_gotong_royong_1796563862110.jpg` | Pancasila Bab 3, B. Indo Bab 5, B. Jawa Bab 5 | `ok` | Bersih, tanpa teks, siswa SD bekerja sama di taman sekolah. |
| `ilustrasi_bahasa_pasar_tradisional_1796563865202.jpg` | B. Indo Bab 6, B. Inggris Bab 6 | `ok` | Bersih, tanpa teks, ibu dan anak di kios pasar tradisional. |
| `ilustrasi_seni_cetak_dan_musik_1796563866568.jpg` | Seni Budaya Bab 5 (`seni-5-1`) | `ok` | Bersih, tanpa teks, cetak daun, palet warna, anyaman, angklung, gendang. |
| `ilustrasi_pai_ibadah_ramadan_1796563865644.jpg` | PAI Bab 6 & Bab 7 | `perlu-cek-guru` | Terdapat tulisan `"SADAKAH"` pada kotak amal; mohon guru meninjau sebelum dicetak. |
| `ilustrasi_pjok_senam_kebugaran_1796563867099.jpg` | PJOK Bab 6 (`pjok-6-1`) | `perlu-cek-guru` | Kaki tumpu anak laki-laki tampak tanpa sepatu sementara kaki terangkat bersepatu; mohon guru meninjau sebelum dicetak. |
