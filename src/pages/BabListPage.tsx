import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, ShieldCheck, Printer, FileText } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { kurikulum, suaraScripts } from '../data/loader';
import { PixelBlockIcon, PixelStar } from '../components/PixelIcons';

export function BabListPage() {
  const { mapelId } = useParams<{ mapelId: string }>();
  const { progress, speak, clickSfx, welcomeUnlocked } = useApp();

  const mapel = kurikulum.mapel.find((m) => m.id === mapelId);

  useEffect(() => {
    if (welcomeUnlocked && mapel) {
      speak(`Kamu memilih dunia ${mapel.nama}. ${suaraScripts.layar.bab}`);
    }
  }, [welcomeUnlocked, mapel, speak]);

  if (!mapel) {
    return (
      <div className="board-panel p-8 text-center">
        <p className="font-bold text-lg">Mata pelajaran tidak ditemukan.</p>
        <Link to="/mapel" className="btn-block btn-stone mt-4 px-4 py-2 text-sm">
          Kembali ke Pilih Mapel
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/mapel"
          onClick={clickSfx}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-stone-700 dark:text-slate-200 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Semua Mapel</span>
        </Link>

        <Link
          to={`/cetak?mapel=${mapel.id}&jenis=paket`}
          onClick={clickSfx}
          className="btn-block btn-stone px-3.5 py-2 text-xs sm:text-sm"
        >
          <Printer className="w-4 h-4" />
          <span>Cetak Paket Mapel</span>
        </Link>
      </div>

      {/* Subject Header Board */}
      <section className="board-panel p-5 sm:p-6 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="w-16 h-16 rounded border-2 border-stone-800 dark:border-slate-600 flex items-center justify-center bg-stone-100 dark:bg-slate-800 shrink-0">
          <PixelBlockIcon name={mapel.ikon} className="w-11 h-11" />
        </div>
        <div className="space-y-1">
          <p className="text-xs text-stone-500 dark:text-slate-400">
            Kelas 2 Semester Genap · {mapel.bab.length} Bab
            {mapel.agama ? ' · Agama Islam (default)' : ''}
            {mapel.opsional ? ' · Mapel Opsional' : ''}
            {mapel.muatanLokal ? ' · Muatan Lokal Jawa Timur' : ''}
          </p>
          <h1 className="font-pixel text-lg sm:text-2xl font-bold text-stone-900 dark:text-white">
            {mapel.nama}
          </h1>
          <p className="text-sm text-stone-600 dark:text-slate-300">{mapel.cpUtama}</p>
          <p className="text-xs text-stone-500 dark:text-slate-400 pt-0.5">
            Rujukan utama: {mapel.bukuUtama}
          </p>
        </div>
      </section>

      {/* Level / Chapter List (BAGIAN 8.3) */}
      <div className="space-y-4">
        {mapel.bab.map((bab) => {
          const firstSub = bab.subBab[0];
          const stars = bab.subBab.reduce((s, sb) => s + (progress[sb.id]?.stars || 0), 0);
          const maxStars = bab.subBab.length * 3;
          const bestScore = Math.max(0, ...bab.subBab.map((sb) => progress[sb.id]?.bestScore || 0));

          return (
            <article
              key={bab.no}
              className="board-panel p-5 sm:p-6 bg-white dark:bg-slate-900 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-stone-500 dark:text-slate-400">
                  <span className="font-pixel text-emerald-700 dark:text-emerald-400">
                    LEVEL BAB {bab.no}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{bab.subBab.length} Sub Bab</span>
                  <span aria-hidden="true">·</span>
                  <span>{bab.subBab.length * 20} PG &amp; {bab.subBab.length * 10} Uraian</span>
                  {!bab.verifikasi && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-700 dark:text-amber-400">
                        Halaman PDF belum diverifikasi
                      </span>
                    </>
                  )}
                </div>

                <h2 className="text-lg sm:text-xl font-extrabold text-stone-900 dark:text-white">
                  Bab {bab.no}: {bab.judul}
                </h2>
                <p className="text-sm text-stone-600 dark:text-slate-300">{bab.ringkasan}</p>

                <div className="flex items-center gap-3 pt-1">
                  <div className="flex items-center gap-0.5" aria-label={`${stars} dari ${maxStars} bintang`}>
                    {Array.from({ length: maxStars }).map((_, idx) => (
                      <PixelStar key={idx} filled={idx < stars} className="w-5 h-5" />
                    ))}
                  </div>
                  <span className="text-xs font-mono tabular-nums text-stone-600 dark:text-slate-300">
                    Nilai terbaik: {bestScore}/100
                  </span>
                </div>
              </div>

              {firstSub && (
                <div className="flex flex-wrap sm:flex-nowrap gap-2.5 shrink-0">
                  <Link
                    to={`/mapel/${mapel.id}/bab/${bab.no}?tab=materi&sub=${firstSub.id}`}
                    onClick={clickSfx}
                    className="btn-block btn-emerald px-4 py-2.5 text-sm flex-1 sm:flex-none whitespace-nowrap"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Baca Materi</span>
                  </Link>
                  <Link
                    to={`/ujian/${firstSub.id}`}
                    onClick={clickSfx}
                    className="btn-block btn-gold px-4 py-2.5 text-sm flex-1 sm:flex-none whitespace-nowrap"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Ujian PG</span>
                  </Link>
                  <Link
                    to={`/mapel/${mapel.id}/bab/${bab.no}?tab=uraian&sub=${firstSub.id}`}
                    onClick={clickSfx}
                    className="btn-block btn-stone px-3.5 py-2.5 text-sm whitespace-nowrap"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Uraian</span>
                  </Link>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
