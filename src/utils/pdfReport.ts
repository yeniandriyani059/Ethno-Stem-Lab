import { jsPDF } from 'jspdf';
import { BADGES, LAB_IDENTITY, MISSIONS } from '../data/curriculum';
import type { LabState } from '../types/lab';
import { computeBadgeUnlocks } from './labLogic';
import { summarizeSampleTrials } from './soundAnalyzerLogic';

const C_GREEN: [number, number, number] = [20, 66, 41];
const C_GREEN_LIGHT: [number, number, number] = [234, 244, 236];
const C_GOLD: [number, number, number] = [217, 155, 38];
const C_CREAM: [number, number, number] = [252, 247, 235];
const C_TEXT: [number, number, number] = [22, 51, 33];
const C_MUTED: [number, number, number] = [88, 108, 94];

function createCrestDataUrl(): string | null {
  if (typeof document === 'undefined') return null;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.beginPath();
    ctx.arc(64, 64, 60, 0, Math.PI * 2);
    ctx.fillStyle = '#144229';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#D99B26';
    ctx.stroke();

    const heights = [62, 54, 46, 38, 30];
    heights.forEach((h, i) => {
      const x = 34 + i * 13;
      const y = 92 - h;
      ctx.fillStyle = '#F3C45B';
      ctx.fillRect(x, y, 9, h);
    });

    ctx.fillStyle = '#FCF7EB';
    ctx.fillRect(28, 34, 72, 6);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

export function buildLearningReportPdfDoc(state: LabState): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = 16;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 20) {
      doc.addPage();
      y = 18;
    }
  };

  const drawSectionHeader = (title: string) => {
    ensureSpace(14);
    doc.setFillColor(...C_GREEN);
    doc.roundedRect(margin, y, contentWidth, 8.5, 1.5, 1.5, 'F');
    doc.setFillColor(...C_GOLD);
    doc.rect(margin, y, 2.8, 8.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(252, 247, 235);
    doc.text(title, margin + 6, y + 5.7);
    y += 12;
  };

  const drawKeyValueRow = (label: string, value: string, xStart: number, width: number) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...C_MUTED);
    doc.text(label, xStart, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...C_TEXT);
    const wrapped = doc.splitTextToSize(value || 'Belum dikerjakan', width - 2);
    doc.text(wrapped, xStart, y + 4.3);
    return Math.max(9, wrapped.length * 4.5 + 4);
  };

  // === HEADER UTAMA HALAMAN 1 ===
  doc.setFillColor(...C_GREEN);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(...C_GOLD);
  doc.rect(0, 34, pageWidth, 1.6, 'F');

  const crestUrl = createCrestDataUrl();
  if (crestUrl) {
    doc.addImage(crestUrl, 'PNG', margin, 5, 23, 23);
  }

  const titleX = crestUrl ? margin + 28 : margin;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(252, 247, 235);
  doc.text('LAPORAN BELAJAR & EKSPERIMEN SISWA', titleX, 13.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(243, 196, 91);
  doc.text(`${LAB_IDENTITY.appName} — ${LAB_IDENTITY.tagline}`, titleX, 20.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(232, 223, 200);
  doc.text(
    `Tanggal Cetak: ${new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })}   •   ${LAB_IDENTITY.subject}`,
    titleX,
    27,
  );

  y = 43;

  // === 1. IDENTITAS SISWA, KELOMPOK & PENGEMBANG ===
  drawSectionHeader('1. Identitas Penjelajah & Informasi Program');

  doc.setFillColor(...C_CREAM);
  doc.setDrawColor(...C_GOLD);
  doc.roundedRect(margin, y, contentWidth, 32, 2, 2, 'FD');

  y += 5;
  const colW = contentWidth / 2 - 4;
  drawKeyValueRow('Nama Siswa', state.profile.name.trim() || 'Belum diisi', margin + 4, colW);
  drawKeyValueRow('Kelompok', state.profile.groupName?.trim() || 'Belum diisi', margin + colW + 8, colW);
  y += 10.5;
  drawKeyValueRow('Kelas & Sekolah', `${state.profile.className || 'V'} • ${state.profile.school}`, margin + 4, colW);
  drawKeyValueRow('Guru Pembimbing', state.profile.teacher || LAB_IDENTITY.teacher, margin + colW + 8, colW);
  y += 10.5;
  drawKeyValueRow('Kepala Sekolah', state.profile.principal?.trim() || 'Belum diisi', margin + 4, colW);
  drawKeyValueRow('Pengembang Media', `${LAB_IDENTITY.teacher} (${LAB_IDENTITY.school})`, margin + colW + 8, colW);
  y += 12;

  // === 2. PROGRES TUJUH MISI ===
  drawSectionHeader(`2. Progres Tujuh Misi (${state.completedMissions.length}/7 Selesai)`);

  MISSIONS.forEach((m, idx) => {
    ensureSpace(8);
    const done = state.completedMissions.includes(m.id);
    if (idx % 2 === 0) {
      doc.setFillColor(...C_GREEN_LIGHT);
      doc.rect(margin, y - 4, contentWidth, 6.5, 'F');
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(...C_TEXT);
    doc.text(`Misi ${m.order}: ${m.mapTitle}`, margin + 3, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    doc.setTextColor(...C_MUTED);
    doc.text(m.indonesianTitle, margin + 48, y);

    doc.setFont('helvetica', 'bold');
    if (done) {
      doc.setTextColor(20, 100, 56);
      doc.text('Selesai', pageWidth - margin - 3, y, { align: 'right' });
    } else {
      doc.setTextColor(150, 75, 25);
      doc.text('Belum dikerjakan', pageWidth - margin - 3, y, { align: 'right' });
    }
    y += 6.5;
  });
  y += 4;

  // === 3. HASIL ASESMEN AWAL & AKHIR ===
  drawSectionHeader('3. Hasil Asesmen Awal & Asesmen Akhir');
  ensureSpace(24);
  const halfBox = (contentWidth - 5) / 2;

  const drawAssessmentCard = (title: string, res: LabState['preTest'], xBox: number) => {
    doc.setFillColor(...C_CREAM);
    doc.setDrawColor(...C_GOLD);
    doc.roundedRect(xBox, y, halfBox, 22, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...C_GREEN);
    doc.text(title, xBox + 3.5, y + 5.5);

    if (!res) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(150, 75, 25);
      doc.text('Belum dikerjakan', xBox + 3.5, y + 12.5);
    } else {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(...C_TEXT);
      doc.text(`Skor: ${res.score}/${res.total} (${res.percentage}%)`, xBox + 3.5, y + 12);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...C_MUTED);
      const fb = doc.splitTextToSize(res.feedbackSummary, halfBox - 7);
      doc.text(fb.slice(0, 2), xBox + 3.5, y + 16.5);
    }
  };

  drawAssessmentCard('Asesmen Awal (Diagnostik)', state.preTest, margin);
  drawAssessmentCard('Asesmen Akhir (Sumatif)', state.postTest, margin + halfBox + 5);
  y += 28;

  // === 4. HASIL RANCANGAN CALUNG (MISI 4 & MISI 5) ===
  drawSectionHeader('4. Hasil Rancangan & Perakitan Calung');
  ensureSpace(26);
  const designDone =
    state.completedMissions.includes('design') ||
    state.designPlan.hypothesis.trim().length > 0;
  const createDone =
    state.completedMissions.includes('create') ||
    state.workshopSlots.some((s) => s !== null);

  if (!designDone && !createDone) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9.5);
    doc.setTextColor(150, 75, 25);
    doc.text('Belum dikerjakan', margin + 2, y);
    y += 8;
  } else {
    doc.setFillColor(...C_CREAM);
    doc.setDrawColor(...C_GOLD);
    doc.roundedRect(margin, y, contentWidth, 25, 1.5, 1.5, 'FD');
    y += 5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...C_TEXT);
    doc.text(`Prototipe: ${state.designPlan.prototypeName}`, margin + 3.5, y);
    y += 4.8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(
      `Bahan: ${state.designPlan.bambooType}  |  Rangka: ${state.designPlan.frameMaterial}`,
      margin + 3.5,
      y,
    );
    y += 4.8;
    doc.text(
      `Target Panjang 5 Bilah (cm): ${state.designPlan.targetLengthsCm.join(' - ')} cm   |   Perakitan 3D: ${
        state.workshopSlots.filter(Boolean).length
      }/5 bilah`,
      margin + 3.5,
      y,
    );
    y += 4.8;
    const hip = state.designPlan.hypothesis.trim() || 'Belum diisi';
    const hipLine = doc.splitTextToSize(`Hipotesis: ${hip}`, contentWidth - 7);
    doc.text(hipLine.slice(0, 2), margin + 3.5, y);
    y += 9;
  }

  // === 5. EKSPERIMEN VIRTUAL 3D (SIMULASI LAB MAYA — MISI 3) ===
  drawSectionHeader('5. Eksperimen Virtual 3D (Simulasi Lab Maya — Bukan Pengukuran Misi 6)');
  if (state.investigationTrials.length === 0) {
    ensureSpace(10);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9.5);
    doc.setTextColor(150, 75, 25);
    doc.text('Belum dikerjakan (Belum ada percobaan virtual yang dicatat pada Misi 3).', margin + 2, y);
    y += 9;
  } else {
    ensureSpace(18);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(...C_MUTED);
    doc.text(
      'Catatan: Data di bawah adalah hasil Simulasi Virtual 3D (Misi 3), berbeda dari Pengukuran Mikrofon Nyata (Misi 6).',
      margin,
      y,
    );
    y += 5;

    const sortedTrials = [...state.investigationTrials]
      .map((tr, idx) => ({ tr, order: tr.trialNumber ?? idx + 1 }))
      .sort((a, b) => a.order - b.order)
      .slice(0, 10);

    // Header tabel ringkas
    doc.setFillColor(...C_GREEN);
    doc.rect(margin, y - 3.8, contentWidth, 6.2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(252, 247, 235);
    doc.text('No', margin + 2, y);
    doc.text('Bilah', margin + 12, y);
    doc.text('Ukuran Bambu (P / D / T)', margin + 44, y);
    doc.text('Frekuensi Simulasi', margin + 96, y);
    doc.text('Catatan Siswa', margin + 132, y);
    y += 6.2;

    sortedTrials.forEach(({ tr, order }, i) => {
      ensureSpace(7);
      if (i % 2 === 0) {
        doc.setFillColor(...C_GREEN_LIGHT);
        doc.rect(margin, y - 3.8, contentWidth, 6.2, 'F');
      }
      const slatText = tr.slatNumber ? `Bilah ${tr.slatNumber}` : tr.slatLabel.slice(0, 14);
      const noteShort = (tr.note || '-').slice(0, 32);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      doc.setTextColor(...C_TEXT);
      doc.text(`#${order}`, margin + 2, y);
      doc.text(slatText, margin + 12, y);

      doc.setFont('helvetica', 'normal');
      doc.text(
        `${tr.lengthCm} cm / ${tr.diameterCm.toFixed(1)} cm / ${tr.wallThicknessMm.toFixed(1)} mm`,
        margin + 44,
        y,
      );

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(154, 91, 19);
      doc.text(`${tr.illustrativeHz} Hz`, margin + 96, y);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...C_TEXT);
      doc.text(noteShort, margin + 132, y);
      y += 6.2;
    });

    // Grafik Ringkas Frekuensi Simulasi Virtual 3D
    ensureSpace(44);
    y += 3;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(...C_GREEN);
    doc.text('Grafik Frekuensi Simulasi Virtual 3D', margin, y);
    y += 3;

    const vChartX = margin;
    const vChartY = y;
    const vChartW = contentWidth;
    const vChartH = 32;
    doc.setFillColor(250, 248, 242);
    doc.setDrawColor(...C_GOLD);
    doc.roundedRect(vChartX, vChartY, vChartW, vChartH, 1.5, 1.5, 'FD');

    const chartTrials = sortedTrials.slice(0, 6);
    const maxSimHz = Math.max(
      400,
      ...chartTrials.map(({ tr }) => tr.illustrativeHz * 1.18),
    );
    const slotW = (vChartW - 18) / Math.max(1, chartTrials.length);

    chartTrials.forEach(({ tr, order }, idx) => {
      const barMaxH = vChartH - 13;
      const barH = Math.max(2, (tr.illustrativeHz / maxSimHz) * barMaxH);
      const bx = vChartX + 12 + idx * slotW + slotW * 0.22;
      const bw = Math.min(18, slotW * 0.56);
      const by = vChartY + vChartH - 7 - barH;

      doc.setFillColor(...C_GOLD);
      doc.rect(bx, by, bw, barH, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(...C_TEXT);
      doc.text(`${tr.illustrativeHz} Hz`, bx + bw / 2, by - 1.2, { align: 'center' });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.8);
      doc.text(`#${order} B${tr.slatNumber ?? 1}`, bx + bw / 2, vChartY + vChartH - 2, {
        align: 'center',
      });
    });

    y = vChartY + vChartH + 6;
  }

  // === 6. DATA PENGUKURAN BUNYI NYATA (BAMBOO SOUND ANALYZER — MISI 6) ===
  drawSectionHeader('6. Data Pengukuran Bunyi Nyata (Bamboo Sound Analyzer)');
  const summaries = summarizeSampleTrials(state.micTrials);

  if (state.micTrials.length === 0) {
    ensureSpace(10);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9.5);
    doc.setTextColor(150, 75, 25);
    doc.text('Belum dikerjakan (Belum ada pengukuran nyata yang disimpan pada Misi 6).', margin + 2, y);
    y += 9;
  } else {
    // Tabel Ringkasan & Median per Sampel
    summaries.forEach((sum, idx) => {
      ensureSpace(14);
      if (idx % 2 === 0) {
        doc.setFillColor(...C_CREAM);
        doc.rect(margin, y - 3.8, contentWidth, 11.5, 'F');
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(...C_GREEN);
      doc.text(`${sum.sampleLabel} (${sum.trials.length} pengulangan)`, margin + 2, y);
      doc.text(`Median: ${sum.medianHz} Hz`, pageWidth - margin - 2, y, { align: 'right' });

      y += 4.6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(...C_MUTED);
      const dims = [
        sum.lengthCm ? `P: ${sum.lengthCm} cm` : null,
        sum.diameterCm ? `D: ${sum.diameterCm} cm` : null,
        sum.wallThicknessMm ? `Tebal: ${sum.wallThicknessMm} mm` : null,
      ]
        .filter(Boolean)
        .join(' | ');
      const trialHzList = sum.trials
        .map((t, n) => `U${n + 1}: ${t.dominantHz ?? t.peakSpectrumHz} Hz`)
        .join(', ');
      doc.text(`${dims ? dims + '  •  ' : ''}${trialHzList}`, margin + 2, y);
      y += 7;
    });

    // Grafik Perbandingan Hasil Pengukuran Nyata
    ensureSpace(46);
    y += 2;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...C_GREEN);
    doc.text('Grafik Perbandingan Median Frekuensi Dominan (Pengukuran Nyata)', margin, y);
    y += 3;

    const chartX = margin;
    const chartY = y;
    const chartW = contentWidth;
    const chartH = 34;
    doc.setFillColor(250, 248, 242);
    doc.setDrawColor(...C_GOLD);
    doc.roundedRect(chartX, chartY, chartW, chartH, 1.5, 1.5, 'FD');

    const chartSamples = summaries.slice(0, 6);
    const maxHz = Math.max(400, ...chartSamples.map((s) => s.medianHz * 1.15));
    const slotW = (chartW - 18) / Math.max(1, chartSamples.length);

    chartSamples.forEach((s, idx) => {
      const barMaxH = chartH - 13;
      const barH = Math.max(2, (s.medianHz / maxHz) * barMaxH);
      const bx = chartX + 12 + idx * slotW + slotW * 0.2;
      const bw = Math.min(18, slotW * 0.6);
      const by = chartY + chartH - 7 - barH;

      doc.setFillColor(...C_GREEN);
      doc.rect(bx, by, bw, barH, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(...C_TEXT);
      doc.text(`${s.medianHz} Hz`, bx + bw / 2, by - 1.2, { align: 'center' });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.8);
      const shortName = s.sampleLabel.replace(/\s*\(.*?\)/g, '').slice(0, 12);
      doc.text(shortName, bx + bw / 2, chartY + chartH - 2.2, { align: 'center' });
    });

    y = chartY + chartH + 6;
  }

  // === 7. LENCANA YANG DIPEROLEH ===
  const unlockedIds = computeBadgeUnlocks(state);
  drawSectionHeader(`7. Lencana Pencapaian (${unlockedIds.length}/${BADGES.length} Diperoleh)`);
  ensureSpace(22);

  const badgeColW = contentWidth / 3;
  BADGES.forEach((b, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    if (col === 0) ensureSpace(8);
    const bx = margin + col * badgeColW;
    const by = y + row * 6.5;
    const unlocked = unlockedIds.includes(b.id);
    doc.setFont('helvetica', unlocked ? 'bold' : 'normal');
    doc.setFontSize(8.2);
    if (unlocked) {
      doc.setTextColor(20, 100, 56);
      doc.text(`[v] ${b.title}`, bx + 1, by);
    } else {
      doc.setTextColor(...C_MUTED);
      doc.text(`[ ] ${b.title}`, bx + 1, by);
    }
  });
  y += Math.ceil(BADGES.length / 3) * 6.5 + 4;

  // === 8. REFLEKSI & JURNAL SISWA ===
  drawSectionHeader('8. Jurnal & Refleksi Siswa');
  const reflections: { title: string; content: string; date: string }[] = state.journalEntries.map(
    (j) => ({
      title: j.title,
      content: j.content,
      date: j.createdAt,
    }),
  );
  if (state.preservationPlan.culturalMessage.trim()) {
    reflections.push({
      title: `Komitmen Pelestarian: ${state.preservationPlan.pledgeTitle || 'Misi 7'}`,
      content: state.preservationPlan.culturalMessage.trim(),
      date: state.preservationPlan.committedAt || '',
    });
  }

  if (reflections.length === 0) {
    ensureSpace(10);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9.5);
    doc.setTextColor(150, 75, 25);
    doc.text('Belum dikerjakan (Belum ada catatan jurnal atau refleksi siswa).', margin + 2, y);
    y += 8;
  } else {
    reflections.slice(0, 8).forEach((r) => {
      const lines = doc.splitTextToSize(r.content, contentWidth - 8);
      const boxH = 8 + lines.length * 4.2;
      ensureSpace(boxH + 3);
      doc.setFillColor(...C_CREAM);
      doc.setDrawColor(...C_GOLD);
      doc.roundedRect(margin, y, contentWidth, boxH, 1.5, 1.5, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(...C_GREEN);
      doc.text(r.title, margin + 3.5, y + 4.8);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...C_TEXT);
      doc.text(lines, margin + 3.5, y + 9.2);
      y += boxH + 3;
    });
  }

  // === FOOTER & NOMOR HALAMAN A4 ===
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(...C_GOLD);
    doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...C_MUTED);
    doc.text(
      `ETHNO STEM LAB • ${LAB_IDENTITY.school} • Laporan Belajar Siswa`,
      margin,
      pageHeight - 8.5,
    );
    doc.setFont('helvetica', 'bold');
    doc.text(`Halaman ${p} dari ${totalPages}`, pageWidth - margin, pageHeight - 8.5, {
      align: 'right',
    });
  }

  return doc;
}

export function downloadLearningReportPdf(state: LabState): void {
  const doc = buildLearningReportPdfDoc(state);
  const slug = (state.profile.name || 'siswa')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  doc.save(`laporan-belajar-${slug || 'siswa'}-ethno-stem-lab.pdf`);
}
