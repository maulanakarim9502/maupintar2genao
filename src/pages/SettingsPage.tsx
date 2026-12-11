import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Moon, Sun, Volume2, Download, Printer, Lock, Unlock, Trash2 } from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { useApp } from '../context/AppContext';
import { suaraScripts } from '../data/loader';
import { exportExamLogsToCsv } from '../utils/storage';

export function SettingsPage() {
  const {
    settings,
    updateSettings,
    examLogs,
    clearExamLogs,
    guruPin,
    updateGuruPin,
    speak,
    clickSfx,
    welcomeUnlocked,
  } = useApp();

  const [guruUnlocked, setGuruUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinErr, setPinErr] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinSavedMsg, setPinSavedMsg] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (welcomeUnlocked) {
      speak(suaraScripts.layar.pengaturan);
    }
  }, [welcomeUnlocked, speak]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    clickSfx();
    if (pinInput.trim() === guruPin) {
      setGuruUnlocked(true);
      setPinErr('');
      setPinInput('');
    } else {
      setPinErr('Sandi/PIN Guru salah. Silakan periksa kembali.');
    }
  };

  const handleSaveNewPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.trim().length < 4) {
      setPinSavedMsg('PIN minimal 4 karakter.');
      return;
    }
    updateGuruPin(newPin.trim());
    setNewPin('');
    setPinSavedMsg('PIN Guru berhasil diperbarui.');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold text-stone-600 dark:text-slate-300">
          Preferensi Tampilan, Suara &amp; Panel Guru
        </p>
        <h1 className="font-pixel text-xl sm:text-2xl font-bold text-stone-900 dark:text-white mt-1">
          Pengaturan
        </h1>
      </div>

      {/* Display & Accessibility */}
      <section className="board-panel p-5 sm:p-6 bg-white dark:bg-slate-900 space-y-5">
        <h2 className="font-bold text-base text-stone-900 dark:text-white border-b border-stone-200 dark:border-slate-800 pb-2">
          Tampilan Layar &amp; Suara
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
          {/* Dark Mode */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-bold">Mode Siang / Malam</p>
              <p className="text-xs text-stone-500 dark:text-slate-400">
                Tidak memengaruhi hasil cetak A4 (tetap putih bersih).
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                clickSfx();
                updateSettings({ darkMode: !settings.darkMode });
              }}
              className="btn-block btn-stone px-3.5 py-2 text-xs whitespace-nowrap"
            >
              {settings.darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{settings.darkMode ? 'Mode Siang' : 'Mode Malam'}</span>
            </button>
          </div>

          {/* Font Scale */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-bold">Ukuran Huruf Bacaan</p>
              <p className="text-xs text-stone-500 dark:text-slate-400">
                Khusus layar (cetak tetap Times New Roman 11 pt).
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded bg-stone-100 dark:bg-slate-800 border border-stone-300 dark:border-slate-700">
              {(['kecil', 'normal', 'besar'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => {
                    clickSfx();
                    updateSettings({ fontScale: sz });
                  }}
                  className={`px-2.5 py-1 text-xs font-bold rounded capitalize cursor-pointer ${
                    settings.fontScale === sz
                      ? 'bg-emerald-700 text-white'
                      : 'text-stone-700 dark:text-slate-200'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Voice Guide On/Off */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-bold">Pemandu Suara ({APP_CONFIG.NAMA_PEMANDU})</p>
              <p className="text-xs text-stone-500 dark:text-slate-400">
                Otomatis memandu saat berpindah layar.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                clickSfx();
                updateSettings({ voiceEnabled: !settings.voiceEnabled });
              }}
              className={`btn-block px-3.5 py-2 text-xs ${
                settings.voiceEnabled ? 'btn-emerald' : 'btn-stone'
              }`}
            >
              <Volume2 className="w-4 h-4" />
              <span>{settings.voiceEnabled ? 'Aktif' : 'Nonaktif'}</span>
            </button>
          </div>

          {/* Voice Speed */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-bold">Kecepatan Suara</p>
              <p className="text-xs text-stone-500 dark:text-slate-400">
                Pilih lambat agar lebih mudah diikuti anak.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded bg-stone-100 dark:bg-slate-800 border border-stone-300 dark:border-slate-700">
              {(['lambat', 'normal'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    clickSfx();
                    updateSettings({ voiceRate: r });
                  }}
                  className={`px-3 py-1 text-xs font-bold rounded capitalize cursor-pointer ${
                    settings.voiceRate === r
                      ? 'bg-emerald-700 text-white'
                      : 'text-stone-700 dark:text-slate-200'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Sound Effects */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-bold">Efek Bunyi Tombol</p>
              <p className="text-xs text-stone-500 dark:text-slate-400">
                Bunyi klik blok ringan (Web Audio buatan sendiri).
              </p>
            </div>
            <button
              type="button"
              onClick={() => updateSettings({ sfxEnabled: !settings.sfxEnabled })}
              className={`btn-block px-3.5 py-2 text-xs ${
                settings.sfxEnabled ? 'btn-emerald' : 'btn-stone'
              }`}
            >
              {settings.sfxEnabled ? 'Hidup' : 'Mati'}
            </button>
          </div>

          {/* Religion slot (default Islam, structure ready for others) */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-bold">Agama (Mapel PABP)</p>
              <p className="text-xs text-stone-500 dark:text-slate-400">
                Islam tersedia; agama lain siap ditambahkan.
              </p>
            </div>
            <select
              value={settings.agama}
              onChange={(e) => updateSettings({ agama: e.target.value })}
              aria-label="Pilih Agama"
              className="px-3 py-2 text-xs font-bold rounded border border-stone-400 dark:border-slate-600 bg-white dark:bg-slate-800"
            >
              {APP_CONFIG.AGAMA_TERSEDIA.map((a) => (
                <option key={a.id} value={a.id} disabled={!a.aktif}>
                  {a.label} {!a.aktif ? '(segera)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Teacher Panel (PIN Protected) */}
      <section className="board-panel p-5 sm:p-6 bg-white dark:bg-slate-900 space-y-5">
        <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-2">
          <h2 className="font-bold text-base inline-flex items-center gap-2">
            {guruUnlocked ? (
              <Unlock className="w-5 h-5 text-emerald-600" />
            ) : (
              <Lock className="w-5 h-5 text-amber-600" />
            )}
            <span>Panel Guru (Pengaturan Ujian &amp; Laporan CSV)</span>
          </h2>
          {guruUnlocked && (
            <button
              type="button"
              onClick={() => setGuruUnlocked(false)}
              className="text-xs font-bold underline text-stone-600 dark:text-slate-300 cursor-pointer"
            >
              Kunci Panel
            </button>
          )}
        </div>

        {!guruUnlocked ? (
          <form onSubmit={handleUnlock} className="flex flex-wrap items-center gap-3">
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Masukkan Sandi / PIN Guru"
              aria-label="PIN Guru"
              className="px-3 py-2 text-sm rounded border-2 border-stone-500 dark:border-slate-600 bg-white dark:bg-slate-800 w-64"
            />
            <button type="submit" className="btn-block btn-gold px-4 py-2 text-sm">
              Buka Panel Guru
            </button>
            {pinErr && <p className="text-xs text-red-600 font-bold w-full">{pinErr}</p>}
          </form>
        ) : (
          <div className="space-y-6">
            {/* Exam Rules Config */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <label htmlFor="batas-pel" className="block text-xs font-bold mb-1">
                  Batas Pelanggaran Kunci Otomatis
                </label>
                <input
                  id="batas-pel"
                  type="number"
                  min={1}
                  max={10}
                  value={settings.batasPelanggaran}
                  onChange={(e) =>
                    updateSettings({ batasPelanggaran: Math.max(1, Number(e.target.value) || 3) })
                  }
                  className="w-full px-3 py-2 rounded border border-stone-400 dark:border-slate-600 bg-white dark:bg-slate-800 font-mono"
                />
              </div>
              <div>
                <label htmlFor="durasi-ujian" className="block text-xs font-bold mb-1">
                  Durasi Timer Ujian (menit)
                </label>
                <input
                  id="durasi-ujian"
                  type="number"
                  min={5}
                  max={90}
                  value={settings.durasiUjianMenit}
                  onChange={(e) =>
                    updateSettings({ durasiUjianMenit: Math.max(5, Number(e.target.value) || 25) })
                  }
                  className="w-full px-3 py-2 rounded border border-stone-400 dark:border-slate-600 bg-white dark:bg-slate-800 font-mono"
                />
              </div>
              <div className="flex items-end">
                <label className="inline-flex items-center gap-2 font-bold text-xs cursor-pointer py-2.5">
                  <input
                    type="checkbox"
                    checked={settings.timerAktif}
                    onChange={(e) => updateSettings({ timerAktif: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span>Aktifkan Timer Ujian</span>
                </label>
              </div>
            </div>

            {/* Change PIN */}
            <form onSubmit={handleSaveNewPin} className="flex flex-wrap items-center gap-2 pt-3 border-t border-stone-200 dark:border-slate-800">
              <label htmlFor="pin-baru" className="text-xs font-bold mr-1">
                Ubah PIN Guru:
              </label>
              <input
                id="pin-baru"
                type="password"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="PIN baru (min. 4 digit)"
                className="px-3 py-1.5 text-xs rounded border border-stone-400 dark:border-slate-600 bg-white dark:bg-slate-800"
              />
              <button type="submit" className="btn-block btn-stone px-3 py-1.5 text-xs min-h-[34px]">
                Simpan PIN
              </button>
              {pinSavedMsg && <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{pinSavedMsg}</span>}
            </form>

            {/* Exam Logs Export & Table */}
            <div className="space-y-3 pt-3 border-t border-stone-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-sm">Laporan Sesi Ujian ({examLogs.length} rekaman)</h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={examLogs.length === 0}
                    onClick={() => exportExamLogsToCsv(examLogs)}
                    className="btn-block btn-emerald px-3 py-1.5 text-xs min-h-[36px]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Ekspor CSV</span>
                  </button>
                  <Link
                    to="/cetak?jenis=laporan"
                    className="btn-block btn-stone px-3 py-1.5 text-xs min-h-[36px]"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Cetak A4 TNR 11</span>
                  </Link>
                  {examLogs.length > 0 && !confirmClear && (
                    <button
                      type="button"
                      onClick={() => setConfirmClear(true)}
                      className="btn-block btn-danger px-3 py-1.5 text-xs min-h-[36px]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus Log</span>
                    </button>
                  )}
                  {confirmClear && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          clearExamLogs();
                          setConfirmClear(false);
                        }}
                        className="px-2.5 py-1.5 text-xs font-bold bg-red-600 text-white rounded cursor-pointer"
                      >
                        Yakin Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="px-2.5 py-1.5 text-xs font-bold bg-stone-200 dark:bg-slate-700 rounded cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {examLogs.length === 0 ? (
                <p className="text-xs text-stone-500">Belum ada sesi ujian tercatat.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse border border-stone-300 dark:border-slate-700">
                    <thead>
                      <tr className="bg-stone-100 dark:bg-slate-800 text-left">
                        <th className="border border-stone-300 dark:border-slate-700 p-2">Tanggal</th>
                        <th className="border border-stone-300 dark:border-slate-700 p-2">Siswa</th>
                        <th className="border border-stone-300 dark:border-slate-700 p-2">Mapel / Sub Bab</th>
                        <th className="border border-stone-300 dark:border-slate-700 p-2">Skor</th>
                        <th className="border border-stone-300 dark:border-slate-700 p-2">Pelanggaran</th>
                        <th className="border border-stone-300 dark:border-slate-700 p-2">Status &amp; Catatan</th>
                      </tr>
                    </thead>
                    <tbody className="font-mono tabular-nums">
                      {examLogs.map((l) => (
                        <tr key={l.sessionId}>
                          <td className="border border-stone-300 dark:border-slate-700 p-2 font-sans">{l.tanggal}</td>
                          <td className="border border-stone-300 dark:border-slate-700 p-2 font-sans font-bold">
                            {l.namaSiswa} ({l.kelasSiswa})
                          </td>
                          <td className="border border-stone-300 dark:border-slate-700 p-2 font-sans">
                            {l.mapelNama} Bab {l.babNo}: {l.subBabJudul}
                          </td>
                          <td className="border border-stone-300 dark:border-slate-700 p-2 font-bold">
                            {l.skor} ({l.benar}/{l.total})
                          </td>
                          <td className="border border-stone-300 dark:border-slate-700 p-2">
                            {l.jumlahPelanggaran}
                          </td>
                          <td className="border border-stone-300 dark:border-slate-700 p-2 font-sans">
                            <div>{l.status}</div>
                            {l.catatanPerilaku.length > 0 && (
                              <div className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5">
                                {l.catatanPerilaku.join(' ')}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
