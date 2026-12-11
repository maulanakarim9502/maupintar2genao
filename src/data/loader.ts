import kurikulumRaw from './kurikulum.json';
import suaraRaw from './suara.json';
import type { KurikulumMapel, SoalPilgan, SoalPilganTanpaKunci, SubBabData } from '../types/curriculum';

export const kurikulum = kurikulumRaw as {
  kurikulum: string;
  skCp: string;
  jenjang: string;
  konteksLokal: string;
  modulPorongStatus: string;
  catatanPenting: string;
  mapel: KurikulumMapel[];
};

export const suaraScripts = suaraRaw as {
  namaPemandu: string;
  sambutan: string;
  caraBelajar: string[];
  layar: Record<string, string>;
  ujian: Record<string, string>;
  subBab: Record<string, string>;
};

// Lazy JSON loaders per sub-bab (BAGIAN 11)
const subBabModules = import.meta.glob<{ default: SubBabData }>('/src/data/*/*/*.json');

const subBabCache = new Map<string, SubBabData>();

export function findSubBabMeta(subBabId: string) {
  for (const mapel of kurikulum.mapel) {
    for (const bab of mapel.bab) {
      for (const sub of bab.subBab) {
        if (sub.id === subBabId) {
          return { mapel, bab, sub };
        }
      }
    }
  }
  return null;
}

export async function loadSubBab(subBabId: string): Promise<SubBabData | null> {
  if (subBabCache.has(subBabId)) {
    return subBabCache.get(subBabId)!;
  }
  const meta = findSubBabMeta(subBabId);
  if (!meta) return null;
  const key = `/src/data/${meta.sub.file}`;
  const loader = subBabModules[key];
  if (!loader) return null;
  const mod = await loader();
  subBabCache.set(subBabId, mod.default);
  return mod.default;
}

/**
 * Loads ONLY the question text & options WITHOUT answer keys (`kunci`) or explanations (`pembahasan`).
 * Used during active Secure Exam sessions (BAGIAN 15.1.g) so keys are not held in page state.
 */
export async function loadExamQuestionsWithoutKeys(
  subBabId: string
): Promise<SoalPilganTanpaKunci[]> {
  const meta = findSubBabMeta(subBabId);
  if (!meta) return [];
  const key = `/src/data/${meta.sub.file}`;
  const loader = subBabModules[key];
  if (!loader) return [];
  const mod = await loader();
  return mod.default.pilgan.map(({ id, indikator, soal, pilihan, level }) => ({
    id,
    indikator,
    soal,
    pilihan: { ...pilihan },
    level,
  }));
}

/**
 * Fetches full PG data (including `kunci` & `pembahasan`) ONLY when the student submits or exam is locked.
 */
export async function loadAnswerKeyForGrading(subBabId: string): Promise<SoalPilgan[]> {
  const data = await loadSubBab(subBabId);
  return data ? data.pilgan : [];
}

export async function loadAllSubBabs(): Promise<SubBabData[]> {
  const ids: string[] = [];
  for (const m of kurikulum.mapel) {
    for (const b of m.bab) {
      for (const s of b.subBab) {
        ids.push(s.id);
      }
    }
  }
  const loaded = await Promise.all(ids.map((id) => loadSubBab(id)));
  return loaded.filter((x): x is SubBabData => x !== null);
}

export function getAllSubBabIds(): string[] {
  const ids: string[] = [];
  for (const m of kurikulum.mapel) {
    for (const b of m.bab) {
      for (const s of b.subBab) {
        ids.push(s.id);
      }
    }
  }
  return ids;
}
