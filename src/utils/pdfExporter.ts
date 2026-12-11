import { jsPDF } from 'jspdf';
import { APP_CONFIG } from '../config/appConfig';
import type { ExamResultLog, SubBabData } from '../types/curriculum';

export type PrintDocumentKind = 'paket' | 'materi' | 'pg' | 'uraian' | 'laporan';

interface LoadedAsset {
  dataUrl: string;
  width: number;
  height: number;
}

function cleanPdfText(input: string): string {
  return String(input || '')
    .replace(/\u2192/g, '->')
    .replace(/\u2190/g, '<-')
    .replace(/\u2264/g, '<=')
    .replace(/\u2265/g, '>=')
    .replace(/\u00b7/g, '|')
    .replace(/\u201c|\u201d/g, '"')
    .replace(/\u2018|\u2019/g, "'")
    .replace(/\u2013|\u2014/g, '-')
    .replace(/\u2713/g, 'v')
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, ' ');
}

async function loadImageAsDataUrl(url: string, opacity = 1): Promise<LoadedAsset | null> {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || 400;
    canvas.height = img.naturalHeight || 400;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = opacity;
    ctx.drawImage(img, 0, 0);
    return {
      dataUrl: canvas.toDataURL('image/jpeg', 0.88),
      width: canvas.width,
      height: canvas.height,
    };
  } catch {
    return null;
  }
}

