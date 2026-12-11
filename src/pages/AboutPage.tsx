import React, { useEffect } from 'react';
import { ShieldAlert, Image as ImageIcon, BookOpen, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { useApp } from '../context/AppContext';
import { kurikulum, suaraScripts } from '../data/loader';

const GENERATED_IMAGES_AUDIT = [
  {
    file: '/src/assets/images/ilustrasi_pai_doa_salat_1796984351013.jpg',
    topik: 'PAI & BP (Bab 6–10) — Zikir, Doa Setelah Salat & Akhlak Terpuji',
    status: 'ok' as const,
    catatan: 'Ilustrasi vektor bersih tanpa teks, latar putih hemat tinta cetak A4.',
  },
  {
    file: '/src/assets/images/ilustrasi_pancasila_gotong_royong_1796563862110.jpg',
    topik: 'Pendidikan Pancasila (Bab 3 & 4) — Kerukunan, Keragaman & Peduli Lingkungan',
    status: 'ok' as const,
    catatan: 'Bersih, tanpa teks, ragam siswa SD Indonesia bekerja sama membersihkan taman sekolah.',
  },
  {
    file: '/src/assets/images/ilustrasi_bindo_hemat_lingkungan_1796984352362.jpg',
    topik: 'Bahasa Indonesia (Bab 6 & 7) — Bijak Memakai Uang (Menabung) & Sayang Lingkungan',
    status: 'ok' as const,
    catatan: 'Menampilkan anak menabung di celengan, botol minum guna ulang, keran air, dan pilah sampah.',
  },
  {
    file: '/src/assets/images/ilustrasi_bahasa_pasar_tradisional_1796563865202.jpg',
    topik: 'Bahasa Indonesia (Bab 5 & 8) — Interaksi Sopan & Kearifan Lokal Sidoarjo',
    status: 'ok' as const,
    catatan: 'Bersih, tanpa teks, menampilkan kerupuk udang, bandeng, dan interaksi ramah.',
  },
  {
    file: '/src/assets/images/ilustrasi_pjok_irama_air_1796984352611.jpg',
    topik: 'PJOK (Unit 5–8) — Gerak Berirama, Pengenalan Air Aman & Kebugaran',
    status: 'ok' as const,
    catatan: 'Siswa berseragam olahraga melakukan ayunan lengan berirama di samping kolam dangkal yang aman.',
  },
  {
    file: '/src/assets/images/ilustrasi_seni_kolase_musik_1796984353012.jpg',
    topik: 'Seni Budaya (Unit 4–7 & Musik) — Kolase Daun Kertas & Alat Musik Ritmis',
    status: 'ok' as const,
    catatan: 'Anak menggunting-menempel kolase serta memainkan marakas dan tamborin dengan aman.',
  },
  {
    file: '/src/assets/images/ilustrasi_bing_keluarga_hewan_1796984352390.jpg',
    topik: 'Bahasa Inggris (Unit 6–10) — My Family & Animals (Tall Giraffe, Big Elephant)',
    status: 'ok' as const,
    catatan: 'Keluarga inti Indonesia melihat jerapah tinggi dan gajah besar, cocok untuk Unit 6–9.',
  },
  {
    file: '/src/assets/images/ilustrasi_bjawa_karang_kitri_1796984352785.jpg',
    topik: 'Bahasa Jawa (Wulangan 5–7) — Urip Resik, Unggah-ungguh & Karang Kitri',
    status: 'ok' as const,
    catatan: 'Pekarangan Jawa asri berisi pohon pisang, mangga, tanaman obat, dan anak menyapu bersih.',
  },
];

export function AboutPage() {
  const { speak, welcomeUnlocked } = useApp();

  useEffect(() => {
    if (welcomeUnlocked) {
      speak(suaraScripts.layar.tentang);
    }
  }, [welcomeUnlocked, speak]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold text-stone-600 dark:text-slate-300">
          Transparansi Sumber, Gambar AI &amp; Batasan Teknis Ujian
        </p>
        <h1 className="font-pixel text-xl sm:text-2xl font-bold text-stone-900 dark:text-white mt-1">
          Tentang &amp; Sumber Rujukan
        </h1>
      </div>

      {/* Identity & Verification Note */}
      <section className="board-panel p-5 sm:p-6 bg-white dark:bg-slate-900 space-y-3 text-sm">
        <div className="flex items-center gap-3">
          <img
            src={APP_CONFIG.LOGO_PATH}
            alt={APP_CONFIG.NAMA_BIMBEL}
            className="w-14 h-14 object-contain shrink-0"
          />
          <div>
            <h2 className="font-bold text-lg text-stone-900 dark:text-white">
              {APP_CONFIG.NAMA_APLIKASI} — {APP_CONFIG.NAMA_BIMBEL}
            </h2>
            <p className="text-xs text-stone-500 dark:text-slate-400">
              {APP_CONFIG.JENJANG} · {APP_CONFIG.KURIKULUM} · {APP_CONFIG.SK_CP}
            </p>
          </div>
        </div>

        <div className="p-4 rounded border border-amber-400 bg-amber-50 dark:bg-amber-950/30 text-xs sm:text-sm space-y-1.5">
          <p className="font-bold text-amber-900 dark:text-amber-300">Catatan Penyusunan &amp; Verifikasi Kurikulum:</p>
          <ul className="list-disc pl-5 space-y-1 text-stone-800 dark:text-slate-200">
            <li>
              <strong>Rujukan Resmi Nasional &amp; Lokal Sidoarjo:</strong> Seluruh bab, sub-bab, dan
              materi disusun mengikuti buku teks utama Kemendikbudristek (SIBI), Tantri Basa Jawa
              Timur, CP/ATP Fase A (BSKAP 032/H/KR/2024) wilayah Kabupaten Sidoarjo, serta gaya
              penyajian modul pendamping siswa <strong>Sigap Belajar (SIBER)</strong> agar mudah
              dipahami anak kelas 2 SD.
            </li>
            <li>
              <strong>Perlindungan Hak Cipta Cetak:</strong> Setiap lembar cetak A4 dan berkas PDF
              dilengkapi kop serta watermark logo resmi <strong>MauPintar Bimbingan Belajar</strong>{' '}
              untuk mencegah plagiasi, dan kunci jawaban hanya dapat dibuka dengan sandi guru.
            </li>
            <li>
              <strong>Keamanan Anak &amp; Merek:</strong> bebas iklan, tanpa pengumpulan data ke
              server, tanpa chatbot AI di dalam aplikasi, serta menggunakan nama dan aset pixel
              orisinal.
            </li>
          </ul>
        </div>
      </section>

      {/* Curriculum & Books */}
      <section className="board-panel p-5 sm:p-6 bg-white dark:bg-slate-900 space-y-3">
        <h2 className="font-bold text-base inline-flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-emerald-600" />
          <span>Daftar Rujukan Buku per Mata Pelajaran</span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse border border-stone-300 dark:border-slate-700">
            <thead>
              <tr className="bg-stone-100 dark:bg-slate-800 text-left">
                <th className="border border-stone-300 dark:border-slate-700 p-2.5">Mapel</th>
                <th className="border border-stone-300 dark:border-slate-700 p-2.5">Buku Rujukan</th>
                <th className="border border-stone-300 dark:border-slate-700 p-2.5">Status</th>
              </tr>
            </thead>
            <tbody>
              {kurikulum.mapel.map((m) => (
                <tr key={m.id}>
                  <td className="border border-stone-300 dark:border-slate-700 p-2.5 font-bold">{m.nama}</td>
                  <td className="border border-stone-300 dark:border-slate-700 p-2.5">{m.bukuUtama}</td>
                  <td className="border border-stone-300 dark:border-slate-700 p-2.5 text-amber-700 dark:text-amber-400">
                    Perlu cek hal. PDF
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Tentang Gambar AI (BAGIAN 6.4) */}
      <section className="board-panel p-5 sm:p-6 bg-white dark:bg-slate-900 space-y-3">
        <h2 className="font-bold text-base inline-flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-sky-600" />
          <span>Tentang Gambar Materi (Gemini Nano Banana)</span>
        </h2>
        <p className="text-sm text-stone-600 dark:text-slate-300">
          Seluruh ilustrasi pendukung materi dibuat pada waktu pembuatan konten (build time)
          menggunakan model <strong>{APP_CONFIG.MODEL_GAMBAR}</strong> dan disimpan sebagai berkas
          statis. Siswa tidak pernah memanggil AI saat memakai aplikasi. Khusus topik{' '}
          <strong>Matematika</strong> (konversi satuan, sudut 90°, diagram batang), aplikasi memakai
          diagram vektor SVG presisi agar akurasi angka terjamin 100%.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {GENERATED_IMAGES_AUDIT.map((img) => (
            <div
              key={img.file}
              className="p-3 rounded border border-stone-300 dark:border-slate-700 flex items-start gap-3 bg-stone-50 dark:bg-slate-800/60"
            >
              <img
                src={img.file}
                alt={img.topik}
                className="w-20 h-16 object-contain bg-white border border-stone-300 rounded shrink-0"
              />
              <div className="text-xs space-y-1">
                <p className="font-bold text-stone-900 dark:text-white leading-snug">{img.topik}</p>
                <p
                  className={`inline-flex items-center gap-1 font-bold ${
                    img.status === 'ok'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {img.status === 'ok' ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Status: OK
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5" /> Perlu Cek Guru
                    </>
                  )}
                </p>
                <p className="text-stone-600 dark:text-slate-300 leading-snug">{img.catatan}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tentang Mode Ujian Aman (BAGIAN 15.2 — Honest Limits & Teacher Guide) */}
      <section className="board-panel p-5 sm:p-6 bg-white dark:bg-slate-900 space-y-3 text-sm">
        <h2 className="font-bold text-base inline-flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-red-600" />
          <span>Tentang Mode Ujian Aman &amp; Bantuan Guru</span>
        </h2>
        <p className="text-stone-700 dark:text-slate-200">
          Mode Ujian Aman menerapkan pengamanan berlapis di dalam browser (fullscreen wajib, deteksi
          pindah tab/split-screen, jebakan tombol Back, sesi tahan refresh, blokir salin/pintasan,
          watermark nama siswa, serta pemisahan kunci jawaban hingga selesai).
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 text-xs sm:text-sm">
          <div className="p-4 rounded border border-stone-300 dark:border-slate-700 space-y-1.5">
            <p className="font-bold text-stone-900 dark:text-white">Batasan Teknis Web (Jujur):</p>
            <ul className="list-disc pl-5 space-y-1 text-stone-600 dark:text-slate-300">
              <li>Browser tidak dapat memblokir tombol Home, notifikasi sistem, kamera, atau HP kedua.</li>
              <li>Karena aplikasi berjalan statis tanpa server, pengguna mahir teknis tetap berpotensi membuka berkas JSON melalui DevTools.</li>
              <li>Aplikasi TIDAK memasang keylogger, kamera, mikrofon, atau pelacak tersembunyi.</li>
            </ul>
          </div>

          <div className="p-4 rounded border border-stone-300 dark:border-slate-700 space-y-1.5">
            <p className="font-bold text-stone-900 dark:text-white">Rekomendasi Penguncian Perangkat Sekolah:</p>
            <ul className="list-disc pl-5 space-y-1 text-stone-600 dark:text-slate-300">
              <li><strong>HP/Tablet Android:</strong> aktifkan <em>Screen Pinning / Sematkan Layar</em>.</li>
              <li><strong>iPad / iPhone:</strong> aktifkan <em>Guided Access / Akses Terpandu</em>.</li>
              <li><strong>Chromebook / Laptop:</strong> gunakan <em>Chrome Kiosk Mode</em> atau <em>Safe Exam Browser (SEB)</em>.</li>
              <li><strong>Opsi Server (Opsional):</strong> untuk menyimpan kunci &amp; menilai di server, pasang backend ringan (mis. Cloud Run + Firestore) sesuai panduan di <code>README.md</code>.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
