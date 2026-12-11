import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Trophy,
  Printer,
  Settings,
  Info,
  Volume2,
  ShieldCheck,
  PenTool,
  Brain,
} from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { useApp } from '../context/AppContext';
import { getAllSubBabIds, kurikulum, suaraScripts } from '../data/loader';

export function HomePage() {
  const { progress, speakSequence, speak, clickSfx, welcomeUnlocked } = useApp();

  useEffect(() => {
    if (welcomeUnlocked) {
      // Ready quietly; welcome speech already played on tap
    }
  }, [welcomeUnlocked]);

  const allIds = getAllSubBabIds();
  const totalXP = Object.values(progress).reduce((sum, p) => sum + (p.xp || 0), 0);
  const totalStars = Object.values(progress).reduce((sum, p) => sum + (p.stars || 0), 0);
  const maxStars = allIds.length * 3;
  const totalPG = allIds.length * 20;
  const totalUraian = allIds.length * 10;

  return (
    <div className="space-y-8">
      {/* Main Sandbox Title Menu */}
      <section className="board-panel p-6 sm:p-10 bg-white/95 dark:bg-slate-900/95">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Brand Identity + Headline */}
          <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
            <div className="flex flex-col sm:flex-row items-center lg:items-center gap-4 justify-center lg:justify-start">
              <img
                src={APP_CONFIG.LOGO_PATH}
                alt={APP_CONFIG.NAMA_BIMBEL}
                className="w-24 h-24 sm:w-28 sm:h-28 object-contain shrink-0"
              />
              <div>
                <p className="text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-400">
                  {APP_CONFIG.NAMA_BIMBEL} · {APP_CONFIG.SLOGAN_BIMBEL}
                </p>
                <h1 className="font-pixel text-2xl sm:text-3xl lg:text-4xl font-bold text-stone-900 dark:text-white leading-tight mt-1 text-balance">
                  {APP_CONFIG.NAMA_APLIKASI}
                </h1>
              </div>
            </div>

            <p className="text-sm sm:text-base text-stone-700 dark:text-slate-200 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Belajar asyik <strong>{APP_CONFIG.JENJANG}</strong> ({APP_CONFIG.KURIKULUM}) konteks{' '}
              <strong>{APP_CONFIG.WILAYAH}</strong>. Baca materi pelan-pelan, hafalkan inti bab,
              tulis ulang di soal uraian cetak A4, lalu uji kemampuanmu di Mode Ujian Aman!
            </p>

            {/* Clean unboxed summary stats */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-1 text-xs sm:text-sm font-semibold text-stone-600 dark:text-slate-300 font-mono tabular-nums pt-1">
              <span>{kurikulum.mapel.length} Mapel</span>
              <span aria-hidden="true">·</span>
              <span>{allIds.length} Sub Bab</span>
              <span aria-hidden="true">·</span>
              <span>{totalPG} Soal PG</span>
              <span aria-hidden="true">·</span>
              <span>{totalUraian} Soal Uraian</span>
            </div>

            {/* Quick Voice Action */}
            <div className="pt-2 flex flex-wrap gap-3 justify-center lg:justify-start">
              <button
                type="button"
                onClick={() => {
                  clickSfx();
                  speakSequence(suaraScripts.caraBelajar, { force: true });
                }}
                className="btn-block btn-gold px-4 py-2.5 text-sm"
              >
                <Volume2 className="w-4 h-4 shrink-0" />
                <span>Dengarkan Cara Belajar ({APP_CONFIG.NAMA_PEMANDU})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  clickSfx();
                  speak(suaraScripts.sambutan, { force: true });
                }}
                className="btn-block btn-stone px-4 py-2.5 text-sm"
              >
                <span>Putar Sambutan</span>
              </button>
            </div>
          </div>

          {/* Right: Game-style Vertical Block Menu Buttons (BAGIAN 8.1) */}
          <div className="lg:col-span-5 flex flex-col gap-3 max-w-md w-full mx-auto">
            <Link
              to="/mapel"
              onClick={clickSfx}
              className="btn-block btn-emerald w-full py-3.5 px-5 text-base font-pixel justify-between"
            >
              <span className="inline-flex items-center gap-2.5">
                <BookOpen className="w-5 h-5" />
                Mulai Belajar
              </span>
              <span className="text-xs font-sans font-extrabold opacity-90">8 Mapel →</span>
            </Link>

            <Link
              to="/progres"
              onClick={clickSfx}
              className="btn-block btn-stone w-full py-3 px-5 text-sm sm:text-base justify-between"
            >
              <span className="inline-flex items-center gap-2.5">
                <Trophy className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                Dunia Saya (Progres)
              </span>
              <span className="font-mono text-xs tabular-nums">
                {totalStars}/{maxStars} ★ · {totalXP} XP
              </span>
            </Link>

            <Link
              to="/cetak"
              onClick={clickSfx}
              className="btn-block btn-stone w-full py-3 px-5 text-sm sm:text-base justify-between"
            >
              <span className="inline-flex items-center gap-2.5">
                <Printer className="w-5 h-5 text-sky-700 dark:text-sky-400" />
                Pusat Cetak A4
              </span>
              <span className="text-xs opacity-75">TNR 11 pt</span>
            </Link>

            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/pengaturan"
                onClick={clickSfx}
                className="btn-block btn-stone py-3 px-3 text-sm"
              >
                <Settings className="w-4 h-4 shrink-0" />
                <span>Pengaturan</span>
              </Link>
              <Link
                to="/tentang"
                onClick={clickSfx}
                className="btn-block btn-stone py-3 px-3 text-sm"
              >
                <Info className="w-4 h-4 shrink-0" />
                <span>Tentang</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Core Method Pillars (Hafal -> Tulis Ulang -> Ujian Aman) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="board-panel p-5 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-400 font-bold text-sm">
            <Brain className="w-5 h-5 shrink-0" />
            <span>01. Baca & Hafalkan</span>
          </div>
          <h2 className="mt-2 font-bold text-lg text-stone-900 dark:text-white">
            Pengertian, Contoh & Kotak Hafalkan
          </h2>
          <p className="mt-1.5 text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
            Setiap sub bab menyajikan definisi ramah anak, minimal 3 contoh nyata sekitar Porong &
            Sidoarjo, tabel rapi, serta 8 poin inti siap hafal.
          </p>
        </div>

        <div className="board-panel p-5 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-2.5 text-sky-700 dark:text-sky-400 font-bold text-sm">
            <PenTool className="w-5 h-5 shrink-0" />
            <span>02. Tulis Ulang (Uraian A4)</span>
          </div>
          <h2 className="mt-2 font-bold text-lg text-stone-900 dark:text-white">
            Paket Belajar Hafalan Siap Cetak
          </h2>
          <p className="mt-1.5 text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
            Cetak materi lengkap + 10 soal uraian bergaris + lembar tulis ulang kosong ukuran kertas
            A4 font Times New Roman 11 pt hemat tinta.
          </p>
        </div>

        <div className="board-panel p-5 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-2.5 text-amber-700 dark:text-amber-400 font-bold text-sm">
            <ShieldCheck className="w-5 h-5 shrink-0" />
            <span>03. Ujian Jujur & Aman</span>
          </div>
          <h2 className="mt-2 font-bold text-lg text-stone-900 dark:text-white">
            20 Soal PG Mode Ujian Aman
          </h2>
          <p className="mt-1.5 text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
            Layar penuh wajib, deteksi pindah tab & split-screen, anti salin/pintasan, tahan
            refresh, watermark nama siswa, dan laporan guru CSV.
          </p>
        </div>
      </section>
    </div>
  );
}
