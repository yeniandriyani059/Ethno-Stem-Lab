import type {
  AssessmentQuestion,
  AssessmentResult,
  BambooSlatSpec,
  InvestigationTrial,
  JournalEntry,
  LabState,
  PitchChangeOption,
} from '../types/lab';

export function formatPitchChangeLabel(choice?: PitchChangeOption): string {
  switch (choice) {
    case 'lebih_tinggi':
      return 'Lebih Tinggi';
    case 'lebih_rendah':
      return 'Lebih Rendah';
    case 'tetap_sama':
      return 'Tetap Sama';
    default:
      return '-';
  }
}

export function isInvestigationReadyToConclude(trials: InvestigationTrial[]): boolean {
  return trials.length >= 3;
}

export function buildInvestigationTrialRecord(params: {
  trialNumber: number;
  slatId: string;
  slatNumber: number;
  slatLabel: string;
  initialLengthCm: number;
  finalLengthCm: number;
  diameterCm: number;
  wallThicknessMm: number;
  initialHz: number;
  finalHz: number;
  prediction: PitchChangeOption;
  observation: PitchChangeOption;
}): InvestigationTrial {
  const id = `inv-${Date.now()}-${params.trialNumber}`;
  const timestamp = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const predLabel = formatPitchChangeLabel(params.prediction);
  const obsLabel = formatPitchChangeLabel(params.observation);

  return {
    id,
    timestamp,
    trialNumber: params.trialNumber,
    slatId: params.slatId,
    slatNumber: params.slatNumber,
    slatLabel: params.slatLabel,
    initialLengthCm: params.initialLengthCm,
    lengthCm: params.finalLengthCm,
    diameterCm: params.diameterCm,
    wallThicknessMm: params.wallThicknessMm,
    initialHz: params.initialHz,
    illustrativeHz: params.finalHz,
    prediction: params.prediction,
    observation: params.observation,
    note: `Prediksi: ${predLabel} | Pengamatan: ${obsLabel}`,
  };
}

export function buildInvestigationJournalEntry(trial: InvestigationTrial): JournalEntry {
  const num = trial.trialNumber ?? 1;
  const noteText = trial.note?.trim() || 'Pengamatan lab 3D';

  return {
    id: `inv-jrn-${trial.id}`,
    missionId: 'investigate',
    title: `Percobaan #${num} Lab Virtual 3D • ${trial.slatLabel}`,
    content: `[Simulasi Virtual 3D] Panjang: ${trial.lengthCm} cm • Diameter: ${trial.diameterCm.toFixed(1)} cm • Tebal: ${trial.wallThicknessMm.toFixed(1)} mm • Frekuensi simulasi: ${trial.illustrativeHz} Hz • Catatan: ${noteText}`,
    createdAt: trial.timestamp,
  };
}

/**
 * Menghitung frekuensi ilustratif (Hz) berdasarkan panjang, diameter, dan ketebalan bilah bambu.
 * Catatan penting: Nilai ini bersifat SIMULASI ILUSTRATIF untuk membantu siswa memahami tren
 * hubungan ukuran bilah terhadap tinggi-rendah nada, BUKAN hasil kalibrasi lab akustik nyata.
 */
export function computeIllustrativeHz(
  lengthCm: number,
  diameterCm: number,
  wallThicknessMm: number,
): number {
  const safeLen = Math.max(15, Math.min(80, lengthCm));
  const safeDia = Math.max(2, Math.min(10, diameterCm));
  const safeWall = Math.max(2, Math.min(12, wallThicknessMm));

  // Model akustik ilustratif: semakin pendek bilah -> frekuensi meningkat (~1/L^1.35),
  // diameter & dinding lebih tebal sedikit meningkatkan kekakuan/resonansi.
  const baseFactor = 220 * Math.pow(44 / safeLen, 1.35);
  const diameterFactor = 1 + (safeDia - 5.2) * 0.025;
  const wallFactor = 1 + (safeWall - 5.5) * 0.015;
  const raw = baseFactor * diameterFactor * wallFactor;
  return Math.round(raw * 10) / 10;
}

export function gradeAssessment(
  questions: AssessmentQuestion[],
  answers: Record<string, number>,
): AssessmentResult {
  let score = 0;
  for (const q of questions) {
    if (answers[q.id] === q.correctIndex) {
      score += 1;
    }
  }
  const total = questions.length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  let feedbackSummary = '';
  if (percentage >= 85) {
    feedbackSummary = 'Sangat baik! Pemahamanmu sudah sangat mantap.';
  } else if (percentage >= 60) {
    feedbackSummary = 'Bagus! Yuk lanjut belajar.';
  } else {
    feedbackSummary = 'Tetap semangat! Yuk lanjut belajar di Peta Misi.';
  }

  return {
    answers: { ...answers },
    score,
    total,
    percentage,
    completedAt: new Date().toISOString(),
    feedbackSummary,
  };
}

