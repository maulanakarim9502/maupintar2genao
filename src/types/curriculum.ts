export interface SumberItem {
  jenis: 'buku' | 'regulasi' | 'artikel' | 'modul-lokal';
  judul: string;
  penulis?: string;
  penerbit: string;
  tahun: number;
  halaman: string;
  url?: string;
}

export interface KosakataItem {
  istilah: string;
  arti: string;
  contohKalimat: string;
}

export interface GambarMetadata {
  file: string;
  caption: string;
  alt: string;
  prompt: string;
  model: string;
  dibuatAI: boolean;
  statusCek: 'ok' | 'perlu-cek-guru';
  catatanCek?: string;
}

export interface MateriBlok {
  tipe: 'subjudul' | 'paragraf' | 'daftar' | 'tabel' | 'kotakFakta' | 'rumus' | 'dialog' | 'visualMatematika';
  judul?: string;
  isi?: string;
  items?: string[];
  header?: string[];
  rows?: string[][];
  barisDialog?: { tokoh: string; teks: string }[];
  visualJenis?: 'pecahan' | 'jam' | 'bangun' | 'satuan' | 'perkalian' | 'sudut' | 'diagram' | 'nilaiTempat';
  visualData?: Record<string, unknown>;
}

export type PilihanKey = 'A' | 'B' | 'C' | 'D';
export type LevelSoal = 'mudah' | 'sedang' | 'sulit';

export interface SoalPilgan {
  id: string;
  indikator: string;
  soal: string;
  pilihan: Record<PilihanKey, string>;
  kunci: PilihanKey;
  pembahasan: string;
  level: LevelSoal;
}

/** Public view of a PG question while exam is running (answer key stripped from memory). */
export interface SoalPilganTanpaKunci {
  id: string;
  indikator: string;
  soal: string;
  pilihan: Record<PilihanKey, string>;
  level: LevelSoal;
}

export interface SoalUraian {
  id: string;
  indikator: string;
  soal: string;
  tulisKembali: boolean;
  jumlahGaris: number;
  skor: number;
  kunci: string;
  pedoman: string;
}

export interface SubBabData {
  id: string;
  mapelId: string;
  mapel: string;
  babNo: number;
  babJudul: string;
  subBabNo: number;
  subBabJudul: string;
  verifikasi: boolean;
  agama?: string;
  opsional?: boolean;
  cp: string[];
  atp: string[];
  modulPorong: string;
  sumber: SumberItem[];
  kosakata: KosakataItem[];
  pertanyaanPemantik: string[];
  pengertian: string;
  contohNyata: string[];
  materi: MateriBlok[];
  hafalkan: string[];
  tahukahKamu: string;
  rangkuman: string[];
  gambar: GambarMetadata[];
  alasanTanpaGambar?: string;
  pilgan: SoalPilgan[];
  uraian: SoalUraian[];
}

export interface KurikulumSubBab {
  id: string;
  no: number;
  judul: string;
  file: string;
  cp: string;
  atp: string;
  halaman: string;
  verifikasi: boolean;
}

export interface KurikulumBab {
  no: number;
  judul: string;
  ikon: string;
  ringkasan: string;
  bukuJudul: string;
  bukuPenulis: string;
  bukuPenerbit: string;
  bukuTahun: number;
  halaman: string;
  verifikasi: boolean;
  subBab: KurikulumSubBab[];
}

export interface KurikulumMapel {
  id: string;
  nama: string;
  namaSingkat: string;
  ikon: string;
  warna: string;
  agama?: string;
  opsional?: boolean;
  muatanLokal?: boolean;
  deskripsi: string;
  cpUtama: string;
  bukuUtama: string;
  verifikasi: boolean;
  bab: KurikulumBab[];
}

export interface PelanggaranLog {
  waktu: string;
  jenis:
    | 'keluar-fullscreen'
    | 'pindah-tab'
    | 'hilang-fokus'
    | 'pagehide'
    | 'ubah-ukuran'
    | 'pintasan-terlarang'
    | 'salin-tempel'
    | 'klik-kanan'
    | 'tombol-back'
    | 'refresh-halaman';
  keterangan: string;
}

export interface ActiveExamState {
  sessionId: string;
  namaSiswa: string;
  kelasSiswa: string;
  subBabId: string;
  mapelId: string;
  mapelNama: string;
  babNo: number;
  subBabNo: number;
  subBabJudul: string;
  startedAt: number;
  durationSec: number;
  batasPelanggaran: number;
  questionOrder: string[];
  optionOrders: Record<string, PilihanKey[]>;
  answers: Record<string, PilihanKey>;
  questionTimesMs: Record<string, number>;
  currentIndex: number;
  violations: PelanggaranLog[];
  locked: boolean;
  paused: boolean;
  pauseReason?: string;
  lastTickAt: number;
}

export interface ExamResultLog {
  sessionId: string;
  namaSiswa: string;
  kelasSiswa: string;
  subBabId: string;
  mapelId: string;
  mapelNama: string;
  babNo: number;
  subBabNo: number;
  subBabJudul: string;
  tanggal: string;
  durasiDetik: number;
  benar: number;
  salah: number;
  kosong: number;
  total: number;
  skor: number;
  bintang: number;
  xp: number;
  jumlahPelanggaran: number;
  pelanggaran: PelanggaranLog[];
  status: 'selesai' | 'dihentikan-pelanggaran' | 'dihentikan-guru' | 'waktu-habis';
  catatanPerilaku: string[];
}

export interface AppSettings {
  darkMode: boolean;
  fontScale: 'kecil' | 'normal' | 'besar';
  voiceEnabled: boolean;
  voiceRate: 'lambat' | 'normal';
  sfxEnabled: boolean;
  batasPelanggaran: number;
  durasiUjianMenit: number;
  timerAktif: boolean;
  agama: string;
}

export interface ProgressEntry {
  materiDibaca: boolean;
  bestScore: number;
  stars: number;
  attempts: number;
  xp: number;
  lastUpdated: string;
}
