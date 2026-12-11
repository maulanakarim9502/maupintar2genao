import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  ShieldCheck,
  FileText,
  Printer,
  Volume2,
  Lock,
  Unlock,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  BookMarked,
} from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { useApp } from '../context/AppContext';
import { kurikulum, loadSubBab, suaraScripts } from '../data/loader';
import { MathVisualBlock } from '../components/MathVisuals';
import { PixelStar } from '../components/PixelIcons';
import type { SubBabData } from '../types/curriculum';

type BabTab = 'materi' | 'pilgan' | 'uraian' | 'cetak';

export function BabDetailPage() {
  const { mapelId, babNo } = useParams<{ mapelId: string; babNo: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { progress, markMateriRead, speak, speakSequence, guruPin, clickSfx, welcomeUnlocked } =
    useApp();

  const mapel = kurikulum.mapel.find((m) => m.id === mapelId);
  const bab = mapel?.bab.find((b) => String(b.no) === String(babNo));

  const activeSubId = searchParams.get('sub') || bab?.subBab[0]?.id || '';
  const activeTab = (searchParams.get('tab') as BabTab) || 'materi';

  const [data, setData] = useState<SubBabData | null>(null);
  const [loading, setLoading] = useState(true);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  // Teacher mode PIN for viewing Uraian keys
  const [guruUnlocked, setGuruUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  useEffect(() => {
    if (!activeSubId) return;
    setLoading(true);
    loadSubBab(activeSubId)
      .then((res) => {
        setData(res);
        if (res && activeTab === 'materi') {
          markMateriRead(res.id);
        }
      })
      .finally(() => setLoading(false));
  }, [activeSubId, activeTab, markMateriRead]);

  useEffect(() => {
    if (!welcomeUnlocked || !activeSubId) return;
    if (activeTab === 'materi' && suaraScripts.subBab[activeSubId]) {
      speak(suaraScripts.subBab[activeSubId]);
    } else if (activeTab === 'uraian') {
      speak(suaraScripts.layar.uraian);
    }
  }, [welcomeUnlocked, activeSubId, activeTab, speak]);

  const setTab = (tab: BabTab) => {
    clickSfx();
    setSearchParams({ tab, sub: activeSubId });
  };

  const handleReadAloudCore = () => {
    if (!data) return;
    clickSfx();
    const lines = [
      `Sub bab ${data.subBabJudul}.`,
      `Pengertian: ${data.pengertian}`,
      `Contoh nyata: ${data.contohNyata.join(' ')}`,
      `Poin yang harus kamu hafalkan: ${data.hafalkan.join(' ')}`,
    ];
    speakSequence(lines, { force: true });
  };

  const handleUnlockGuru = (e: React.FormEvent) => {
    e.preventDefault();
    clickSfx();
    if (pinInput.trim() === guruPin) {
      setGuruUnlocked(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('Sandi/PIN salah. Silakan hubungi guru atau pembimbing MauPintar.');
    }
  };

  if (!mapel || !bab) {
    return (
      <div className="board-panel p-8 text-center">
        <p className="font-bold text-lg">Bab tidak ditemukan.</p>
        <Link to="/mapel" className="btn-block btn-stone mt-4 px-4 py-2 text-sm">
          Kembali ke Mapel
        </Link>
      </div>
    );
  }

  const subProgress = progress[activeSubId];

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/mapel/${mapel.id}`}
          onClick={clickSfx}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-stone-700 dark:text-slate-200 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{mapel.namaSingkat}</span>
        </Link>

        <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-stone-600 dark:text-slate-300">
          <div className="flex items-center gap-0.5">
            {[0, 1, 2].map((i) => (
              <PixelStar key={i} filled={i < (subProgress?.stars || 0)} className="w-4 h-4" />
            ))}
          </div>
          <span>Terbaik: {subProgress?.bestScore || 0}/100</span>
        </div>
      </div>

      {/* Chapter Title Banner */}
      <section className="board-panel p-5 bg-white dark:bg-slate-900 space-y-3">
        <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
          {mapel.nama} · Bab {bab.no}
          {!bab.verifikasi ? ' · Halaman PDF perlu verifikasi guru' : ''}
        </p>
        <h1 className="font-pixel text-lg sm:text-2xl font-bold text-stone-900 dark:text-white leading-snug">
          {bab.judul}
        </h1>

        {/* Sub-bab Hotbar */}
        <div className="flex flex-wrap items-center gap-2 pt-1" role="region" aria-label="Hotbar Sub Bab">
          <span className="text-xs font-bold text-stone-500 dark:text-slate-400 mr-1">Sub Bab:</span>
          {bab.subBab.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                clickSfx();
                setSearchParams({ tab: activeTab, sub: s.id });
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded border-2 cursor-pointer transition-colors ${
                s.id === activeSubId
                  ? 'border-stone-900 bg-amber-300 text-stone-950'
                  : 'border-stone-400 dark:border-slate-600 bg-stone-100 dark:bg-slate-800 text-stone-700 dark:text-slate-200'
              }`}
            >
              {bab.no}.{s.no} {s.judul}
            </button>
          ))}
        </div>

        {/* 4 Tabs: Materi | Latihan PG | Soal Uraian | Cetak */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-stone-200 dark:border-slate-800">
          {(
            [
              { id: 'materi', label: 'Materi', icon: BookOpen },
              { id: 'pilgan', label: 'Latihan PG (20)', icon: ShieldCheck },
              { id: 'uraian', label: 'Soal Uraian (10)', icon: FileText },
              { id: 'cetak', label: 'Cetak A4', icon: Printer },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-emerald-700 text-white'
                    : 'bg-stone-100 dark:bg-slate-800 text-stone-700 dark:text-slate-200 hover:bg-stone-200 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Content Area */}
      {loading || !data ? (
        <div className="board-panel p-8 text-center text-sm text-stone-600 dark:text-slate-300">
          Memuat materi sub bab...
        </div>
      ) : activeTab === 'materi' ? (
        <article className="board-panel p-5 sm:p-8 bg-white dark:bg-slate-900 space-y-7 reading-prose">
          {/* Sub-bab title + Read Aloud button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-200 dark:border-slate-800">
            <div>
              <p className="text-xs font-bold text-stone-500 dark:text-slate-400">
                Sub Bab {data.babNo}.{data.subBabNo}
              </p>
              <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-white">
                {data.subBabJudul}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleReadAloudCore}
              className="btn-block btn-gold px-4 py-2 text-xs sm:text-sm whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-4 h-4" />
              <span>Bacakan Materi ({APP_CONFIG.NAMA_PEMANDU})</span>
            </button>
          </div>

          {/* 1. Peta Bab */}
          <section className="space-y-2">
            <h3 className="text-base font-extrabold text-stone-900 dark:text-white">
              Peta Bab &amp; Tujuan Pembelajaran
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse border border-stone-300 dark:border-slate-700">
                <thead>
                  <tr className="bg-stone-100 dark:bg-slate-800">
                    <th className="border border-stone-300 dark:border-slate-700 p-2.5 text-left">Sub Bab</th>
                    <th className="border border-stone-300 dark:border-slate-700 p-2.5 text-left">CP Terkait</th>
                    <th className="border border-stone-300 dark:border-slate-700 p-2.5 text-left">Tujuan Pembelajaran (ATP)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-stone-300 dark:border-slate-700 p-2.5 font-semibold">
                      {data.subBabJudul}
                    </td>
                    <td className="border border-stone-300 dark:border-slate-700 p-2.5">
                      {data.cp.join(' ')}
                    </td>
                    <td className="border border-stone-300 dark:border-slate-700 p-2.5">
                      <ul className="list-disc pl-4 space-y-1">
                        {data.atp.map((a, i) => (
                          <li key={i}>{a}</li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* 2. Pertanyaan Pemantik */}
          <section className="p-4 rounded border border-sky-300 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 space-y-2">
            <h3 className="text-sm font-extrabold text-sky-900 dark:text-sky-300">
              Pertanyaan Pemantik — Ayo Berpikir!
            </h3>
            <ul className="list-disc pl-5 space-y-1 text-stone-800 dark:text-slate-200">
              {data.pertanyaanPemantik.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
          </section>

          {/* 3. PENGERTIAN & CONTOH (WAJIB BAGIAN 5a) */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 sm:p-5 rounded border border-emerald-400 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30 space-y-2">
              <h3 className="text-sm font-extrabold text-emerald-900 dark:text-emerald-300">
                Pengertian
              </h3>
              <p className="text-stone-900 dark:text-slate-100 leading-relaxed">{data.pengertian}</p>
            </div>
            <div className="p-4 sm:p-5 rounded border border-stone-300 dark:border-slate-700 bg-stone-50 dark:bg-slate-800/70 space-y-2">
              <h3 className="text-sm font-extrabold text-stone-900 dark:text-white">
                Contoh Nyata (Rumah, Sekolah &amp; Sidoarjo)
              </h3>
              <ul className="list-disc pl-5 space-y-1.5 text-stone-800 dark:text-slate-200">
                {data.contohNyata.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* 4. Ilustrasi Pendukung AI (Gemini Nano Banana) */}
          {data.gambar.length > 0 ? (
            <section className="space-y-4">
              {data.gambar.map((g) => (
                <figure
                  key={g.file}
                  className="p-3 sm:p-4 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  {imgErrors[g.file] ? (
                    <div className="py-12 px-4 text-center bg-stone-100 dark:bg-slate-900 rounded text-sm text-stone-600 dark:text-slate-300">
                      <p className="font-bold">Ilustrasi sedang disiapkan</p>
                      <p className="text-xs mt-1">{g.alt}</p>
                    </div>
                  ) : (
                    <img
                      src={g.file}
                      alt={g.alt}
                      referrerPolicy="no-referrer"
                      onError={() => setImgErrors((prev) => ({ ...prev, [g.file]: true }))}
                      className="w-full max-w-xl mx-auto h-auto rounded object-contain bg-white"
                    />
                  )}
                  <figcaption className="mt-2.5 text-center text-xs text-stone-600 dark:text-slate-300 space-y-1">
                    <p>{g.caption}</p>
                    {g.statusCek === 'perlu-cek-guru' && (
                      <p className="inline-flex items-center gap-1 text-amber-800 dark:text-amber-300 font-semibold">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>Perlu cek guru: {g.catatanCek}</span>
                      </p>
                    )}
                  </figcaption>
                </figure>
              ))}
            </section>
          ) : (
            data.alasanTanpaGambar && (
              <p className="text-xs text-stone-500 dark:text-slate-400 italic">
                Catatan visual: {data.alasanTanpaGambar}
              </p>
            )
          )}

          {/* 5. Penjelasan Materi Lengkap */}
          <section className="space-y-4">
            {data.materi.map((blk, idx) => {
              if (blk.tipe === 'subjudul') {
                return (
                  <h3 key={idx} className="text-lg font-extrabold text-stone-900 dark:text-white pt-2">
                    {blk.isi || blk.judul}
                  </h3>
                );
              }
              if (blk.tipe === 'paragraf') {
                return (
                  <p key={idx} className="text-stone-800 dark:text-slate-200 leading-relaxed">
                    {blk.isi}
                  </p>
                );
              }
              if (blk.tipe === 'daftar') {
                return (
                  <div key={idx} className="space-y-1.5">
                    {blk.judul && <p className="font-bold text-stone-900 dark:text-white">{blk.judul}</p>}
                    <ul className="list-disc pl-6 space-y-1.5 text-stone-800 dark:text-slate-200">
                      {(blk.items || []).map((it, i) => (
                        <li key={i}>{it}</li>
                      ))}
                    </ul>
                  </div>
                );
              }
              if (blk.tipe === 'tabel') {
                return (
                  <div key={idx} className="overflow-x-auto my-2">
                    <table className="w-full text-sm border-collapse border border-stone-300 dark:border-slate-700">
                      <thead>
                        <tr className="bg-stone-100 dark:bg-slate-800">
                          {(blk.header || []).map((h, i) => (
                            <th key={i} className="border border-stone-300 dark:border-slate-700 p-2.5 text-left font-bold">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(blk.rows || []).map((row, rIdx) => (
                          <tr key={rIdx} className="even:bg-stone-50/70 dark:even:bg-slate-800/40">
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="border border-stone-300 dark:border-slate-700 p-2.5">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              }
              if (blk.tipe === 'kotakFakta') {
                return (
                  <div key={idx} className="p-4 rounded border border-stone-300 dark:border-slate-600 bg-stone-50 dark:bg-slate-800/80">
                    {blk.judul && <p className="text-xs font-extrabold text-stone-700 dark:text-slate-200 mb-1">{blk.judul}</p>}
                    <p className="text-stone-900 dark:text-slate-100">{blk.isi}</p>
                  </div>
                );
              }
              if (blk.tipe === 'rumus') {
                return (
                  <div key={idx} className="p-4 rounded border-2 border-violet-400 dark:border-violet-700 bg-violet-50 dark:bg-violet-950/30 text-center">
                    {blk.judul && <p className="text-xs font-bold text-violet-800 dark:text-violet-300 mb-1">{blk.judul}</p>}
                    <p className="font-mono font-bold text-base sm:text-lg text-violet-950 dark:text-violet-100 tabular-nums">
                      {blk.isi}
                    </p>
                  </div>
                );
              }
              if (blk.tipe === 'dialog') {
                return (
                  <div key={idx} className="p-4 rounded border border-stone-300 dark:border-slate-700 bg-stone-50 dark:bg-slate-800/60 space-y-2">
                    {(blk.barisDialog || []).map((line, i) => (
                      <p key={i} className="text-stone-800 dark:text-slate-100">
                        <strong className="text-emerald-800 dark:text-emerald-400">{line.tokoh}:</strong>{' '}
                        &ldquo;{line.teks}&rdquo;
                      </p>
                    ))}
                  </div>
                );
              }
              if (blk.tipe === 'visualMatematika') {
                return <MathVisualBlock key={idx} jenis={blk.visualJenis} judul={blk.judul} />;
              }
              return null;
            })}
          </section>

          {/* 6. KOTAK HAFALKAN (WAJIB BAGIAN 5b) */}
          <section className="p-5 rounded border-2 border-amber-500 bg-amber-50 dark:bg-amber-950/30 space-y-2.5">
            <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-extrabold text-base">
              <BookMarked className="w-5 h-5 shrink-0" />
              <h3>Hafalkan! (Poin Inti untuk Soal Uraian)</h3>
            </div>
            <ol className="list-decimal pl-5 space-y-1.5 text-stone-900 dark:text-slate-100 font-semibold">
              {data.hafalkan.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ol>
          </section>

          {/* 7. Tahukah Kamu? */}
          <section className="p-4 rounded border border-teal-300 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-extrabold text-teal-900 dark:text-teal-300">Tahukah Kamu?</h3>
              <p className="text-stone-800 dark:text-slate-200 mt-0.5">{data.tahukahKamu}</p>
            </div>
          </section>

          {/* 8. Kosakata */}
          <section className="space-y-2">
            <h3 className="text-base font-extrabold text-stone-900 dark:text-white">
              Kata Kunci / Kosakata Penting
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse border border-stone-300 dark:border-slate-700">
                <thead>
                  <tr className="bg-stone-100 dark:bg-slate-800">
                    <th className="border border-stone-300 dark:border-slate-700 p-2.5 text-left">Istilah</th>
                    <th className="border border-stone-300 dark:border-slate-700 p-2.5 text-left">Arti Sederhana</th>
                    <th className="border border-stone-300 dark:border-slate-700 p-2.5 text-left">Contoh Kalimat</th>
                  </tr>
                </thead>
                <tbody>
                  {data.kosakata.map((k, i) => (
                    <tr key={i}>
                      <td className="border border-stone-300 dark:border-slate-700 p-2.5 font-bold">{k.istilah}</td>
                      <td className="border border-stone-300 dark:border-slate-700 p-2.5">{k.arti}</td>
                      <td className="border border-stone-300 dark:border-slate-700 p-2.5 italic">{k.contohKalimat}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 9. Rangkuman */}
          <section className="p-4 rounded border border-stone-300 dark:border-slate-700 bg-stone-50 dark:bg-slate-800/70 space-y-2">
            <h3 className="text-sm font-extrabold text-stone-900 dark:text-white">Rangkuman</h3>
            <ul className="list-disc pl-5 space-y-1 text-stone-800 dark:text-slate-200">
              {data.rangkuman.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </section>

          {/* 10. Sumber & Rujukan */}
          <section className="pt-4 border-t border-stone-200 dark:border-slate-800 text-xs text-stone-600 dark:text-slate-400 space-y-1">
            <p className="font-bold text-stone-800 dark:text-slate-200">Sumber &amp; Rujukan:</p>
            <ul className="list-disc pl-5 space-y-0.5">
              {data.sumber.map((s, i) => (
                <li key={i}>
                  {s.judul} {s.penulis ? `(${s.penulis})` : ''} — {s.penerbit}, {s.tahun}. Halaman: {s.halaman}.
                </li>
              ))}
              <li>{data.modulPorong}</li>
            </ul>
          </section>

          {/* Bottom Next-Step CTA */}
          <div className="flex flex-wrap gap-3 pt-4 border-t border-stone-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setTab('uraian')}
              className="btn-block btn-stone px-4 py-2.5 text-sm"
            >
              <FileText className="w-4 h-4" />
              <span>Lanjut ke 10 Soal Uraian</span>
            </button>
            <button
              type="button"
              onClick={() => {
                clickSfx();
                navigate(`/ujian/${data.id}`);
              }}
              className="btn-block btn-emerald px-5 py-2.5 text-sm"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Kerjakan 20 PG (Mode Ujian Aman)</span>
            </button>
          </div>
        </article>
      ) : activeTab === 'pilgan' ? (
        <section className="board-panel p-6 sm:p-8 bg-white dark:bg-slate-900 space-y-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-8 h-8 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <div>
              <h2 className="text-xl font-extrabold text-stone-900 dark:text-white">
                Latihan Pilihan Ganda — Mode Ujian Aman
              </h2>
              <p className="text-sm text-stone-600 dark:text-slate-300 mt-1">
                Sub bab <strong>{data.subBabJudul}</strong> berisi tepat{' '}
                <strong>20 soal pilihan ganda</strong> (8 mudah, 8 sedang, 4 sulit). Soal dan
                pilihan akan diacak otomatis.
              </p>
            </div>
          </div>

          <div className="p-4 rounded border border-amber-400 bg-amber-50 dark:bg-amber-950/30 text-sm text-stone-800 dark:text-slate-200 space-y-1.5">
            <p className="font-bold">Ringkasan Aturan Mode Ujian Aman:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Wajib menggunakan layar penuh (Fullscreen).</li>
              <li>Keluar fullscreen, pindah tab, split-screen, atau refresh akan dicatat sebagai pelanggaran.</li>
              <li>Klik kanan, salin/tempel, dan pintasan keyboard terlarang diblokir.</li>
              <li>Kunci jawaban dan pembahasan baru dimuat setelah tombol Selesai ditekan.</li>
              <li>Pemandu suara {APP_CONFIG.NAMA_PEMANDU} tidak membacakan isi soal selama ujian berlangsung.</li>
            </ul>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to={`/ujian/${data.id}`}
              onClick={clickSfx}
              className="btn-block btn-emerald px-6 py-3 text-base font-pixel"
            >
              <ShieldCheck className="w-5 h-5" />
              <span>Masuk Layar Ujian</span>
            </Link>
            <Link
              to={`/cetak?sub=${data.id}&jenis=pg`}
              onClick={clickSfx}
              className="btn-block btn-stone px-4 py-3 text-sm"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Lembar PG (A4)</span>
            </Link>
          </div>
        </section>
      ) : activeTab === 'uraian' ? (
        <section className="board-panel p-6 sm:p-8 bg-white dark:bg-slate-900 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-200 dark:border-slate-800">
            <div>
              <h2 className="text-xl font-extrabold text-stone-900 dark:text-white">
                10 Soal Uraian — Metode Tulis Ulang Hafalan
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-slate-300 mt-0.5">
                Total skor 100 · {data.uraian.filter((u) => u.tulisKembali).length} dari 10 soal
                berbentuk &ldquo;tulis kembali&rdquo; dari kotak Hafalkan &amp; Pengertian.
              </p>
            </div>
            <Link
              to={`/cetak?sub=${data.id}&jenis=uraian`}
              onClick={clickSfx}
              className="btn-block btn-emerald px-4 py-2 text-sm whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Uraian (A4)</span>
            </Link>
          </div>

          {/* Teacher PIN Unlock for Kunci & Pedoman Penskoran */}
          <div className="p-4 rounded border border-stone-300 dark:border-slate-700 bg-stone-50 dark:bg-slate-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-stone-800 dark:text-slate-100">
              {guruUnlocked ? (
                <Unlock className="w-4 h-4 text-emerald-600" />
              ) : (
                <Lock className="w-4 h-4 text-amber-600" />
              )}
              <span>
                Mode Guru (Kunci &amp; Pedoman Skor):{' '}
                {guruUnlocked ? 'Terbuka' : 'Terkunci'}
              </span>
            </div>
            {guruUnlocked ? (
              <button
                type="button"
                onClick={() => setGuruUnlocked(false)}
                className="btn-block btn-stone px-3 py-1.5 text-xs min-h-[36px]"
              >
                Kunci Kembali
              </button>
            ) : (
              <form onSubmit={handleUnlockGuru} className="flex items-center gap-2">
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Sandi / PIN Guru"
                  aria-label="PIN Guru"
                  className="px-3 py-1.5 text-xs rounded border border-stone-400 dark:border-slate-600 bg-white dark:bg-slate-900 w-36"
                />
                <button type="submit" className="btn-block btn-gold px-3 py-1.5 text-xs min-h-[34px]">
                  Buka
                </button>
              </form>
            )}
          </div>
          {pinError && <p className="text-xs font-semibold text-red-600">{pinError}</p>}

          <ol className="space-y-4">
            {data.uraian.map((u, idx) => (
              <li
                key={u.id}
                className="p-4 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900/60 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="font-bold text-stone-900 dark:text-white reading-prose">
                    {idx + 1}. {u.soal}
                  </p>
                  <span className="text-xs font-mono tabular-nums text-stone-500 dark:text-slate-400 shrink-0">
                    Skor {u.skor}
                  </span>
                </div>
                <p className="text-xs text-stone-500 dark:text-slate-400">
                  Indikator: {u.indikator}
                  {u.tulisKembali ? ' · Soal tulis ulang hafalan' : ''}
                </p>

                {guruUnlocked && (
                  <div className="mt-2 p-3 rounded border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-sm space-y-1">
                    <p className="text-emerald-900 dark:text-emerald-300 font-bold inline-flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Kunci Jawaban:
                    </p>
                    <p className="text-stone-800 dark:text-slate-100">{u.kunci}</p>
                    <p className="text-xs text-stone-600 dark:text-slate-300">
                      <strong>Pedoman skor:</strong> {u.pedoman}
                    </p>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <section className="board-panel p-6 sm:p-8 bg-white dark:bg-slate-900 space-y-4">
          <h2 className="text-xl font-extrabold text-stone-900 dark:text-white">
            Cetak Cepat Sub Bab Ini (A4 · Times New Roman 11 pt)
          </h2>
          <p className="text-sm text-stone-600 dark:text-slate-300">
            Pilih dokumen yang ingin langsung dipratinjau dan dicetak untuk{' '}
            <strong>{data.subBabJudul}</strong>:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <Link
              to={`/cetak?sub=${data.id}&jenis=paket`}
              onClick={clickSfx}
              className="btn-block btn-emerald py-3 px-4 text-sm justify-start"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>Paket Belajar Hafalan (Materi + Uraian)</span>
            </Link>
            <Link
              to={`/cetak?sub=${data.id}&jenis=materi`}
              onClick={clickSfx}
              className="btn-block btn-stone py-3 px-4 text-sm justify-start"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Materi Bacaan Lengkap</span>
            </Link>
            <Link
              to={`/cetak?sub=${data.id}&jenis=pg`}
              onClick={clickSfx}
              className="btn-block btn-stone py-3 px-4 text-sm justify-start"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Soal Pilihan Ganda (20 Soal)</span>
            </Link>
            <Link
              to={`/cetak?sub=${data.id}&jenis=uraian`}
              onClick={clickSfx}
              className="btn-block btn-stone py-3 px-4 text-sm justify-start"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>Soal Uraian Bergaris (10 Soal)</span>
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
