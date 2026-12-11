import { APP_CONFIG, STORAGE_KEYS } from '../config/appConfig';
import type { ActiveExamState, AppSettings, ExamResultLog, ProgressEntry } from '../types/curriculum';

export const DEFAULT_SETTINGS: AppSettings = {
  darkMode: false,
  fontScale: 'normal',
  voiceEnabled: true,
  voiceRate: 'normal',
  sfxEnabled: true,
  batasPelanggaran: APP_CONFIG.DEFAULT_BATAS_PELANGGARAN,
  durasiUjianMenit: APP_CONFIG.DEFAULT_DURASI_MENIT,
  timerAktif: true,
  agama: APP_CONFIG.AGAMA_DEFAULT,
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadSettings(): AppSettings {
  return {
    ...DEFAULT_SETTINGS,
    ...safeParse<Partial<AppSettings>>(localStorage.getItem(STORAGE_KEYS.SETTINGS), {}),
  };
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

export function loadProgress(): Record<string, ProgressEntry> {
  return safeParse<Record<string, ProgressEntry>>(localStorage.getItem(STORAGE_KEYS.PROGRESS), {});
}

export function saveProgress(progress: Record<string, ProgressEntry>): void {
  localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
}

export function loadActiveExam(): ActiveExamState | null {
  return safeParse<ActiveExamState | null>(localStorage.getItem(STORAGE_KEYS.ACTIVE_EXAM), null);
}

export function saveActiveExam(state: ActiveExamState | null): void {
  if (!state) {
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_EXAM);
  } else {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_EXAM, JSON.stringify(state));
  }
}

export function loadExamLogs(): ExamResultLog[] {
  return safeParse<ExamResultLog[]>(localStorage.getItem(STORAGE_KEYS.EXAM_LOGS), []);
}

export function saveExamLogs(logs: ExamResultLog[]): void {
  localStorage.setItem(STORAGE_KEYS.EXAM_LOGS, JSON.stringify(logs));
}

export function loadGuruPin(): string {
  return localStorage.getItem(STORAGE_KEYS.GURU_PIN) || APP_CONFIG.DEFAULT_GURU_PIN;
}

export function saveGuruPin(pin: string): void {
  localStorage.setItem(STORAGE_KEYS.GURU_PIN, pin.trim() || APP_CONFIG.DEFAULT_GURU_PIN);
}

export function computeStars(score: number): number {
  if (score >= 85) return 3;
  if (score >= 70) return 2;
  if (score >= 50) return 1;
  return 0;
}

export function exportExamLogsToCsv(logs: ExamResultLog[]): void {
  const headers = [
    'Tanggal',
    'Nama Siswa',
    'Kelas',
    'Mata Pelajaran',
    'Bab',
    'Sub Bab',
    'Benar',
    'Salah',
    'Kosong',
    'Skor',
    'Bintang',
    'Durasi (detik)',
    'Jumlah Pelanggaran',
    'Status',
    'Jenis Pelanggaran',
    'Catatan Perilaku',
  ];

  const escapeCsv = (val: unknown) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = logs.map((l) => [
    l.tanggal,
    l.namaSiswa,
    l.kelasSiswa,
    l.mapelNama,
    `Bab ${l.babNo}`,
    l.subBabJudul,
    l.benar,
    l.salah,
    l.kosong,
    l.skor,
    l.bintang,
    l.durasiDetik,
    l.jumlahPelanggaran,
    l.status,
    l.pelanggaran.map((p) => `${p.waktu}:${p.jenis}`).join('; '),
    l.catatanPerilaku.join('; '),
  ]);

  const csvContent =
    '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `laporan-ujian-maupintar-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
