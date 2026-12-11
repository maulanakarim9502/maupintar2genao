import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, BookOpen, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getAllSubBabIds, kurikulum, suaraScripts } from '../data/loader';
import { PixelBlockIcon, PixelStar } from '../components/PixelIcons';

export function ProgressPage() {
  const { progress, examLogs, speak, clickSfx, welcomeUnlocked } = useApp();

  useEffect(() => {
    if (welcomeUnlocked) {
      speak(suaraScripts.layar.progres);
    }
  }, [welcomeUnlocked, speak]);

  const allIds = getAllSubBabIds();
  const totalXP = Object.values(progress).reduce((sum, p) => sum + (p.xp || 0), 0);
  const totalStars = Object.values(progress).reduce((sum, p) => sum + (p.stars || 0), 0);
  const maxStars = allIds.length * 3;
  const materiReadCount = allIds.filter((id) => progress[id]?.materiDibaca).length;
  const level = Math.floor(totalXP / 150) + 1;
  const xpInLevel = totalXP % 150;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold text-stone-600 dark:text-slate-300">
          Catatan Progres Lokal (Tersimpan di Perangkat)
        </p>
        <h1 className="font-pixel text-xl sm:text-2xl font-bold text-stone-900 dark:text-white mt-1">
          Dunia Saya (Progres &amp; Lencana)
        </h1>
      </div>

      {/* Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="board-panel p-4 bg-white dark:bg-slate-900">
          <p className="text-xs text-stone-500 dark:text-slate-400">Level Petualang</p>
          <p className="font-pixel text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
            Lv. {level}
          </p>
          <div className="xp-bar-track mt-2">
            <div className="xp-bar-fill" style={{ width: `${Math.round((xpInLevel / 150) * 100)}%` }} />
          </div>
          <p className="text-[11px] font-mono text-stone-500 mt-1 tabular-nums">{xpInLevel}/150 XP ke level berikutnya</p>
        </div>

        <div className="board-panel p-4 bg-white dark:bg-slate-900">
          <p className="text-xs text-stone-500 dark:text-slate-400">Total Poin XP</p>
          <p className="font-mono text-2xl font-extrabold text-stone-900 dark:text-white mt-1 tabular-nums">
            {totalXP} XP
          </p>
          <p className="text-xs text-stone-500 mt-1">Dari baca materi &amp; ujian PG</p>
        </div>

        <div className="board-panel p-4 bg-white dark:bg-slate-900">
          <p className="text-xs text-stone-500 dark:text-slate-400">Bintang Terkumpul</p>
          <p className="font-mono text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1 tabular-nums inline-flex items-center gap-1.5">
            <PixelStar filled className="w-6 h-6" />
            {totalStars}/{maxStars}
          </p>
          <p className="text-xs text-stone-500 mt-1">3 bintang untuk nilai &ge; 85</p>
        </div>

        <div className="board-panel p-4 bg-white dark:bg-slate-900">
          <p className="text-xs text-stone-500 dark:text-slate-400">Materi Dibaca</p>
          <p className="font-mono text-2xl font-extrabold text-sky-700 dark:text-sky-400 mt-1 tabular-nums">
            {materiReadCount}/{allIds.length}
          </p>
          <p className="text-xs text-stone-500 mt-1">Sub bab semester genap</p>
        </div>
      </section>

      {/* Per-Subject Breakdown */}
      <section className="board-panel p-5 sm:p-6 bg-white dark:bg-slate-900 space-y-4">
        <div className="flex items-center gap-2 font-bold text-base">
          <Trophy className="w-5 h-5 text-amber-600" />
          <h2>Progres per Mata Pelajaran</h2>
        </div>

        <div className="divide-y divide-stone-200 dark:divide-slate-800">
          {kurikulum.mapel.map((m) => {
            const subs = m.bab.flatMap((b) => b.subBab.map((s) => ({ ...s, babNo: b.no })));
            const stars = subs.reduce((acc, s) => acc + (progress[s.id]?.stars || 0), 0);
            const mMax = subs.length * 3;
            const pct = mMax > 0 ? Math.round((stars / mMax) * 100) : 0;

            return (
              <div key={m.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <PixelBlockIcon name={m.ikon} className="w-8 h-8 shrink-0" />
                  <div className="min-w-0">
                    <Link
                      to={`/mapel/${m.id}`}
                      onClick={clickSfx}
                      className="font-bold text-sm sm:text-base hover:underline text-stone-900 dark:text-white"
                    >
                      {m.nama}
                    </Link>
                    <p className="text-xs text-stone-500 dark:text-slate-400 font-mono tabular-nums">
                      {stars}/{mMax} bintang · {subs.filter((s) => progress[s.id]?.materiDibaca).length}/{subs.length} materi dibaca
                    </p>
                  </div>
                </div>
                <div className="w-full sm:w-52 space-y-1">
                  <div className="xp-bar-track">
                    <div className="xp-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Attempts */}
      <section className="board-panel p-5 sm:p-6 bg-white dark:bg-slate-900 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-bold text-base inline-flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            Riwayat Ujian Terakhir
          </h2>
          <Link to="/mapel" onClick={clickSfx} className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5" /> Latihan lagi
          </Link>
        </div>

        {examLogs.length === 0 ? (
          <p className="text-sm text-stone-500 dark:text-slate-400 py-4">
            Belum ada ujian yang dikerjakan. Ayo buka salah satu mata pelajaran dan coba 20 soal Pilihan Ganda!
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-stone-300 dark:border-slate-700 text-left text-xs text-stone-500">
                  <th className="py-2 pr-3">Tanggal</th>
                  <th className="py-2 pr-3">Siswa</th>
                  <th className="py-2 pr-3">Sub Bab</th>
                  <th className="py-2 pr-3">Skor</th>
                  <th className="py-2">Pelanggaran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 dark:divide-slate-800 font-mono text-xs tabular-nums">
                {examLogs.slice(0, 10).map((l) => (
                  <tr key={l.sessionId}>
                    <td className="py-2 pr-3 font-sans">{l.tanggal}</td>
                    <td className="py-2 pr-3 font-sans font-bold">{l.namaSiswa} ({l.kelasSiswa})</td>
                    <td className="py-2 pr-3 font-sans">{l.mapelNama} · {l.subBabJudul}</td>
                    <td className="py-2 pr-3 font-bold text-emerald-700 dark:text-emerald-400">{l.skor}/100</td>
                    <td className="py-2">{l.jumlahPelanggaran}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
