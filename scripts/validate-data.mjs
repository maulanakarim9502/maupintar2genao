#!/usr/bin/env node
/**
 * Skrip Validasi Mutu Data — Dunia Belajar Kotak (BAGIAN 12)
 * Menjalankan pemeriksaan otomatis seluruh berkas sub bab JSON sebelum build.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'src', 'data');
const KURIKULUM_PATH = path.join(DATA_DIR, 'kurikulum.json');
const SUARA_PATH = path.join(DATA_DIR, 'suara.json');

const BANNED_PATTERNS = [/lorem ipsum/i, /\bTODO\b/, /\bCONTOH_DUMMY\b/, /\bPLACEHOLDER\b/i];

function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function jaccardSimilarity(a, b) {
  const setA = new Set(normalizeText(a).split(' ').filter(Boolean));
  const setB = new Set(normalizeText(b).split(' ').filter(Boolean));
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  for (const w of setA) {
    if (setB.has(w)) inter++;
  }
  return inter / (setA.size + setB.size - inter);
}

const kurikulum = JSON.parse(fs.readFileSync(KURIKULUM_PATH, 'utf8'));
const suara = JSON.parse(fs.readFileSync(SUARA_PATH, 'utf8'));

let totalErrors = 0;
let totalWarnings = 0;
const reportRows = [];
const globalQuestionPool = [];

for (const mapel of kurikulum.mapel) {
  for (const bab of mapel.bab) {
    for (const sub of bab.subBab) {
      const filePath = path.join(DATA_DIR, sub.file);
      const errors = [];
      const warnings = [];

      if (!fs.existsSync(filePath)) {
        errors.push(`Berkas tidak ditemukan: ${sub.file}`);
        reportRows.push({
          mapel: mapel.namaSingkat,
          id: sub.id,
          pg: 0,
          uraian: 0,
          skor: 0,
          tulisKembali: 0,
          kunciDist: '-',
          gambar: 0,
          status: 'GAGAL',
          errors,
          warnings,
        });
        totalErrors += errors.length;
        continue;
      }

      const raw = fs.readFileSync(filePath, 'utf8');
      for (const pat of BANNED_PATTERNS) {
        if (pat.test(raw)) {
          errors.push(`Terdapat teks terlarang (${pat}) di ${sub.file}`);
        }
      }

      const data = JSON.parse(raw);

      // 1. Metadata, CP, ATP, sumber, modul Porong, rangkuman
      if (!Array.isArray(data.cp) || data.cp.length === 0) errors.push('CP kosong');
      if (!Array.isArray(data.atp) || data.atp.length === 0) errors.push('ATP kosong');
      if (!Array.isArray(data.sumber) || data.sumber.length === 0) errors.push('Sumber kosong');
      if (!data.modulPorong || data.modulPorong.trim().length < 5) {
        errors.push('Rujukan modul pendamping Porong kosong');
      }
      if (!data.pengertian || data.pengertian.trim().length < 15) errors.push('Kotak Pengertian kosong/terlalu pendek');
      if (!Array.isArray(data.contohNyata) || data.contohNyata.length < 3) {
        errors.push(`Contoh nyata minimal 3 (saat ini: ${data.contohNyata?.length || 0})`);
      }
      if (!Array.isArray(data.hafalkan) || data.hafalkan.length < 5) {
        errors.push(`Kotak Hafalkan minimal 5 poin (saat ini: ${data.hafalkan?.length || 0})`);
      }
      if (!Array.isArray(data.rangkuman) || data.rangkuman.length < 3) {
        errors.push('Rangkuman minimal 3 poin');
      }
      if (!suara.subBab || !suara.subBab[sub.id]) {
        errors.push(`Naskah suara pengantar tidak ditemukan di suara.json untuk ${sub.id}`);
      }

      // 2. Gambar check
      const gambarList = Array.isArray(data.gambar) ? data.gambar : [];
      if (gambarList.length === 0 && !data.alasanTanpaGambar) {
        errors.push('Tidak ada gambar dan tidak ada alasanTanpaGambar');
      }
      for (const g of gambarList) {
        if (!g.file || !g.caption || !g.alt || !g.prompt || !g.model || !g.statusCek) {
          errors.push(`Metadata gambar tidak lengkap: ${g.file || '(kosong)'}`);
        } else {
          const cleanPath = g.file.startsWith('/') ? g.file.slice(1) : g.file;
          const diskPath = path.join(ROOT, cleanPath);
          const publicPath = path.join(ROOT, 'public', cleanPath);
          if (!fs.existsSync(diskPath) && !fs.existsSync(publicPath)) {
            errors.push(`Berkas gambar tidak ditemukan di disk: ${g.file}`);
          }
          if (g.statusCek === 'perlu-cek-guru') {
            warnings.push(`Gambar ${path.basename(g.file)} ditandai perlu-cek-guru`);
          }
        }
      }

      // 3. Pilihan Ganda check (exactly 20, keys A/B/C/D each 3..7)
      const pg = Array.isArray(data.pilgan) ? data.pilgan : [];
      if (pg.length !== 20) {
        errors.push(`Jumlah PG harus 20 (saat ini: ${pg.length})`);
      }
      const dist = { A: 0, B: 0, C: 0, D: 0 };
      const localTexts = [];
      for (const q of pg) {
        if (!['A', 'B', 'C', 'D'].includes(q.kunci)) {
          errors.push(`Kunci PG tidak valid pada ${q.id}: ${q.kunci}`);
        } else {
          dist[q.kunci]++;
        }
        if (!q.pilihan || !q.pilihan.A || !q.pilihan.B || !q.pilihan.C || !q.pilihan.D) {
          errors.push(`Pilihan A-D tidak lengkap pada ${q.id}`);
        }
        const isCaseOrPunctQuestion = /huruf kapital|tanda (koma|baca|titik|tanya|seru)/i.test(q.soal || '');
        const optVals = Object.values(q.pilihan || {}).map((v) =>
          isCaseOrPunctQuestion ? String(v).trim() : normalizeText(v)
        );
        if (new Set(optVals).size < 4) {
          errors.push(`Ada pilihan ganda kembar pada ${q.id}`);
        }
        if (/semua (jawaban )?(benar|salah)/i.test(optVals.join(' '))) {
          errors.push(`Pilihan 'semua benar/salah' dilarang pada ${q.id}`);
        }
        for (const prev of localTexts) {
          if (normalizeText(q.soal) === normalizeText(prev.soal)) {
            errors.push(`Soal PG duplikat persis: ${q.id} & ${prev.id}`);
          } else if (jaccardSimilarity(q.soal, prev.soal) >= 0.88) {
            warnings.push(`Soal PG mirip tinggi: ${q.id} & ${prev.id}`);
          }
        }
        localTexts.push({ id: q.id, soal: q.soal });
        globalQuestionPool.push({ subId: sub.id, id: q.id, soal: q.soal });
      }
      for (const letter of ['A', 'B', 'C', 'D']) {
        if (dist[letter] < 3 || dist[letter] > 7) {
          errors.push(`Sebaran kunci ${letter} di luar batas 3-7 (saat ini: ${dist[letter]})`);
        }
      }

      // 4. Uraian check (exactly 10, total skor = 100, min 6 tulisKembali)
      const uraian = Array.isArray(data.uraian) ? data.uraian : [];
      if (uraian.length !== 10) {
        errors.push(`Jumlah uraian harus 10 (saat ini: ${uraian.length})`);
      }
      const totalSkor = uraian.reduce((acc, u) => acc + Number(u.skor || 0), 0);
      if (totalSkor !== 100) {
        errors.push(`Total skor uraian harus 100 (saat ini: ${totalSkor})`);
      }
      const tulisKembaliCount = uraian.filter((u) => u.tulisKembali === true).length;
      if (tulisKembaliCount < 6) {
        errors.push(`Soal uraian 'tulis kembali' minimal 6 (saat ini: ${tulisKembaliCount})`);
      }

      // 5. Paragraph length sanity (warn if > 5 sentences)
      for (const blk of data.materi || []) {
        if (blk.tipe === 'paragraf' && blk.isi) {
          const sentences = blk.isi.split(/[.!?]+/).filter((s) => s.trim().length > 3);
          if (sentences.length > 5) {
            warnings.push(`Paragraf panjang (${sentences.length} kalimat) di ${sub.id}`);
          }
        }
      }

      totalErrors += errors.length;
      totalWarnings += warnings.length;
      reportRows.push({
        mapel: mapel.namaSingkat,
        id: sub.id,
        pg: pg.length,
        uraian: uraian.length,
        skor: totalSkor,
        tulisKembali: tulisKembaliCount,
        kunciDist: `A:${dist.A} B:${dist.B} C:${dist.C} D:${dist.D}`,
        gambar: gambarList.length,
        status: errors.length === 0 ? 'LULUS' : 'GAGAL',
        errors,
        warnings,
      });
    }
  }
}

console.log('\n=== LAPORAN VALIDASI DATA DUNIA BELAJAR KOTAK (BAGIAN 12) ===');
console.log(
  `${'Mapel'.padEnd(14)} | ${'Sub Bab'.padEnd(15)} | PG | Ur | Skor | TK | ${'Kunci A/B/C/D'.padEnd(19)} | Gbr | Status`
);
console.log('-'.repeat(100));
for (const r of reportRows) {
  console.log(
    `${r.mapel.padEnd(14)} | ${r.id.padEnd(15)} | ${String(r.pg).padStart(2)} | ${String(r.uraian).padStart(2)} | ${String(r.skor).padStart(4)} | ${String(r.tulisKembali).padStart(2)} | ${r.kunciDist.padEnd(19)} | ${String(r.gambar).padStart(3)} | ${r.status}`
  );
  for (const e of r.errors) console.log(`   [GALAT] ${e}`);
  for (const w of r.warnings) console.log(`   [INFO ] ${w}`);
}
console.log('-'.repeat(100));
console.log(`Total Sub Bab : ${reportRows.length}`);
console.log(`Total Soal PG : ${reportRows.reduce((a, r) => a + r.pg, 0)}`);
console.log(`Total Uraian  : ${reportRows.reduce((a, r) => a + r.uraian, 0)}`);
console.log(`Total Galat   : ${totalErrors}`);
console.log(`Total Catatan : ${totalWarnings}\n`);

if (totalErrors > 0) {
  process.exit(1);
}
