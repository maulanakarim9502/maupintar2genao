import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Printer, Download, CheckSquare, Square, Lock } from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { useApp } from '../context/AppContext';
import { getAllSubBabIds, kurikulum, loadSubBab, suaraScripts } from '../data/loader';
import { MathVisualBlock } from '../components/MathVisuals';
import { exportPrintDocumentToPdf } from '../utils/pdfExporter';
import type { SubBabData } from '../types/curriculum';

type PrintKind = 'paket' | 'materi' | 'pg' | 'uraian' | 'laporan';

export function PrintCenterPage() {
  const [searchParams] = useSearchParams();
  const { examLogs, stopVoice, speak, guruPin, clickSfx, welcomeUnlocked } = useApp();

  const initialJenis = (searchParams.get('jenis') as PrintKind) || 'paket';
  const initialSub = searchParams.get('sub');
  const initialMapel = searchParams.get('mapel');
  const allSubBabIds = getAllSubBabIds();

  const [jenis, setJenis] = useState<PrintKind>(initialJenis);
  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    if (initialSub) return [initialSub];
    if (initialMapel) {
      const m = kurikulum.mapel.find((x) => x.id === initialMapel);
      return m ? m.bab.flatMap((b) => b.subBab.map((s) => s.id)) : ['pai-6-1'];
    }
    return ['pai-6-1'];
  });

  const [includeKunci, setIncludeKunci] = useState(false);
  const [includeTulisUlang, setIncludeTulisUlang] = useState(true);
  const [includeSampul, setIncludeSampul] = useState(true);
  const [loadedDocs, setLoadedDocs] = useState<SubBabData[]>([]);
  const [loading, setLoading] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);

  // Confidential Teacher Password for Answer Keys
  const [guruAuthenticated, setGuruAuthenticated] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  useEffect(() => {
    if (welcomeUnlocked) {
      speak(suaraScripts.layar.cetak);
    }
  }, [welcomeUnlocked, speak]);

  useEffect(() => {
    if (jenis === 'laporan') {
      setLoadedDocs([]);
      return;
    }
    setLoading(true);
    Promise.all(selectedIds.map((id) => loadSubBab(id)))
      .then((res) => setLoadedDocs(res.filter((x): x is SubBabData => x !== null)))
      .finally(() => setLoading(false));
  }, [selectedIds, jenis]);

  const toggleSub = (id: string) => {
    clickSfx();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectMapelAll = (mapelId: string) => {
    clickSfx();
    const m = kurikulum.mapel.find((x) => x.id === mapelId);
    if (!m) return;
    const ids = m.bab.flatMap((b) => b.subBab.map((s) => s.id));
    setSelectedIds(ids);
  };

  const handlePrint = () => {
    stopVoice();
    clickSfx();
    setTimeout(() => {
      window.print();
    }, 150);
  };

  const handleDownloadPdf = async () => {
    stopVoice();
    clickSfx();
    setDownloadingPdf(true);
    setDownloadStatus(null);
    try {
      const fileName = await exportPrintDocumentToPdf({
        jenis,
        docs: loadedDocs,
        examLogs,
        includeKunci,
        includeSampul,
        includeTulisUlang,
      });
      setDownloadStatus(`Berhasil mengunduh: ${fileName}`);
    } catch {
      setDownloadStatus('Gagal membuat PDF otomatis. Silakan gunakan tombol Cetak Browser.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleKunciCheckboxChange = (checked: boolean) => {
    clickSfx();
    if (checked && !guruAuthenticated) {
      setShowPinModal(true);
      setPinInput('');
      setPinError(false);
    } else if (!checked) {
      setIncludeKunci(false);
    } else {
      setIncludeKunci(true);
    }
  };

  const verifyTeacherPin = (e: React.FormEvent) => {
    e.preventDefault();
    clickSfx();
    const entered = pinInput.trim();
    if (entered === APP_CONFIG.DEFAULT_GURU_PIN || entered === guruPin) {
      setGuruAuthenticated(true);
      setIncludeKunci(true);
      setShowPinModal(false);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Screen-only Controls Panel */}
      <section className="no-print board-panel p-5 sm:p-6 bg-white dark:bg-slate-900 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
              Format A4 Potret · Times New Roman 11 pt · Berlogo &amp; Watermark Anti-Plagiasi MauPintar
            </p>
            <h1 className="font-pixel text-lg sm:text-2xl font-bold text-stone-900 dark:text-white mt-0.5">
              Pusat Cetak &amp; Paket Belajar Hafalan
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadingPdf || (jenis !== 'laporan' && loadedDocs.length === 0)}
              className="btn-block btn-emerald px-4 py-3 text-sm whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>{downloadingPdf ? 'Membuat PDF...' : 'Unduh PDF Otomatis (.pdf)'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              disabled={jenis !== 'laporan' && loadedDocs.length === 0}
              className="btn-block btn-stone px-4 py-3 text-sm whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Browser</span>
            </button>
          </div>
        </div>
        {downloadStatus && (
          <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 rounded border border-emerald-300 dark:border-emerald-800">
            {downloadStatus}
          </p>
        )}

        {/* Document Type Selector */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-stone-600 dark:text-slate-300">1. Pilih Jenis Dokumen:</p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'paket', label: 'Paket Belajar Hafalan (Materi + Uraian)' },
                { id: 'materi', label: 'Materi Lengkap' },
                { id: 'pg', label: 'Soal Pilihan Ganda (20)' },
                { id: 'uraian', label: 'Soal Uraian (10)' },
                { id: 'laporan', label: `Laporan Ujian Guru (${examLogs.length})` },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  clickSfx();
                  setJenis(item.id);
                }}
                className={`px-3.5 py-2 text-xs font-bold rounded border-2 cursor-pointer transition-colors ${
                  jenis === item.id
                    ? 'border-stone-900 bg-amber-300 text-stone-950'
                    : 'border-stone-300 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-700 dark:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Options */}
        {jenis !== 'laporan' && (
          <>
            <div className="flex flex-wrap gap-5 text-sm pt-1">
              {(jenis === 'paket' || jenis === 'pg' || jenis === 'uraian') && (
                <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
                  <input
                    type="checkbox"
                    checked={includeKunci}
                    onChange={(e) => handleKunciCheckboxChange(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span>
                    Sertakan Kunci Jawaban (halaman terpisah untuk Guru {guruAuthenticated && '✓ Terverifikasi'})
                  </span>
                </label>
              )}
              {jenis === 'paket' && (
                <>
                  <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
                    <input
                      type="checkbox"
                      checked={includeSampul}
                      onChange={(e) => setIncludeSampul(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <span>Sertakan Sampul Bab</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
                    <input
                      type="checkbox"
                      checked={includeTulisUlang}
                      onChange={(e) => setIncludeTulisUlang(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <span>Lembar &ldquo;Tulis Ulang Materi&rdquo; bergaris</span>
                  </label>
                </>
              )}
            </div>

            {/* Sub Bab Multi-Selector */}
            <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-stone-600 dark:text-slate-300">
                  2. Pilih Mapel / Sub Bab ({selectedIds.length} dipilih):
                </p>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedIds(allSubBabIds)}
                    className="underline font-bold text-emerald-700 dark:text-emerald-400 cursor-pointer"
                  >
                    Pilih Semua ({allSubBabIds.length})
                  </button>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={() => setSelectedIds([])}
                    className="underline font-bold text-stone-600 dark:text-slate-300 cursor-pointer"
                  >
                    Kosongkan
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto pr-1">
                {kurikulum.mapel.map((m) => (
                  <div
                    key={m.id}
                    className="p-2.5 rounded border border-stone-300 dark:border-slate-700 bg-stone-50 dark:bg-slate-800/70 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-extrabold text-stone-900 dark:text-white truncate">
                        {m.namaSingkat}
                      </span>
                      <button
                        type="button"
                        onClick={() => selectMapelAll(m.id)}
                        className="text-[11px] text-sky-700 dark:text-sky-400 underline shrink-0 cursor-pointer"
                      >
                        1 mapel
                      </button>
                    </div>
                    {m.bab.map((b) =>
                      b.subBab.map((s) => {
                        const checked = selectedIds.includes(s.id);
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => toggleSub(s.id)}
                            className="w-full text-left flex items-start gap-1.5 text-xs text-stone-700 dark:text-slate-200 hover:text-stone-950 cursor-pointer"
                          >
                            {checked ? (
                              <CheckSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            ) : (
                              <Square className="w-3.5 h-3.5 text-stone-400 shrink-0 mt-0.5" />
                            )}
                            <span className="leading-tight">
                              Bab {b.no}: {s.judul}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <p className="text-[11px] text-stone-500 dark:text-slate-400">
          Tips PDF: Di dialog cetak browser, pilih tujuan <strong>Save as PDF / Simpan sebagai PDF</strong>,
          ukuran kertas <strong>A4</strong>, dan margin <strong>Default</strong> agar sesuai standar 20/15/20/20 mm.
        </p>
      </section>

      {/* Fixed Repeating Print-Only Anti-Plagiarism Watermark */}
      <div className="hidden print-fixed-watermark" aria-hidden="true">
        <img
          src={APP_CONFIG.LOGO_PATH}
          alt=""
          style={{ width: '240pt', height: '240pt', objectFit: 'contain' }}
        />
        <p style={{ fontFamily: '"Times New Roman", Times, serif', fontSize: '14pt', fontWeight: 700, marginTop: '8pt' }}>
          MAUPINTAR BIMBINGAN BELAJAR · DILARANG MEMPLAGIASI
        </p>
      </div>

      {/* =====================================================================
          ACTUAL A4 PRINTABLE DOCUMENT (Times New Roman 11 pt, Pure White/Black)
         ===================================================================== */}
      <div className="print-sheet-preview print-document max-w-[210mm] mx-auto bg-white text-black border border-stone-400 shadow-sm p-6 sm:p-10 relative overflow-hidden">
        {/* Top Anti-Plagiarism Brand Kop Strip */}
        <div className="flex items-center justify-between border-b border-black pb-1.5 mb-4">
          <div className="flex items-center gap-2">
            <img src={APP_CONFIG.LOGO_PATH} alt="Logo MauPintar" style={{ width: '26pt', height: '26pt', objectFit: 'contain' }} />
            <div>
              <p style={{ marginBottom: 0, fontWeight: 700, fontSize: '9.5pt' }}>{APP_CONFIG.NAMA_BIMBEL}</p>
              <p style={{ marginBottom: 0, fontSize: '8.5pt' }}>{APP_CONFIG.SLOGAN_BIMBEL} · {APP_CONFIG.WILAYAH}</p>
            </div>
          </div>
          <span style={{ fontSize: '8.5pt', fontStyle: 'italic' }}>Dokumen Resmi MauPintar · Dilarang Plagiasi</span>
        </div>
        {jenis === 'laporan' ? (
          <div>
            <div className="flex items-center justify-between border-b-2 border-black pb-2 mb-4">
              <div>
                <h1>LAPORAN HASIL UJIAN PILIHAN GANDA (MODE UJIAN AMAN)</h1>
                <p style={{ marginBottom: 0 }}>
                  {APP_CONFIG.NAMA_APLIKASI} — {APP_CONFIG.NAMA_BIMBEL} ({APP_CONFIG.WILAYAH})
                </p>
              </div>
              <img src={APP_CONFIG.LOGO_PATH} alt="Logo" style={{ width: '44pt', height: '44pt', objectFit: 'contain' }} />
            </div>
            {examLogs.length === 0 ? (
              <p>Belum ada riwayat ujian yang tersimpan pada perangkat ini.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>No</th>
                    <th>Tanggal</th>
                    <th>Nama / Kelas</th>
                    <th>Mapel / Sub Bab</th>
                    <th>Benar</th>
                    <th>Skor</th>
                    <th>Pelanggaran</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {examLogs.map((l, i) => (
                    <tr key={l.sessionId}>
                      <td>{i + 1}</td>
                      <td>{l.tanggal}</td>
                      <td>{l.namaSiswa} ({l.kelasSiswa})</td>
                      <td>{l.mapelNama} Bab {l.babNo}: {l.subBabJudul}</td>
                      <td>{l.benar}/{l.total}</td>
                      <td><strong>{l.skor}</strong></td>
                      <td>{l.jumlahPelanggaran}</td>
                      <td>{l.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ) : loading ? (
          <p>Menyiapkan pratinjau dokumen A4...</p>
        ) : loadedDocs.length === 0 ? (
          <p>Pilih minimal satu sub bab di panel atas untuk melihat pratinjau cetak A4.</p>
        ) : (
          <>
            {loadedDocs.map((doc, docIndex) => (
              <div key={doc.id} className={docIndex > 0 ? 'print-page-break' : ''}>
                {/* SAMPUL BAB (khusus Paket Belajar Hafalan) */}
                {jenis === 'paket' && includeSampul && (
                  <div
                    className="print-avoid-break"
                    style={{
                      border: '1.5pt solid #000',
                      padding: '28pt 20pt',
                      textAlign: 'center',
                      marginBottom: '16pt',
                    }}
                  >
                    <img
                      src={APP_CONFIG.LOGO_PATH}
                      alt="Logo MauPintar"
                      style={{ width: '64pt', height: '64pt', objectFit: 'contain', margin: '0 auto 8pt' }}
                    />
                    <p style={{ textAlign: 'center', fontWeight: 700, marginBottom: '2pt' }}>
                      {APP_CONFIG.NAMA_BIMBEL.toUpperCase()}
                    </p>
                    <p style={{ textAlign: 'center', fontSize: '10pt', marginBottom: '14pt' }}>
                      {APP_CONFIG.NAMA_APLIKASI} · {APP_CONFIG.JENJANG} · {APP_CONFIG.KURIKULUM}
                    </p>
                    <h1 style={{ fontSize: '13pt', marginBottom: '4pt' }}>
                      PAKET BELAJAR HAFALAN (MATERI + SOAL URAIAN)
                    </h1>
                    <h2 style={{ fontSize: '12pt', marginTop: '6pt' }}>
                      {doc.mapel} — Bab {doc.babNo}: {doc.babJudul}
                    </h2>
                    <p style={{ textAlign: 'center', fontWeight: 700 }}>
                      Sub Bab {doc.babNo}.{doc.subBabNo}: {doc.subBabJudul}
                    </p>
                    <table style={{ maxWidth: '340pt', margin: '18pt auto 0' }}>
                      <tbody>
                        <tr>
                          <td style={{ width: '35%' }}>Nama Siswa</td>
                          <td>............................................................</td>
                        </tr>
                        <tr>
                          <td>Kelas / Sekolah</td>
                          <td>............................................................</td>
                        </tr>
                        <tr>
                          <td>Tanggal Belajar</td>
                          <td>............................................................</td>
                        </tr>
                      </tbody>
                    </table>
                    <p style={{ textAlign: 'center', fontSize: '9.5pt', marginTop: '14pt', marginBottom: 0 }}>
                      Metode: Baca &rarr; Hafalkan Kotak Hafalkan &rarr; Tutup Materi &rarr; Tulis Ulang di Soal Uraian.
                    </p>
                  </div>
                )}

                {/* MATERI SECTION (untuk 'materi' atau 'paket') */}
                {(jenis === 'materi' || jenis === 'paket') && (
                  <section className={jenis === 'paket' && includeSampul ? 'print-page-break' : ''}>
                    <div className="flex items-center justify-between border-b-2 border-black pb-1.5 mb-3">
                      <div>
                        <h1>
                          {doc.mapel} — Bab {doc.babNo}: {doc.babJudul}
                        </h1>
                        <p style={{ marginBottom: 0, fontWeight: 700 }}>
                          Sub Bab {doc.babNo}.{doc.subBabNo}: {doc.subBabJudul}
                        </p>
                      </div>
                      <span style={{ fontSize: '9.5pt' }}>MauPintar · Kelas 2 Genap</span>
                    </div>

                    {/* Peta Bab */}
                    <table>
                      <thead>
                        <tr>
                          <th style={{ width: '25%' }}>Sub Bab</th>
                          <th style={{ width: '35%' }}>CP Terkait</th>
                          <th style={{ width: '40%' }}>Tujuan Pembelajaran (ATP)</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>{doc.subBabJudul}</td>
                          <td>{doc.cp.join(' ')}</td>
                          <td>{doc.atp.join('; ')}</td>
                        </tr>
                      </tbody>
                    </table>

                    {/* Pengertian & Contoh */}
                    <div className="print-avoid-break" style={{ border: '1pt solid #000', padding: '6pt 8pt', margin: '8pt 0' }}>
                      <h3 style={{ marginTop: 0 }}>Pengertian</h3>
                      <p style={{ marginBottom: '4pt' }}>{doc.pengertian}</p>
                      <h3>Contoh Nyata</h3>
                      <ul style={{ margin: '0 0 0 16pt', padding: 0 }}>
                        {doc.contohNyata.map((c, i) => (
                          <li key={i} style={{ marginBottom: '2pt' }}>{c}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Gambar AI */}
                    {doc.gambar.map((g) => (
                      <figure key={g.file} style={{ textAlign: 'center', margin: '8pt 0' }}>
                        <img
                          src={g.file}
                          alt={g.alt}
                          style={{ maxWidth: '75%', maxHeight: '175pt', objectFit: 'contain', margin: '0 auto', border: '0.5pt solid #888' }}
                        />
                        <figcaption style={{ fontSize: '9.5pt', marginTop: '3pt' }}>{g.caption}</figcaption>
                      </figure>
                    ))}

                    {/* Penjelasan Materi */}
                    {doc.materi.map((blk, i) => {
                      if (blk.tipe === 'subjudul') return <h2 key={i}>{blk.isi || blk.judul}</h2>;
                      if (blk.tipe === 'paragraf') return <p key={i}>{blk.isi}</p>;
                      if (blk.tipe === 'daftar') {
                        return (
                          <div key={i} className="print-avoid-break" style={{ marginBottom: '6pt' }}>
                            {blk.judul && <p style={{ fontWeight: 700, marginBottom: '2pt' }}>{blk.judul}</p>}
                            <ul style={{ margin: '0 0 0 16pt', padding: 0 }}>
                              {(blk.items || []).map((it, k) => (
                                <li key={k}>{it}</li>
                              ))}
                            </ul>
                          </div>
                        );
                      }
                      if (blk.tipe === 'tabel') {
                        return (
                          <table key={i}>
                            <thead>
                              <tr>
                                {(blk.header || []).map((h, k) => (
                                  <th key={k}>{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {(blk.rows || []).map((r, rIdx) => (
                                <tr key={rIdx}>
                                  {r.map((cell, cIdx) => (
                                    <td key={cIdx}>{cell}</td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        );
                      }
                      if (blk.tipe === 'kotakFakta' || blk.tipe === 'rumus') {
                        return (
                          <div key={i} className="print-avoid-break" style={{ border: '1pt solid #000', padding: '5pt 8pt', margin: '6pt 0', background: '#f7f7f7' }}>
                            {blk.judul && <p style={{ fontWeight: 700, marginBottom: '2pt' }}>{blk.judul}</p>}
                            <p style={{ marginBottom: 0 }}>{blk.isi}</p>
                          </div>
                        );
                      }
                      if (blk.tipe === 'dialog') {
                        return (
                          <div key={i} className="print-avoid-break" style={{ border: '0.75pt solid #444', padding: '5pt 8pt', margin: '6pt 0' }}>
                            {(blk.barisDialog || []).map((d, k) => (
                              <p key={k} style={{ marginBottom: '2pt' }}>
                                <strong>{d.tokoh}:</strong> &ldquo;{d.teks}&rdquo;
                              </p>
                            ))}
                          </div>
                        );
                      }
                      if (blk.tipe === 'visualMatematika') {
                        return <MathVisualBlock key={i} jenis={blk.visualJenis} judul={blk.judul} isPrint />;
                      }
                      return null;
                    })}

                    {/* Kotak Hafalkan */}
                    <div className="print-avoid-break" style={{ border: '1.5pt solid #000', padding: '7pt 10pt', margin: '10pt 0', background: '#f5f5f5' }}>
                      <h3 style={{ marginTop: 0 }}>HAFALKAN! (Poin Inti)</h3>
                      <ol style={{ margin: '0 0 0 16pt', padding: 0 }}>
                        {doc.hafalkan.map((h, i) => (
                          <li key={i} style={{ marginBottom: '2pt' }}>{h}</li>
                        ))}
                      </ol>
                    </div>

                    {/* Kosakata */}
                    <h3>Kata Kunci / Kosakata</h3>
                    <table>
                      <thead>
                        <tr>
                          <th>Istilah</th>
                          <th>Arti Sederhana</th>
                          <th>Contoh Kalimat</th>
                        </tr>
                      </thead>
                      <tbody>
                        {doc.kosakata.map((k, i) => (
                          <tr key={i}>
                            <td><strong>{k.istilah}</strong></td>
                            <td>{k.arti}</td>
                            <td>{k.contohKalimat}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {/* Rangkuman & Sumber */}
                    <div className="print-avoid-break">
                      <h3>Rangkuman</h3>
                      <ul style={{ margin: '0 0 6pt 16pt', padding: 0 }}>
                        {doc.rangkuman.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                      <p style={{ fontSize: '9.5pt', borderTop: '0.5pt solid #000', paddingTop: '4pt' }}>
                        <strong>Sumber:</strong> {doc.sumber.map((s) => `${s.judul} (${s.penerbit}, ${s.tahun}, hal. ${s.halaman})`).join('; ')}. {doc.modulPorong}.
                      </p>
                    </div>
                  </section>
                )}

                {/* LEMBAR SOAL PILIHAN GANDA */}
                {jenis === 'pg' && (
                  <section>
                    <div className="border-b-2 border-black pb-1.5 mb-3">
                      <h1>SOAL PILIHAN GANDA — {doc.mapel.toUpperCase()}</h1>
                      <p style={{ marginBottom: 0 }}>
                        Bab {doc.babNo}: {doc.babJudul} · Sub Bab {doc.babNo}.{doc.subBabNo}: {doc.subBabJudul}
                      </p>
                    </div>
                    <table>
                      <tbody>
                        <tr>
                          <td>Nama: .........................................</td>
                          <td>Kelas: .............</td>
                          <td>Tanggal: .......................</td>
                          <td>Nilai: .........</td>
                        </tr>
                      </tbody>
                    </table>
                    <p style={{ fontStyle: 'italic', marginBottom: '6pt' }}>
                      Berilah tanda silang (X) pada huruf A, B, C, atau D untuk jawaban yang paling benar!
                    </p>
                    <ol style={{ margin: '0 0 0 18pt', padding: 0 }}>
                      {doc.pilgan.map((q) => (
                        <li key={q.id} className="print-avoid-break" style={{ marginBottom: '6pt' }}>
                          <p style={{ marginBottom: '2pt' }}>{q.soal}</p>
                          <div style={{ paddingLeft: '6pt' }}>
                            <div>A. {q.pilihan.A}</div>
                            <div>B. {q.pilihan.B}</div>
                            <div>C. {q.pilihan.C}</div>
                            <div>D. {q.pilihan.D}</div>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </section>
                )}

                {/* LEMBAR SOAL URAIAN (untuk 'uraian' atau 'paket') */}
                {(jenis === 'uraian' || jenis === 'paket') && (
                  <section className={jenis === 'paket' ? 'print-page-break' : ''}>
                    <div className="border-b-2 border-black pb-1.5 mb-3">
                      <h1>SOAL URAIAN (TULIS ULANG) — {doc.mapel.toUpperCase()}</h1>
                      <p style={{ marginBottom: 0 }}>
                        Bab {doc.babNo}: {doc.babJudul} · Sub Bab {doc.babNo}.{doc.subBabNo}: {doc.subBabJudul}
                      </p>
                    </div>
                    <table>
                      <tbody>
                        <tr>
                          <td>Nama: .........................................</td>
                          <td>Kelas: .............</td>
                          <td>Tanggal: .......................</td>
                          <td>Skor: ..... / 100</td>
                        </tr>
                      </tbody>
                    </table>
                    <p style={{ fontStyle: 'italic', marginBottom: '6pt' }}>
                      Tutuplah halaman materi, lalu jawablah pertanyaan berikut dengan rapi menggunakan kalimatmu sendiri!
                    </p>
                    <ol style={{ margin: '0 0 0 18pt', padding: 0 }}>
                      {doc.uraian.map((u) => (
                        <li key={u.id} className="print-avoid-break" style={{ marginBottom: '10pt' }}>
                          <p style={{ marginBottom: '3pt' }}>
                            {u.soal} <span style={{ fontSize: '9.5pt' }}>(Skor: {u.skor})</span>
                          </p>
                          {Array.from({ length: u.jumlahGaris || 3 }).map((_, lineIdx) => (
                            <div key={lineIdx} className="print-answer-line" />
                          ))}
                        </li>
                      ))}
                    </ol>
                  </section>
                )}

                {/* LEMBAR KOSONG "TULIS ULANG MATERI" (BAGIAN 17) */}
                {jenis === 'paket' && includeTulisUlang && (
                  <section className="print-page-break">
                    <div className="border-b-2 border-black pb-1.5 mb-3">
                      <h1>LEMBAR TULIS ULANG MATERI HAFALAN</h1>
                      <p style={{ marginBottom: 0 }}>
                        {doc.mapel} · Bab {doc.babNo}.{doc.subBabNo}: {doc.subBabJudul}
                      </p>
                    </div>
                    <p>
                      <strong>Kata Kunci Panduan:</strong>{' '}
                      {doc.kosakata.map((k) => k.istilah).join(' · ')}
                    </p>
                    <p style={{ fontStyle: 'italic', marginBottom: '8pt' }}>
                      Tuliskan kembali pengertian, contoh nyata, dan poin-poin penting yang sudah kamu hafalkan tanpa melihat buku!
                    </p>
                    {Array.from({ length: 22 }).map((_, i) => (
                      <div key={i} className="print-answer-line" />
                    ))}
                  </section>
                )}
              </div>
            ))}

            {/* KUNCI JAWABAN TERPISAH DI AKHIR (UNTUK GURU) */}
            {includeKunci && (jenis === 'pg' || jenis === 'uraian' || jenis === 'paket') && (
              <section className="print-page-break">
                <div className="border-b-2 border-black pb-1.5 mb-3">
                  <h1>KUNCI JAWABAN &amp; PEDOMAN PENSKORAN (KHUSUS GURU)</h1>
                  <p style={{ marginBottom: 0 }}>
                    {APP_CONFIG.NAMA_APLIKASI} · {APP_CONFIG.NAMA_BIMBEL}
                  </p>
                </div>
                {loadedDocs.map((doc) => (
                  <div key={`key-${doc.id}`} style={{ marginBottom: '14pt' }}>
                    <h2>
                      {doc.mapel} — Bab {doc.babNo}.{doc.subBabNo}: {doc.subBabJudul}
                    </h2>
                    {jenis === 'pg' ? (
                      <table>
                        <thead>
                          <tr>
                            <th style={{ width: '8%' }}>No</th>
                            <th style={{ width: '10%' }}>Kunci</th>
                            <th>Pembahasan Singkat</th>
                          </tr>
                        </thead>
                        <tbody>
                          {doc.pilgan.map((q, i) => (
                            <tr key={q.id}>
                              <td>{i + 1}</td>
                              <td><strong>{q.kunci}</strong></td>
                              <td>{q.pembahasan}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <table>
                        <thead>
                          <tr>
                            <th style={{ width: '7%' }}>No</th>
                            <th style={{ width: '9%' }}>Skor</th>
                            <th style={{ width: '52%' }}>Kunci Jawaban</th>
                            <th style={{ width: '32%' }}>Pedoman Penskoran</th>
                          </tr>
                        </thead>
                        <tbody>
                          {doc.uraian.map((u, i) => (
                            <tr key={u.id}>
                              <td>{i + 1}</td>
                              <td>{u.skor}</td>
                              <td>{u.kunci}</td>
                              <td>{u.pedoman}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                ))}
              </section>
            )}
          </>
        )}
      </div>

      {/* Confidential Teacher Password Modal Dialog */}
      {showPinModal && (
        <div className="no-print fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="board-panel bg-white dark:bg-slate-900 max-w-md w-full p-6 space-y-4 shadow-2xl border-4 border-amber-400">
            <div className="text-center space-y-1.5">
              <Lock className="w-8 h-8 text-amber-600 mx-auto" />
              <h2 className="font-pixel text-xl font-bold text-stone-900 dark:text-white">
                Verifikasi Sandi Guru
              </h2>
              <p className="text-xs text-stone-600 dark:text-slate-300">
                Kunci jawaban dilindungi untuk menjaga kejujuran siswa. Masukkan sandi rahasia guru untuk menyertakan Kunci Jawaban dan Pedoman Penskoran.
              </p>
            </div>

            <form onSubmit={verifyTeacherPin} className="space-y-4">
              <div>
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Masukkan sandi rahasia guru..."
                  aria-label="Sandi Rahasia Guru"
                  className="w-full px-4 py-2.5 text-sm rounded border-2 border-stone-300 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono"
                  autoFocus
                />
                {pinError && (
                  <p className="text-xs text-red-600 dark:text-red-400 font-bold mt-1.5">
                    Sandi salah! Kunci jawaban hanya dapat dibuka oleh guru atau pembimbing MauPintar.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    clickSfx();
                    setShowPinModal(false);
                  }}
                  className="px-4 py-2 text-xs font-bold rounded border border-stone-300 dark:border-slate-700 bg-stone-100 dark:bg-slate-800 text-stone-700 dark:text-slate-300 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn-block btn-gold px-5 py-2 text-xs font-bold"
                >
                  Buka Kunci
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