export function isAssemblyComplete(slots: (string | null)[]): boolean {
  return slots.length === 5 && slots.every((s) => typeof s === 'string' && s.length > 0);
}

export function checkSlatOrder(
  slots: (string | null)[],
  slats: BambooSlatSpec[],
): { isComplete: boolean; isOrderedLowToHigh: boolean } {
  const complete = isAssemblyComplete(slots);
  if (!complete) {
    return { isComplete: false, isOrderedLowToHigh: false };
  }
  const lengths = slots.map((id) => {
    const found = slats.find((s) => s.id === id);
    return found ? found.lengthCm : 0;
  });
  let ordered = true;
  for (let i = 0; i < lengths.length - 1; i++) {
    if (lengths[i] < lengths[i + 1]) {
      ordered = false;
      break;
    }
  }
  return { isComplete: true, isOrderedLowToHigh: ordered };
}

export const VALID_EXPLORE_INSTRUMENT_IDS = [
  'calung-banyumasan',
  'angklung',
  'kolintang',
  'sasando',
  'gong',
  'kendang',
] as const;

export function getValidVisitedExploreIds(visitedIds: string[]): string[] {
  const validSet = new Set<string>(VALID_EXPLORE_INSTRUMENT_IDS);
  const seen = new Set<string>();
  const result: string[] = [];
  for (const id of visitedIds) {
    if (validSet.has(id) && !seen.has(id)) {
      seen.add(id);
      result.push(id);
    }
  }
  return result;
}

export function isExploreMissionComplete(visitedIds: string[]): boolean {
  return getValidVisitedExploreIds(visitedIds).length >= VALID_EXPLORE_INSTRUMENT_IDS.length;
}

export function computeBadgeUnlocks(state: LabState): string[] {
  const unlocked: string[] = [];
  if (state.preTest) unlocked.push('badge-pretest');
  if (state.completedMissions.includes('discover')) unlocked.push('badge-discover');
  if (state.completedMissions.includes('explore')) unlocked.push('badge-explore');
  if (state.completedMissions.includes('investigate')) unlocked.push('badge-investigate');
  if (state.completedMissions.includes('design')) unlocked.push('badge-design');
  if (state.completedMissions.includes('create')) unlocked.push('badge-create');
  if (state.completedMissions.includes('analyze')) unlocked.push('badge-analyze');
  if (state.completedMissions.includes('preserve')) unlocked.push('badge-preserve');
  if (state.postTest) unlocked.push('badge-posttest');
  return unlocked;
}

export interface SpectrumAnalysisOutput {
  rms: number;
  signalDb: number;
  isWeakSignal: boolean;
  peakSpectrumHz: number;
  estimatedFundamentalHz: number;
}

/**
 * Menganalisis satu frame domain waktu & spektrum FFT dari mikrofon lokal.
 * Membedakan secara eksplisit:
 * - Level Sinyal (dBFS)
 * - Puncak Spektrum (Hz bin dengan energi maksimum)
 * - Estimasi Nada Dasar (Hz fundamental menggunakan autokorelasi domain waktu)
 */