export async function exportPrintDocumentToPdf(options: {
  jenis: PrintDocumentKind;
  docs: SubBabData[];
  examLogs: ExamResultLog[];
  includeKunci: boolean;
  includeSampul: boolean;
  includeTulisUlang: boolean;
}): Promise<string> {
  const { jenis, docs, examLogs, includeKunci, includeSampul, includeTulisUlang } = options;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageW = 210;
  const pageH = 297;
  const marginL = 20;
  const marginR = 15;
  const marginT = 22;
  const marginB = 20;
  const contentW = pageW - marginL - marginR; // 175 mm
  const maxY = pageH - marginB;

  const logoAsset = await loadImageAsDataUrl(APP_CONFIG.LOGO_PATH, 1);
  const watermarkAsset = await loadImageAsDataUrl(APP_CONFIG.LOGO_PATH, 0.09);

  let y = marginT;

  const stampPageBranding = () => {
    // Faint anti-plagiarism watermark logo + text in the center of EVERY page
    if (watermarkAsset) {
      const wmSize = 85;
      pdf.addImage(
        watermarkAsset.dataUrl,
        'JPEG',
        (pageW - wmSize) / 2,
        (pageH - wmSize) / 2,
        wmSize,
        wmSize
      );
    }
    pdf.setTextColor(215, 215, 215);
    pdf.setFont('times', 'bold');
    pdf.setFontSize(14);
    pdf.text(
      cleanPdfText('MAUPINTAR BIMBINGAN BELAJAR - HAK CIPTA TERLINDUNGI'),
      pageW / 2,
      pageH / 2 + 52,
      { align: 'center' }
    );

    // Top small kop logo stamp (anti-plagiarism on every page)
    if (logoAsset) {
      pdf.addImage(logoAsset.dataUrl, 'JPEG', marginL, 7, 10, 10);
    }
    pdf.setTextColor(70, 70, 70);
    pdf.setFont('times', 'bold');
    pdf.setFontSize(8.5);
    pdf.text(
      cleanPdfText(`${APP_CONFIG.NAMA_BIMBEL} | ${APP_CONFIG.SLOGAN_BIMBEL}`),
      marginL + 12,
      11.5
    );
    pdf.setFont('times', 'normal');
    pdf.setFontSize(8);
    pdf.text(
      cleanPdfText(`${APP_CONFIG.JENJANG} - ${APP_CONFIG.WILAYAH}`),
      marginL + 12,
      15.5
    );
    pdf.setDrawColor(120, 120, 120);
    pdf.setLineWidth(0.25);
    pdf.line(marginL, 18, pageW - marginR, 18);

    // Bottom copyright footer
    pdf.setFont('times', 'italic');
    pdf.setFontSize(8);
    pdf.setTextColor(90, 90, 90);
    pdf.text(
      cleanPdfText(
        `(c) ${APP_CONFIG.NAMA_BIMBEL} - Dilarang memplagiasi atau memperbanyak tanpa izin.`
      ),
      marginL,
      pageH - 10
    );
    const pageNum = pdf.getNumberOfPages();
    pdf.text(`Hal. ${pageNum}`, pageW - marginR, pageH - 10, { align: 'right' });

    // Restore default black Times New Roman 11 pt
    pdf.setTextColor(0, 0, 0);
    pdf.setFont('times', 'normal');
    pdf.setFontSize(11);
  };

  const startNewPage = () => {
    pdf.addPage();
    stampPageBranding();
    y = marginT;
  };

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > maxY) {
      startNewPage();
    }
  };

  const writeWrapped = (
    text: string,
    opts?: {
      fontSize?: number;
      bold?: boolean;
      italic?: boolean;
      indent?: number;
      gapAfter?: number;
      lineHeight?: number;
      align?: 'left' | 'center';
    }
  ) => {
    const fontSize = opts?.fontSize ?? 11;
    const style = opts?.bold && opts?.italic ? 'bolditalic' : opts?.bold ? 'bold' : opts?.italic ? 'italic' : 'normal';
    const indent = opts?.indent ?? 0;
    const lineHeight = opts?.lineHeight ?? fontSize * 0.44;
    const gapAfter = opts?.gapAfter ?? 2;

    pdf.setFont('times', style);
    pdf.setFontSize(fontSize);
    pdf.setTextColor(0, 0, 0);

    const lines = pdf.splitTextToSize(cleanPdfText(text), contentW - indent) as string[];
    for (const line of lines) {
      ensureSpace(lineHeight + 1);
      if (opts?.align === 'center') {
        pdf.text(line, pageW / 2, y + lineHeight * 0.75, { align: 'center' });
      } else {
        pdf.text(line, marginL + indent, y + lineHeight * 0.75);
      }
      y += lineHeight;
    }
    y += gapAfter;
  };

  const writeHeading = (title: string, subtitle?: string) => {
    ensureSpace(16);
    writeWrapped(title, { fontSize: 13, bold: true, gapAfter: subtitle ? 1 : 2 });
    if (subtitle) {
      writeWrapped(subtitle, { fontSize: 10.5, bold: true, gapAfter: 2 });
    }
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.5);
    pdf.line(marginL, y, pageW - marginR, y);
    y += 4;
  };

  const writeSimpleBox = (title: string, lines: string[], boldBody = false) => {
    pdf.setFont('times', 'normal');
    pdf.setFontSize(11);
    const wrappedBlocks = lines.map((l) => pdf.splitTextToSize(cleanPdfText(l), contentW - 8) as string[]);
    const totalLines = wrappedBlocks.reduce((acc, arr) => acc + arr.length, 0);
    const boxH = 8 + totalLines * 4.7 + 3;
    ensureSpace(Math.min(boxH, 55));

    const startY = y;
    pdf.setFillColor(248, 248, 248);
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.35);

    // Measure if fits on current page; if too tall, just write with left border bar
    if (startY + boxH <= maxY) {
      pdf.rect(marginL, startY, contentW, boxH, 'FD');
      y += 4.5;
      pdf.setFont('times', 'bold');
      pdf.setFontSize(11);
      pdf.text(cleanPdfText(title), marginL + 4, y);
      y += 5;
      pdf.setFont('times', boldBody ? 'bold' : 'normal');
      for (const block of wrappedBlocks) {
        for (const l of block) {
          pdf.text(l, marginL + 4, y);
          y += 4.7;
        }
      }
      y = startY + boxH + 4;
    } else {
      writeWrapped(title, { bold: true, gapAfter: 1 });
      for (const l of lines) {
        writeWrapped(l, { bold: boldBody, indent: 3, gapAfter: 1.5 });
      }
      y += 2;
    }
  };

  // Stamp first page
  stampPageBranding();

  if (jenis === 'laporan') {
    writeHeading(
      'LAPORAN HASIL UJIAN PILIHAN GANDA (MODE UJIAN AMAN)',
      `${APP_CONFIG.NAMA_APLIKASI} - ${APP_CONFIG.NAMA_BIMBEL}`
    );
    if (examLogs.length === 0) {
      writeWrapped('Belum ada riwayat ujian yang tersimpan pada perangkat ini.');
    } else {
      examLogs.forEach((l, i) => {
        writeWrapped(
          `${i + 1}. ${l.namaSiswa} (${l.kelasSiswa}) | ${l.mapelNama} Bab ${l.babNo}: ${l.subBabJudul} | Skor: ${l.skor} (${l.benar}/${l.total}) | Pelanggaran: ${l.jumlahPelanggaran} | ${l.status} (${l.tanggal})`,
          { gapAfter: 2.5 }
        );
      });
    }
  } else {
    for (let dIdx = 0; dIdx < docs.length; dIdx++) {
      const doc = docs[dIdx];
      if (dIdx > 0) startNewPage();

      // Sampul Bab
      if (jenis === 'paket' && includeSampul) {
        const boxTop = y + 4;
        pdf.setDrawColor(0, 0, 0);
        pdf.setLineWidth(0.6);
        pdf.rect(marginL, boxTop, contentW, 130);
        y = boxTop + 10;
        if (logoAsset) {
          pdf.addImage(logoAsset.dataUrl, 'JPEG', (pageW - 26) / 2, y, 26, 26);
          y += 31;
        }
        writeWrapped(APP_CONFIG.NAMA_BIMBEL.toUpperCase(), { fontSize: 12, bold: true, align: 'center', gapAfter: 1 });
        writeWrapped(`${APP_CONFIG.NAMA_APLIKASI} | ${APP_CONFIG.JENJANG} | ${APP_CONFIG.KURIKULUM}`, {
          fontSize: 10,
          align: 'center',
          gapAfter: 6,
        });
        writeWrapped('PAKET BELAJAR HAFALAN (MODUL PENDAMPING + SOAL URAIAN)', {
          fontSize: 13,
          bold: true,
          align: 'center',
          gapAfter: 3,
        });
        writeWrapped(`${doc.mapel} - Bab ${doc.babNo}: ${doc.babJudul}`, {
          fontSize: 12,
          bold: true,
          align: 'center',
          gapAfter: 2,
        });
        writeWrapped(`Sub Bab ${doc.babNo}.${doc.subBabNo}: ${doc.subBabJudul}`, {
          fontSize: 11,
          bold: true,
          align: 'center',
          gapAfter: 10,
        });
        writeWrapped('Nama Siswa      : ...........................................................................', { indent: 25, gapAfter: 3 });
        writeWrapped('Kelas / Sekolah : ...........................................................................', { indent: 25, gapAfter: 3 });
        writeWrapped('Tanggal Belajar : ...........................................................................', { indent: 25, gapAfter: 8 });
        writeWrapped('Metode: Baca -> Hafalkan Kotak Hafalkan -> Tutup Materi -> Tulis Ulang di Soal Uraian.', {
          fontSize: 9.5,
          italic: true,
          align: 'center',
          gapAfter: 2,
        });
        startNewPage();
      }

      // Materi Section
      if (jenis === 'materi' || jenis === 'paket') {
        writeHeading(
          `${doc.mapel} - Bab ${doc.babNo}: ${doc.babJudul}`,
          `Sub Bab ${doc.babNo}.${doc.subBabNo}: ${doc.subBabJudul}`
        );

        writeSimpleBox('Tujuan Pembelajaran (CP & ATP)', [
          `CP: ${doc.cp.join(' ')}`,
          ...doc.atp.map((a, idx) => `${idx + 1}. ${a}`),
        ]);

        writeSimpleBox('Pengertian & Contoh Nyata', [
          doc.pengertian,
          'Contoh Nyata:',
          ...doc.contohNyata.map((c) => `- ${c}`),
        ]);

        // Load & embed chapter illustration if present
        for (const g of doc.gambar) {
          const imgAsset = await loadImageAsDataUrl(g.file, 1);
          if (imgAsset) {
            const imgW = 90;
            const imgH = (imgAsset.height / imgAsset.width) * imgW;
            ensureSpace(imgH + 10);
            pdf.addImage(imgAsset.dataUrl, 'JPEG', (pageW - imgW) / 2, y, imgW, imgH);
            y += imgH + 3;
            writeWrapped(g.caption, { fontSize: 9.5, italic: true, align: 'center', gapAfter: 4 });
          }
        }

        // Materi Blocks
        for (const blk of doc.materi) {
          if (blk.tipe === 'subjudul' && (blk.isi || blk.judul)) {
            writeWrapped(blk.isi || blk.judul || '', { fontSize: 12, bold: true, gapAfter: 1.5 });
          } else if (blk.tipe === 'paragraf' && blk.isi) {
            writeWrapped(blk.isi, { gapAfter: 2 });
          } else if (blk.tipe === 'daftar') {
            if (blk.judul) writeWrapped(blk.judul, { bold: true, gapAfter: 1 });
            for (const it of blk.items || []) {
              writeWrapped(`- ${it}`, { indent: 4, gapAfter: 1 });
            }
            y += 1.5;
          } else if (blk.tipe === 'tabel') {
            if (blk.judul) writeWrapped(blk.judul, { bold: true, gapAfter: 1 });
            if (blk.header && blk.header.length > 0) {
              writeWrapped(blk.header.join('  |  '), { bold: true, indent: 2, gapAfter: 1 });
            }
            for (const r of blk.rows || []) {
              writeWrapped(r.join('  |  '), { indent: 2, gapAfter: 1 });
            }
            y += 2;
          } else if ((blk.tipe === 'kotakFakta' || blk.tipe === 'rumus') && blk.isi) {
            writeSimpleBox(blk.judul || 'Info Penting', [blk.isi]);
          } else if (blk.tipe === 'dialog' && blk.barisDialog) {
            writeSimpleBox(
              blk.judul || 'Percakapan',
              blk.barisDialog.map((d) => `${d.tokoh}: "${d.teks}"`)
            );
          } else if (blk.tipe === 'visualMatematika') {
            const visualNotes: Record<string, string[]> = {
              pecahan: [
                'Setengah (1/2): 1 benda utuh dibagi menjadi 2 bagian yang sama besar.',
                'Seperempat (1/4): 1 benda utuh dibagi menjadi 4 bagian yang sama besar.',
                'Perbandingan: Bagian 1/2 lebih besar daripada bagian 1/4 pada benda yang sama.',
              ],
              jam: [
                'Jarum pendek menunjukkan JAM; jarum panjang menunjukkan MENIT.',
                'Pukul tepat (misal 07.00): jarum pendek di angka 7, jarum panjang tepat di angka 12.',
                'Setengah jam (misal 07.30): jarum panjang di angka 6, jarum pendek di tengah antara 7 dan 8.',
              ],
              nilaiTempat: [
                '1 batang balok puluhan = 10 kubus satuan.',
                'Contoh bilangan 34: 3 puluhan (30) + 4 satuan (4).',
                'Contoh bilangan 52: 5 puluhan (50) + 2 satuan (2).',
              ],
              diagram: [
                'Diagram Turus: setiap 4 garis tegak lalu 1 garis miring = 1 ikat bernilai 5.',
                'Diagram Gambar (Piktogram): setiap gambar/simbol mewakili banyak benda sesuai keterangan.',
                'Selisih data = banyak data terbanyak dikurangi banyak data lebih sedikit.',
              ],
            };
            writeSimpleBox(
              `Diagram Matematika: ${blk.judul || blk.visualJenis || 'Visual Konsep'}`,
              visualNotes[blk.visualJenis || ''] || [blk.isi || 'Lihat diagram visual di aplikasi interaktif atau cetakan browser.']
            );
          }
        }

        // Kotak Hafalkan
        writeSimpleBox(
          'HAFALKAN! (Poin Inti)',
          doc.hafalkan.map((h, i) => `${i + 1}. ${h}`),
          true
        );

        // Kosakata
        writeWrapped('Kata Kunci / Kosakata Penting', { fontSize: 11.5, bold: true, gapAfter: 1.5 });
        for (const k of doc.kosakata) {
          writeWrapped(`${k.istilah}: ${k.arti} (Contoh: ${k.contohKalimat})`, { indent: 3, gapAfter: 1.5 });
        }

        // Rangkuman & Sumber
        writeSimpleBox('Rangkuman', doc.rangkuman.map((r) => `- ${r}`));
        writeWrapped(
          `Sumber: ${doc.sumber.map((s) => `${s.judul} (${s.penerbit}, ${s.tahun}, ${s.halaman})`).join('; ')}. ${doc.modulPorong}.`,
          { fontSize: 9.5, italic: true, gapAfter: 4 }
        );
      }

      // Soal Pilihan Ganda
      if (jenis === 'pg') {
        writeHeading(
          `SOAL PILIHAN GANDA - ${doc.mapel.toUpperCase()}`,
          `Bab ${doc.babNo}: ${doc.babJudul} | Sub Bab ${doc.babNo}.${doc.subBabNo}: ${doc.subBabJudul}`
        );
        writeWrapped('Nama: .........................................   Kelas: ..........   Tanggal: .....................   Nilai: .........', {
          gapAfter: 2,
        });
        writeWrapped('Berilah tanda silang (X) pada huruf A, B, C, atau D untuk jawaban yang paling benar!', {
          italic: true,
          gapAfter: 4,
        });
        doc.pilgan.forEach((q, idx) => {
          ensureSpace(24);
          writeWrapped(`${idx + 1}. ${q.soal}`, { gapAfter: 1 });
          writeWrapped(`A. ${q.pilihan.A}`, { indent: 6, gapAfter: 0.5 });
          writeWrapped(`B. ${q.pilihan.B}`, { indent: 6, gapAfter: 0.5 });
          writeWrapped(`C. ${q.pilihan.C}`, { indent: 6, gapAfter: 0.5 });
          writeWrapped(`D. ${q.pilihan.D}`, { indent: 6, gapAfter: 3 });
        });
      }

      // Soal Uraian
      if (jenis === 'uraian' || jenis === 'paket') {
        if (jenis === 'paket') startNewPage();
        writeHeading(
          `SOAL URAIAN (TULIS ULANG) - ${doc.mapel.toUpperCase()}`,
          `Bab ${doc.babNo}: ${doc.babJudul} | Sub Bab ${doc.babNo}.${doc.subBabNo}: ${doc.subBabJudul}`
        );
        writeWrapped('Nama: .........................................   Kelas: ..........   Tanggal: .....................   Skor: ..... / 100', {
          gapAfter: 2,
        });
        writeWrapped('Tutuplah halaman materi, lalu jawablah pertanyaan berikut dengan rapi menggunakan kalimatmu sendiri!', {
          italic: true,
          gapAfter: 4,
        });

        doc.uraian.forEach((u, idx) => {
          const linesCount = u.jumlahGaris || 3;
          ensureSpace(12 + linesCount * 7);
          writeWrapped(`${idx + 1}. ${u.soal} (Skor: ${u.skor})`, { gapAfter: 2 });
          pdf.setDrawColor(80, 80, 80);
          pdf.setLineWidth(0.25);
          for (let l = 0; l < linesCount; l++) {
            y += 6.5;
            pdf.line(marginL + 5, y, pageW - marginR, y);
          }
          y += 4;
        });
      }

      // Lembar Kosong Tulis Ulang
      if (jenis === 'paket' && includeTulisUlang) {
        startNewPage();
        writeHeading(
          'LEMBAR TULIS ULANG MATERI HAFALAN',
          `${doc.mapel} | Bab ${doc.babNo}.${doc.subBabNo}: ${doc.subBabJudul}`
        );
        writeWrapped(`Kata Kunci Panduan: ${doc.kosakata.map((k) => k.istilah).join(' | ')}`, { bold: true, gapAfter: 2 });
        writeWrapped(
          'Tuliskan kembali pengertian, contoh nyata, dan poin-poin penting yang sudah kamu hafalkan tanpa melihat buku!',
          { italic: true, gapAfter: 4 }
        );
        pdf.setDrawColor(80, 80, 80);
        pdf.setLineWidth(0.25);
        for (let l = 0; l < 24; l++) {
          ensureSpace(8);
          y += 7.5;
          pdf.line(marginL, y, pageW - marginR, y);
        }
      }
    }

    // Kunci Jawaban Terpisah untuk Guru
    if (includeKunci && (jenis === 'pg' || jenis === 'uraian' || jenis === 'paket')) {
      startNewPage();
      writeHeading(
        'KUNCI JAWABAN & PEDOMAN PENSKORAN (KHUSUS GURU)',
        `${APP_CONFIG.NAMA_APLIKASI} | ${APP_CONFIG.NAMA_BIMBEL}`
      );
      for (const doc of docs) {
        writeWrapped(`${doc.mapel} - Bab ${doc.babNo}.${doc.subBabNo}: ${doc.subBabJudul}`, {
          fontSize: 12,
          bold: true,
          gapAfter: 2,
        });
        if (jenis === 'pg') {
          doc.pilgan.forEach((q, idx) => {
            writeWrapped(`${idx + 1}. Kunci: ${q.kunci} - ${q.pembahasan}`, { indent: 3, gapAfter: 1.5 });
          });
        } else {
          doc.uraian.forEach((u, idx) => {
            writeWrapped(`${idx + 1}. (Skor ${u.skor}) Kunci: ${u.kunci} | Pedoman: ${u.pedoman}`, {
              indent: 3,
              gapAfter: 2,
            });
          });
        }
        y += 4;
      }
    }
  }

  const label = docs.length === 1 ? docs[0].id : `${docs.length}-subbab`;
  const fileName = `MauPintar_Kelas2_${jenis}_${label}.pdf`;
  pdf.save(fileName);
  return fileName;
}
