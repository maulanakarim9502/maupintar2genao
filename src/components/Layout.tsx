import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Volume2, ShieldAlert } from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { useApp } from '../context/AppContext';
import { suaraScripts } from '../data/loader';
import { VoiceGuideBar } from './VoiceGuideBar';

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { activeExam, welcomeUnlocked, unlockWelcome, speak, clickSfx } = useApp();

  const isExamRoute = location.pathname.startsWith('/ujian/');
  const isPrintRoute = location.pathname.startsWith('/cetak');

  // Force student back to unfinished secure exam (BAGIAN 15.1.e)
  useEffect(() => {
    if (activeExam && !isExamRoute) {
      navigate(`/ujian/${activeExam.subBabId}`, { replace: true });
    }
  }, [activeExam, isExamRoute, navigate]);

  const handleTapStart = () => {
    clickSfx();
    unlockWelcome();
    speak(suaraScripts.sambutan, { force: false, showBar: true });
  };

  if (isExamRoute) {
    return (
      <div className="min-h-screen bg-sandbox-world text-stone-900 dark:text-stone-100">
        {children}
        <VoiceGuideBar />
      </div>
    );
  }

  const navLinks = [
    { to: '/mapel', label: 'Mapel' },
    { to: '/progres', label: 'Dunia Saya' },
    { to: '/cetak', label: 'Cetak' },
    { to: '/pengaturan', label: 'Pengaturan' },
    { to: '/tentang', label: 'Tentang' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-sandbox-world text-stone-900 dark:text-stone-100 relative overflow-x-hidden">
      {/* Subtle decorative blocky clouds in the daytime/nighttime sky */}
      <div className="no-print pointer-events-none fixed inset-x-0 top-16 z-0 overflow-hidden h-48" aria-hidden="true">
        <div className="pixel-cloud w-14 h-4 absolute left-[8%] top-8 opacity-80" />
        <div className="pixel-cloud w-16 h-4 absolute right-[12%] top-14 opacity-70" />
        <div className="pixel-cloud w-10 h-3 absolute left-[46%] top-4 opacity-50 hidden md:block" />
      </div>

      {/* Tap-to-start voice gate (BAGIAN 16.1 — honest browser autoplay requirement) */}
      {!welcomeUnlocked && !isPrintRoute && location.pathname === '/' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-gate-title"
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/75 backdrop-blur-xs"
        >
          <div className="board-panel max-w-md w-full p-6 sm:p-8 text-center bg-white dark:bg-slate-900">
            <img
              src={APP_CONFIG.LOGO_PATH}
              alt={APP_CONFIG.NAMA_BIMBEL}
              className="w-28 h-28 mx-auto object-contain mb-4"
            />
            <h1
              id="welcome-gate-title"
              className="font-pixel text-xl sm:text-2xl font-bold text-stone-900 dark:text-white leading-snug text-balance"
            >
              {APP_CONFIG.NAMA_APLIKASI}
            </h1>
            <p className="mt-2 text-sm text-stone-600 dark:text-slate-300">
              {APP_CONFIG.NAMA_BIMBEL} · {APP_CONFIG.JENJANG}
            </p>
            <p className="mt-3 text-sm text-stone-700 dark:text-slate-200 leading-relaxed">
              Ketuk tombol di bawah agar pemandu suara <strong>{APP_CONFIG.NAMA_PEMANDU}</strong> dapat
              langsung menyapamu dan menuntun cara belajar.
            </p>
            <button
              type="button"
              onClick={handleTapStart}
              className="btn-block btn-emerald w-full mt-6 py-3 px-5 text-base font-pixel tracking-tight"
            >
              <Volume2 className="w-5 h-5 shrink-0" />
              <span>Ketuk untuk Mulai!</span>
            </button>
            <button
              type="button"
              onClick={() => {
                clickSfx();
                unlockWelcome();
              }}
              className="mt-3 text-xs font-semibold text-stone-500 dark:text-slate-400 hover:underline cursor-pointer"
            >
              Masuk tanpa suara sambutan
            </button>
            <p className="mt-4 text-[11px] text-stone-500 dark:text-slate-400 leading-snug">
              Catatan: Browser memblokir suara otomatis sebelum ada sentuhan pertama dari pengguna.
            </p>
          </div>
        </div>
      )}

      {/* Strict 3-Zone Top Bar */}
      <header className="no-print sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 border-b-2 border-stone-800 dark:border-slate-700 backdrop-blur-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
          {/* Zone 1: Brand wordmark (single line) */}
          <Link
            to="/"
            onClick={clickSfx}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 font-pixel text-sm sm:text-base font-bold text-stone-900 dark:text-white"
          >
            <img
              src={APP_CONFIG.LOGO_PATH}
              alt="Logo MauPintar"
              className="w-8 h-8 object-contain shrink-0"
            />
            <span>MauPintar</span>
          </Link>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-6 text-sm font-bold text-stone-700 dark:text-slate-200"
          >
            {navLinks.map((item) => {
              const active =
                location.pathname === item.to ||
                (item.to !== '/' && location.pathname.startsWith(item.to));
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={clickSfx}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    active
                      ? 'border-emerald-600 text-emerald-800 dark:text-emerald-400'
                      : 'border-transparent hover:border-stone-400 hover:text-stone-950 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center shrink-0">
            <Link
              to="/mapel"
              onClick={clickSfx}
              className="btn-block btn-emerald px-3.5 py-1.5 text-xs sm:text-sm whitespace-nowrap shrink-0 min-h-[38px]"
            >
              Mulai Belajar
            </Link>
          </div>
        </div>

        {/* Compact mobile navigation row (only on < md) */}
        <nav
          aria-label="Navigasi ponsel"
          className="md:hidden flex items-center gap-4 px-4 py-1.5 overflow-x-auto border-t border-stone-200 dark:border-slate-800 text-xs font-bold text-stone-700 dark:text-slate-200"
        >
          {navLinks.map((item) => {
            const active =
              location.pathname === item.to ||
              (item.to !== '/' && location.pathname.startsWith(item.to));
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={clickSfx}
                className={`whitespace-nowrap shrink-0 py-1 ${
                  active ? 'text-emerald-700 dark:text-emerald-400 underline underline-offset-4' : ''
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      {activeExam && (
        <div className="no-print bg-red-600 text-white px-4 py-2 text-center text-xs font-bold flex items-center justify-center gap-2">
          <ShieldAlert className="w-4 h-4" />
          <span>Ada ujian yang belum selesai! Mengalihkan kembali ke ujian...</span>
        </div>
      )}

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24">
        {children}
      </main>

      {/* Grass + Dirt Pixel Ground Footer */}
      <footer className="no-print relative z-10 mt-auto">
        <div className="pixel-grass-strip" aria-hidden="true" />
        <div className="pixel-dirt-footer text-amber-50/95 px-4 sm:px-6 py-5 text-xs">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
            <p className="font-bold">
              {APP_CONFIG.NAMA_APLIKASI} · {APP_CONFIG.NAMA_BIMBEL}
            </p>
            <p className="text-amber-100/85">
              {APP_CONFIG.JENJANG} · {APP_CONFIG.WILAYAH}
            </p>
          </div>
        </div>
      </footer>

      <VoiceGuideBar />
    </div>
  );
}