export function analyzeSpectrumFrame(
  timeDomain: Float32Array,
  frequencyDb: Float32Array,
  sampleRate: number,
  fftSize: number,
): SpectrumAnalysisOutput {
  // 1. Hitung RMS & dBFS
  let sumSq = 0;
  for (let i = 0; i < timeDomain.length; i++) {
    const v = timeDomain[i];
    sumSq += v * v;
  }
  const rms = Math.sqrt(sumSq / Math.max(1, timeDomain.length));
  const rawDb = 20 * Math.log10(Math.max(rms, 1e-6));
  const signalDb = Math.max(-96, Math.round(rawDb * 10) / 10);
  const isWeakSignal = rms < 0.015; // ambang sinyal lemah (-36.5 dBFS)

  if (isWeakSignal) {
    return {
      rms,
      signalDb,
      isWeakSignal: true,
      peakSpectrumHz: 0,
      estimatedFundamentalHz: 0,
    };
  }

  // 2. Cari Puncak Spektrum (FFT bin dengan amplitudo dB tertinggi di rentang audio musik 60Hz - 3500Hz)
  const binHz = sampleRate / fftSize;
  const minBin = Math.max(1, Math.floor(60 / binHz));
  const maxBin = Math.min(frequencyDb.length - 1, Math.ceil(3500 / binHz));
  let bestBin = minBin;
  let bestDb = -Infinity;
  for (let b = minBin; b <= maxBin; b++) {
    if (frequencyDb[b] > bestDb) {
      bestDb = frequencyDb[b];
      bestBin = b;
    }
  }
  const peakSpectrumHz = Math.round(bestBin * binHz * 10) / 10;

  // 3. Estimasi Nada Dasar (Fundamental) via autokorelasi ternormalisasi (rentang 70Hz - 1200Hz)
  const minLag = Math.max(2, Math.floor(sampleRate / 1200));
  const maxLag = Math.min(Math.floor(timeDomain.length / 2) - 1, Math.ceil(sampleRate / 70));
  let bestLag = 0;
  let bestCorr = -1;

  for (let lag = minLag; lag <= maxLag; lag++) {
    let corr = 0;
    let normA = 0;
    let normB = 0;
    const limit = timeDomain.length - lag;
    for (let i = 0; i < limit; i++) {
      const a = timeDomain[i];
      const b = timeDomain[i + lag];
      corr += a * b;
      normA += a * a;
      normB += b * b;
    }
    const denom = Math.sqrt(normA * normB);
    const normalized = denom > 1e-9 ? corr / denom : 0;
    if (normalized > bestCorr) {
      bestCorr = normalized;
      bestLag = lag;
    }
  }

  let estimatedFundamentalHz = 0;
  if (bestLag > 0 && bestCorr > 0.35) {
    estimatedFundamentalHz = Math.round((sampleRate / bestLag) * 10) / 10;
  } else {
    estimatedFundamentalHz = peakSpectrumHz;
  }

  return {
    rms,
    signalDb,
    isWeakSignal: false,
    peakSpectrumHz,
    estimatedFundamentalHz,
  };
}

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportStateToJSON(state: LabState): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      application: 'ETHNO STEM LAB – Calung Banyumasan',
      school: state.profile.school,
      teacher: state.profile.teacher,
      principal: state.profile.principal,
      data: state,
    },
    null,
    2,
  );
}

export function exportStateToCSV(state: LabState): string {
  const lines: string[] = [];
  lines.push('Kategori,Waktu,Detail 1,Detail 2,Detail 3,Catatan');

  lines.push(
    [
      'Profil',
      new Date().toISOString(),
      state.profile.name || '(Belum diisi)',
      `Kelas ${state.profile.className}`,
      state.profile.school,
      `Guru: ${state.profile.teacher} | Kepala Sekolah: ${state.profile.principal || '(Belum diisi)'} | Misi Selesai: ${state.completedMissions.length}/7`,
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  if (state.preTest) {
    lines.push(
      [
        'Asesmen Awal',
        state.preTest.completedAt,
        `${state.preTest.score}/${state.preTest.total}`,
        `${state.preTest.percentage}%`,
        'Diagnostik',
        state.preTest.feedbackSummary,
      ]
        .map(escapeCsvCell)
        .join(','),
    );
  }

  if (state.postTest) {
    lines.push(
      [
        'Asesmen Akhir',
        state.postTest.completedAt,
        `${state.postTest.score}/${state.postTest.total}`,
        `${state.postTest.percentage}%`,
        'Sumatif',
        state.postTest.feedbackSummary,
      ]
        .map(escapeCsvCell)
        .join(','),
    );
  }

  for (const trial of state.investigationTrials) {
    lines.push(
      [
        'Uji Lab Maya 3D (Ilustratif)',
        trial.timestamp,
        trial.slatLabel,
        `P:${trial.lengthCm}cm D:${trial.diameterCm}cm`,
        `${trial.illustrativeHz} Hz (Ilustratif)`,
        trial.note,
      ]
        .map(escapeCsvCell)
        .join(','),
    );
  }

  for (const mic of state.micTrials) {
    lines.push(
      [
        `Analisis Bunyi (${mic.source})`,
        mic.timestamp,
        `Puncak: ${mic.peakSpectrumHz} Hz`,
        `Nada Dasar: ${mic.estimatedFundamentalHz} Hz`,
        `Level: ${mic.signalDb} dB`,
        `${mic.isWeakSignal ? '[Sinyal Lemah] ' : ''}${mic.note}`,
      ]
        .map(escapeCsvCell)
        .join(','),
    );
  }

  for (const entry of state.journalEntries) {
    lines.push(
      [
        'Jurnal Belajar',
        entry.createdAt,
        entry.missionId,
        entry.title,
        '-',
        entry.content,
      ]
        .map(escapeCsvCell)
        .join(','),
    );
  }

  return lines.join('\n');
}
