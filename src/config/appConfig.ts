export const APP_CONFIG = {
  NAMA_APLIKASI: 'Dunia Belajar Kotak',
  NAMA_BIMBEL: 'MauPintar Bimbingan Belajar',
  SLOGAN_BIMBEL: 'Tak Perlu Ragu · Prestasi Menunggu',
  LOGO_PATH: '/assets/aistudio/logo_maupintar_282e2273.png',
  NAMA_PEMANDU: 'MauPintar',
  JENJANG: 'SD/MI Kelas 2 Semester Genap',
  KURIKULUM: 'Kurikulum Merdeka (Fase A)',
  SK_CP: 'Keputusan Kepala BSKAP No. 032/H/KR/2024',
  WILAYAH: 'Kecamatan Porong, Kabupaten Sidoarjo, Jawa Timur',
  DEFAULT_GURU_PIN: 'mausan9502',
  DEFAULT_BATAS_PELANGGARAN: 3,
  DEFAULT_DURASI_MENIT: 25,
  AGAMA_DEFAULT: 'islam',
  AGAMA_TERSEDIA: [
    { id: 'islam', label: 'Islam', aktif: true },
    { id: 'kristen', label: 'Kristen', aktif: false },
    { id: 'katolik', label: 'Katolik', aktif: false },
    { id: 'hindu', label: 'Hindu', aktif: false },
    { id: 'buddha', label: 'Buddha', aktif: false },
    { id: 'konghucu', label: 'Konghucu', aktif: false },
  ],
  MODEL_GAMBAR: 'gemini-2.5-flash-image (Gemini Nano Banana)',
  GAYA_BAKU_GAMBAR:
    'Clean child-friendly flat vector educational textbook illustration, bright cheerful colors, crisp clean outlines, pure white background for ink-saving printing, absolutely no text, no letters, no numbers, no watermarks.',
} as const;

export const STORAGE_KEYS = {
  SETTINGS: 'dbk_k2_settings_v1',
  PROGRESS: 'dbk_k2_progress_v1',
  ACTIVE_EXAM: 'dbk_k2_active_exam_v1',
  EXAM_LOGS: 'dbk_k2_exam_logs_v1',
  GURU_PIN: 'dbk_k2_guru_pin_v1',
  WELCOME_SEEN: 'dbk_k2_welcome_seen_v1',
} as const;
