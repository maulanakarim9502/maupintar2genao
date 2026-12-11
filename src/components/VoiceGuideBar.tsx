import React from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX, X, Gauge } from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { useApp } from '../context/AppContext';

export function VoiceGuideBar() {
  const {
    voice,
    settings,
    updateSettings,
    toggleVoicePause,
    repeatVoice,
    hideVoiceBar,
    stopVoice,
  } = useApp();

  if (!voice.visible) return null;

  // Highlight spoken progress cleanly inside subtitle bubble
  const text = voice.currentText || '';
  const splitAt = voice.isSpeaking ? Math.min(text.length, Math.max(0, voice.charIndex)) : 0;
  const wordEnd = voice.isSpeaking ? text.indexOf(' ', splitAt) : -1;
  const hiEnd = wordEnd === -1 ? splitAt : wordEnd;

  return (
    <aside
      aria-label={`Pemandu suara ${APP_CONFIG.NAMA_PEMANDU}`}
      className="no-print fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-4xl"
    >
      <div className="board-panel px-3 py-2.5 sm:px-4 flex flex-col sm:flex-row sm:items-center gap-2.5 bg-amber-50/95 dark:bg-slate-900/95 border-stone-800 dark:border-amber-500/70">
        <div className="flex items-start gap-2.5 flex-1 min-w-0">
          <img
            src={APP_CONFIG.LOGO_PATH}
            alt={APP_CONFIG.NAMA_PEMANDU}
            className="w-9 h-9 rounded-full object-contain bg-white border border-stone-400 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-900 dark:text-amber-300">
              <span>{APP_CONFIG.NAMA_PEMANDU}</span>
              <span aria-hidden="true">·</span>
              <span className="font-normal text-stone-600 dark:text-slate-400">
                {!voice.supported
                  ? 'Browser tanpa suara (mode teks)'
                  : !voice.hasIndonesianVoice
                  ? 'Suara id-ID tidak ditemukan (baca subtitle)'
                  : voice.isPaused
                  ? 'Dijeda'
                  : voice.isSpeaking
                  ? 'Sedang berbicara'
                  : settings.voiceEnabled
                  ? 'Siap memandu'
                  : 'Suara dimatikan'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-stone-800 dark:text-slate-100 leading-snug line-clamp-2">
              {voice.isSpeaking && splitAt > 0 ? (
                <>
                  <span className="bg-amber-200 dark:bg-amber-700/60 px-0.5 rounded-sm">
                    {text.slice(0, hiEnd)}
                  </span>
                  {text.slice(hiEnd)}
                </>
              ) : (
                text
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 justify-end">
          <button
            type="button"
            onClick={toggleVoicePause}
            className="px-2.5 py-1.5 text-xs font-bold rounded border border-stone-700 bg-white dark:bg-slate-800 text-stone-900 dark:text-slate-100 hover:bg-stone-100 dark:hover:bg-slate-700 inline-flex items-center gap-1 cursor-pointer"
            title={voice.isSpeaking && !voice.isPaused ? 'Jeda' : 'Putar'}
          >
            {voice.isSpeaking && !voice.isPaused ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            <span className="hidden md:inline">
              {voice.isSpeaking && !voice.isPaused ? 'Jeda' : 'Putar'}
            </span>
          </button>

          <button
            type="button"
            onClick={repeatVoice}
            className="p-1.5 rounded border border-stone-700 bg-white dark:bg-slate-800 text-stone-900 dark:text-slate-100 hover:bg-stone-100 dark:hover:bg-slate-700 cursor-pointer"
            title="Ulangi suara"
            aria-label="Ulangi suara"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() =>
              updateSettings({
                voiceRate: settings.voiceRate === 'normal' ? 'lambat' : 'normal',
              })
            }
            className="px-2 py-1.5 text-xs font-semibold rounded border border-stone-700 bg-white dark:bg-slate-800 text-stone-900 dark:text-slate-100 hover:bg-stone-100 dark:hover:bg-slate-700 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            title="Ubah kecepatan bicara"
          >
            <Gauge className="w-3.5 h-3.5" />
            <span>{settings.voiceRate === 'lambat' ? '0.8×' : '1×'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !settings.voiceEnabled;
              updateSettings({ voiceEnabled: next });
              if (!next) stopVoice();
            }}
            className="p-1.5 rounded border border-stone-700 bg-white dark:bg-slate-800 text-stone-900 dark:text-slate-100 hover:bg-stone-100 dark:hover:bg-slate-700 cursor-pointer"
            title={settings.voiceEnabled ? 'Matikan suara' : 'Nyalakan suara'}
            aria-label={settings.voiceEnabled ? 'Matikan suara' : 'Nyalakan suara'}
          >
            {settings.voiceEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-red-600" />
            )}
          </button>

          <button
            type="button"
            onClick={hideVoiceBar}
            className="p-1.5 rounded border border-stone-700 bg-stone-200 dark:bg-slate-700 text-stone-900 dark:text-slate-100 hover:bg-stone-300 dark:hover:bg-slate-600 cursor-pointer"
            title="Lewati & tutup bar suara"
            aria-label="Tutup bar suara"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
