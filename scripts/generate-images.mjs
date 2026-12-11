#!/usr/bin/env node
/**
 * Skrip Pembuatan / Regenerasi Gambar Materi (Build Time — Gemini Nano Banana)
 * Penggunaan: GEMINI_API_KEY="kunci_anda" node scripts/generate-images.mjs
 *
 * Catatan keamanan (BAGIAN 6.1):
 * - Kunci API hanya dibaca dari environment variable di server/komputer lokal.
 * - Tidak pernah dimasukkan ke kode klien.
 * - Otomatis melewati berkas yang sudah ada (bisa dilanjutkan bila terhenti).
 * - Gunakan flag --regenerate-flagged untuk membuat ulang gambar berstatus "perlu-cek-guru".
 */
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';

const MODEL_NAME = 'gemini-2.5-flash-image';
const GAYA_BAKU =
  'Clean child-friendly flat vector educational textbook illustration, bright cheerful colors, crisp clean outlines, pure white background for ink-saving printing, absolutely no text, no letters, no numbers, no watermarks.';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'src', 'data');
const KURIKULUM_PATH = path.join(DATA_DIR, 'kurikulum.json');
const REGENERATE_FLAGGED = process.argv.includes('--regenerate-flagged');

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error('Galat: GEMINI_API_KEY belum diatur. Jalankan: GEMINI_API_KEY="..." node scripts/generate-images.mjs');
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });
const kurikulum = JSON.parse(fs.readFileSync(KURIKULUM_PATH, 'utf8'));
const failed = [];

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function generateWithRetry(prompt, outPath, maxAttempts = 3) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `${GAYA_BAKU} Subject: ${prompt}`,
      });
      const parts = response.candidates?.[0]?.content?.parts || [];
      const imgPart = parts.find((p) => p.inlineData?.data);
      if (!imgPart) throw new Error('Model tidak mengembalikan data gambar.');
      const buffer = Buffer.from(imgPart.inlineData.data, 'base64');
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, buffer);
      return true;
    } catch (err) {
      console.warn(`  Percobaan ${attempt}/${maxAttempts} gagal: ${err.message}`);
      await sleep(1500 * attempt);
    }
  }
  return false;
}

for (const mapel of kurikulum.mapel) {
  for (const bab of mapel.bab) {
    for (const sub of bab.subBab) {
      const jsonPath = path.join(DATA_DIR, sub.file);
      if (!fs.existsSync(jsonPath)) continue;
      const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      let changed = false;

      for (const g of data.gambar || []) {
        const cleanRel = g.file.startsWith('/') ? g.file.slice(1) : g.file;
        const outPath = path.join(ROOT, cleanRel);
        const exists = fs.existsSync(outPath);

        if (exists && !(REGENERATE_FLAGGED && g.statusCek === 'perlu-cek-guru')) {
          console.log(`[LEWATI] ${g.file} sudah ada.`);
          continue;
        }

        console.log(`[BUAT  ] ${g.file} (${sub.id})...`);
        const ok = await generateWithRetry(g.prompt, outPath);
        if (ok) {
          g.model = MODEL_NAME;
          g.dibuatAI = true;
          g.statusCek = 'perlu-cek-guru';
          g.catatanCek = 'Baru dibuat/diregenerasi; mohon periksa akurasi visual oleh guru.';
          changed = true;
          console.log(`  -> Tersimpan di ${outPath}`);
        } else {
          failed.push({ subId: sub.id, file: g.file });
        }
        await sleep(1000);
      }

      if (changed) {
        fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2), 'utf8');
      }
    }
  }
}

if (failed.length > 0) {
  console.log('\nGambar yang gagal dibuat:', failed);
  process.exit(1);
}
console.log('\nSelesai memproses semua gambar.');
