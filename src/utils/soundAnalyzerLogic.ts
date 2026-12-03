import type { MicAnalysisTrial } from '../types/lab';

export type AnalyzerPhase =
  | 'calibrating'
  | 'ready'
  | 'capturing'
  | 'locked'
  | 'retry';

export interface FrameMetrics {
  rms: number;
  peakAbs: number;
  isClipped: boolean;
  signalDbfs: number;
  dominantHz: number;
  spectralProminenceDb: number;
  fundamentalHz: number | null;
  fundamentalConfidence: number;
  fundamentalReliable: boolean;
}

export interface CapturedFrame extends FrameMetrics {
  capturedAtMs: number;
  waveformSample: number[];
  spectrumSample: number[];
}

export interface LockedMeasurement {
  dominantHz: number;
  fundamentalHz: number | null;
  fundamentalReliable: boolean;
  signalDbfs: number;
  snrDb: number;
  consistencyPct: number;
  frameCountUsed: number;
  frozenWaveform: number[];
  frozenSpectrum: number[];
}

export interface StrikeHoldSession {
  phase: AnalyzerPhase;
  calibrationStartedAtMs: number | null;
  baselineSamplesRms: number[];
  noiseFloorRms: number;
  noiseFloorDbfs: number;
  captureStartMs: number | null;
  lastActiveFrameMs: number | null;
  capturedFrames: CapturedFrame[];
  lockedResult: LockedMeasurement | null;
  retryReason: string;
  retryCooldownUntilMs: number;
}

export function createInitialSession(): StrikeHoldSession {
  return {
    phase: 'calibrating',
    calibrationStartedAtMs: null,
    baselineSamplesRms: [],
    noiseFloorRms: 0.008,
    noiseFloorDbfs: -42,
    captureStartMs: null,
    lastActiveFrameMs: null,
    capturedFrames: [],
    lockedResult: null,
    retryReason: '',
    retryCooldownUntilMs: 0,
  };
}

export function computeMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid];
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

export function computeFrameMetrics(
  timeDomain: Float32Array,
  frequencyDb: Float32Array,
  sampleRate: number,
  fftSize: number,
): FrameMetrics {
  let sumSq = 0;
  let peakAbs = 0;
  for (let i = 0; i < timeDomain.length; i++) {
    const v = timeDomain[i];
    const abs = Math.abs(v);
    if (abs > peakAbs) peakAbs = abs;
    sumSq += v * v;
  }

  const rms = Math.sqrt(sumSq / Math.max(1, timeDomain.length));
  const rawDbfs = 20 * Math.log10(Math.max(rms, 1e-6));
  const signalDbfs = Math.max(-96, Math.min(0, Math.round(rawDbfs * 10) / 10));
  const isClipped = peakAbs >= 0.985;

  const binHz = sampleRate / fftSize;
  const minBin = Math.max(1, Math.floor(65 / binHz));
  const maxBin = Math.min(frequencyDb.length - 1, Math.ceil(3200 / binHz));

  let bestBin = minBin;
  let bestDb = -Infinity;
  const bandDbs: number[] = [];

  for (let b = minBin; b <= maxBin; b++) {
    const val = Number.isFinite(frequencyDb[b]) ? frequencyDb[b] : -100;
    bandDbs.push(val);
    if (val > bestDb) {
      bestDb = val;
      bestBin = b;
    }
  }

  // Parabolic interpolation for sub-bin accuracy
  let fractionalOffset = 0;
  if (bestBin > minBin && bestBin < maxBin) {
    const left = frequencyDb[bestBin - 1];
    const center = frequencyDb[bestBin];
    const right = frequencyDb[bestBin + 1];
    const denom = left - 2 * center + right;
    if (Math.abs(denom) > 1e-6) {
      fractionalOffset = Math.max(-0.5, Math.min(0.5, (0.5 * (left - right)) / denom));
    }
  }

  const dominantHz = Math.round((bestBin + fractionalOffset) * binHz * 10) / 10;
  const medianBandDb = computeMedian(bandDbs);
  const spectralProminenceDb = Math.round(Math.max(0, bestDb - medianBandDb) * 10) / 10;

  // Autocorrelation fundamental pitch estimation (70 Hz - 1200 Hz)
  let fundamentalHz: number | null = null;
  let fundamentalConfidence = 0;

  if (rms >= 0.012 && !isClipped) {
    const minLag = Math.max(2, Math.floor(sampleRate / 1200));
    const maxLag = Math.min(
      Math.floor(timeDomain.length / 2) - 1,
      Math.ceil(sampleRate / 70),
    );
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

    fundamentalConfidence = Math.round(Math.max(0, bestCorr) * 100) / 100;
    if (bestLag > 0 && bestCorr >= 0.62) {
      fundamentalHz = Math.round((sampleRate / bestLag) * 10) / 10;
    }
  }

  return {
    rms,
    peakAbs,
    isClipped,
    signalDbfs,
    dominantHz,
    spectralProminenceDb,
    fundamentalHz,
    fundamentalConfidence,
    fundamentalReliable: fundamentalHz !== null && fundamentalConfidence >= 0.62,
  };
}

export function downsampleWaveform(timeDomain: Float32Array, targetLen = 120): number[] {
  const out: number[] = [];
  const step = Math.max(1, Math.floor(timeDomain.length / targetLen));
  for (let i = 0; i < targetLen; i++) {
    out.push(timeDomain[Math.min(timeDomain.length - 1, i * step)] || 0);
  }
  return out;
}

export function downsampleSpectrum(
  frequencyDb: Float32Array,
  sampleRate: number,
  fftSize: number,
  barCount = 64,
): number[] {
  const binHz = sampleRate / fftSize;
  const maxBin = Math.min(frequencyDb.length, Math.ceil(2500 / binHz));
  const out: number[] = [];
  for (let i = 0; i < barCount; i++) {
    const idx = Math.min(frequencyDb.length - 1, Math.floor((i / barCount) * maxBin));
    const db = Math.max(-100, Math.min(-10, frequencyDb[idx] || -100));
    out.push((db + 100) / 90);
  }
  return out;
}

export function evaluateCapturedStrike(
  frames: CapturedFrame[],
  noiseFloorRms: number,
  noiseFloorDbfs: number,
):
  | { valid: true; locked: LockedMeasurement }
  | { valid: false; reason: string } {
  if (frames.length < 4) {
    return {
      valid: false,
      reason: 'Bunyi terlalu singkat atau terlalu pelan. Coba ukur lagi.',
    };
  }

  const clippedCount = frames.filter((f) => f.isClipped).length;
  if (clippedCount / frames.length > 0.12) {
    return {
      valid: false,
      reason: 'Bunyi terlalu keras hingga terpotong. Jauhkan sedikit mikrofon dan coba ukur lagi.',
    };
  }

  // Kurangi pengaruh transien awal pukulan (skip 55 ms pertama) & kebisingan akhir
  const firstMs = frames[0].capturedAtMs;
  const afterAttack = frames.filter((f) => f.capturedAtMs - firstMs >= 55);
  const candidateFrames = afterAttack.length >= 3 ? afterAttack : frames.slice(1);

  const steadyThresholdRms = Math.max(noiseFloorRms * 1.9, 0.014);
  const steadyFrames = candidateFrames.filter(
    (f) => !f.isClipped && f.rms >= steadyThresholdRms,
  );

  if (steadyFrames.length < 3) {
    return {
      valid: false,
      reason: 'Sinyal bunyi terlalu lemah atau cepat hilang. Pukul satu kali lebih jelas dan coba ukur lagi.',
    };
  }

  const avgProminence =
    steadyFrames.reduce((acc, f) => acc + f.spectralProminenceDb, 0) /
    steadyFrames.length;
  if (avgProminence < 7.5) {
    return {
      valid: false,
      reason: 'Suara kurang jelas atau bercampur kebisingan sekitar. Coba ukur lagi di kondisi lebih tenang.',
    };
  }

  const dominantValues = steadyFrames.map((f) => f.dominantHz);
  const medianHz = Math.round(computeMedian(dominantValues) * 10) / 10;

  if (medianHz < 65 || medianHz > 3200) {
    return {
      valid: false,
      reason: 'Frekuensi berada di luar rentang bilah bambu. Coba ukur lagi.',
    };
  }

  // Periksa konsistensi antar frame agar tidak menerima derau acak
  const withinTolerance = steadyFrames.filter(
    (f) => Math.abs(f.dominantHz - medianHz) / Math.max(1, medianHz) <= 0.07,
  );
  const consistencyRatio = withinTolerance.length / steadyFrames.length;

  if (consistencyRatio < 0.6 || withinTolerance.length < 3) {
    return {
      valid: false,
      reason: 'Nada belum stabil selama pengukuran. Pukul satu bilah saja dan coba ukur lagi.',
    };
  }

  // Pilih frame paling representatif (tengah resonansi dengan prominence terbaik) untuk bekukan grafik
  let bestFrame = withinTolerance[0];
  let bestScore = -Infinity;
  for (const f of withinTolerance) {
    const score = f.spectralProminenceDb - Math.abs(f.dominantHz - medianHz) * 0.2;
    if (score > bestScore) {
      bestScore = score;
      bestFrame = f;
    }
  }

  const reliableFundFrames = withinTolerance.filter(
    (f) => f.fundamentalReliable && f.fundamentalHz !== null,
  );
  const fundamentalReliable =
    reliableFundFrames.length >= Math.max(2, Math.ceil(withinTolerance.length * 0.6));
  const fundamentalHz = fundamentalReliable
    ? Math.round(
        computeMedian(reliableFundFrames.map((f) => f.fundamentalHz as number)) * 10,
      ) / 10
    : null;

  const peakDbfs = Math.round(Math.max(...withinTolerance.map((f) => f.signalDbfs)) * 10) / 10;
  const snrDb = Math.round(Math.max(0, peakDbfs - noiseFloorDbfs) * 10) / 10;

  return {
    valid: true,
    locked: {
      dominantHz: medianHz,
      fundamentalHz,
      fundamentalReliable,
      signalDbfs: peakDbfs,
      snrDb,
      consistencyPct: Math.round(consistencyRatio * 100),
      frameCountUsed: withinTolerance.length,
      frozenWaveform: bestFrame.waveformSample,
      frozenSpectrum: bestFrame.spectrumSample,
    },
  };
}

const CALIBRATION_DURATION_MS = 650;
const CAPTURE_MAX_MS = 560;
const CAPTURE_MIN_MS = 260;

export function processAudioFrame(
  session: StrikeHoldSession,
  metrics: FrameMetrics,
  waveformSample: number[],
  spectrumSample: number[],
  nowMs: number,
): StrikeHoldSession {
  // SMART FREQUENCY HOLD: hasil terkunci TIDAK PERNAH tertimpa oleh bunyi/kebisingan baru
  if (session.phase === 'locked') {
    return session;
  }

  if (session.phase === 'calibrating') {
    const startMs = session.calibrationStartedAtMs ?? nowMs;
    const samples = [...session.baselineSamplesRms, metrics.rms];
    if (nowMs - startMs < CALIBRATION_DURATION_MS) {
      return {
        ...session,
        calibrationStartedAtMs: startMs,
        baselineSamplesRms: samples,
      };
    }

    const noiseFloorRms = Math.max(0.004, computeMedian(samples));
    const noiseFloorDbfs = Math.max(
      -90,
      Math.round(20 * Math.log10(noiseFloorRms) * 10) / 10,
    );

    return {
      ...session,
      phase: 'ready',
      calibrationStartedAtMs: startMs,
      baselineSamplesRms: samples,
      noiseFloorRms,
      noiseFloorDbfs,
      retryReason: '',
    };
  }

  // Di fase 'ready' atau 'retry', deteksi lonjakan energi pukulan adaptif terhadap noiseFloor
  if (session.phase === 'ready' || session.phase === 'retry') {
    if (nowMs < session.retryCooldownUntilMs) {
      return session;
    }
    const adaptiveTriggerRms = Math.max(session.noiseFloorRms * 3.1, 0.026);
    const snrRiseDb = metrics.signalDbfs - session.noiseFloorDbfs;

    if (metrics.rms >= adaptiveTriggerRms && snrRiseDb >= 8.5) {
      const firstFrame: CapturedFrame = {
        ...metrics,
        capturedAtMs: nowMs,
        waveformSample,
        spectrumSample,
      };
      return {
        ...session,
        phase: 'capturing',
        captureStartMs: nowMs,
        lastActiveFrameMs: nowMs,
        capturedFrames: [firstFrame],
        retryReason: '',
      };
    }

    // Perbarui noise floor perlahan jika suara latar stabil di bawah ambang deteksi
    if (metrics.rms < adaptiveTriggerRms * 0.72) {
      const smoothedFloor = session.noiseFloorRms * 0.92 + metrics.rms * 0.08;
      const clampedFloor = Math.max(0.004, Math.min(0.08, smoothedFloor));
      return {
        ...session,
        noiseFloorRms: clampedFloor,
        noiseFloorDbfs: Math.max(
          -90,
          Math.round(20 * Math.log10(clampedFloor) * 10) / 10,
        ),
      };
    }
    return session;
  }

  // Fase 'capturing': kumpulkan beberapa frame selama bunyi masih terdengar
  if (session.phase === 'capturing') {
    const startMs = session.captureStartMs ?? nowMs;
    const elapsed = nowMs - startMs;
    const activeFloor = Math.max(session.noiseFloorRms * 1.65, 0.013);
    const frame: CapturedFrame = {
      ...metrics,
      capturedAtMs: nowMs,
      waveformSample,
      spectrumSample,
    };
    const nextFrames = [...session.capturedFrames, frame];
    const lastActiveMs = metrics.rms >= activeFloor ? nowMs : (session.lastActiveFrameMs ?? startMs);
    const silentTailMs = nowMs - lastActiveMs;

    const doneCapturing =
      elapsed >= CAPTURE_MAX_MS || (elapsed >= CAPTURE_MIN_MS && silentTailMs >= 130);

    if (!doneCapturing) {
      return {
        ...session,
        lastActiveFrameMs: lastActiveMs,
        capturedFrames: nextFrames,
      };
    }

    const evaluation = evaluateCapturedStrike(
      nextFrames,
      session.noiseFloorRms,
      session.noiseFloorDbfs,
    );

    if (evaluation.valid) {
      return {
        ...session,
        phase: 'locked',
        lockedResult: evaluation.locked,
        capturedFrames: [],
        captureStartMs: null,
        retryReason: '',
      };
    }

    return {
      ...session,
      phase: 'retry',
      lockedResult: null,
      capturedFrames: [],
      captureStartMs: null,
      retryReason: evaluation.reason,
      retryCooldownUntilMs: nowMs + 650,
    };
  }

  return session;
}

export function unlockForRetry(session: StrikeHoldSession): StrikeHoldSession {
  return {
    ...session,
    phase: 'ready',
    captureStartMs: null,
    lastActiveFrameMs: null,
    capturedFrames: [],
    lockedResult: null,
    retryReason: '',
    retryCooldownUntilMs: 0,
  };
}

export interface SampleExperimentSummary {
  sampleKey: string;
  sampleLabel: string;
  lengthCm: number | null;
  diameterCm: number | null;
  wallThicknessMm: number | null;
  trials: MicAnalysisTrial[];
  medianHz: number;
  minHz: number;
  maxHz: number;
  spreadPct: number;
  needsRecheck: boolean;
}

export function summarizeSampleTrials(
  trials: MicAnalysisTrial[],
): SampleExperimentSummary[] {
  const groups = new Map<string, MicAnalysisTrial[]>();
  for (const t of trials) {
    const key = t.sampleLabel?.trim() || t.sampleId?.trim() || 'Sampel Umum';
    const list = groups.get(key) ?? [];
    list.push(t);
    groups.set(key, list);
  }

  const summaries: SampleExperimentSummary[] = [];
  for (const [label, list] of groups.entries()) {
    const ordered = [...list].reverse();
    const hzValues = ordered.map((t) => t.dominantHz ?? t.peakSpectrumHz).filter((v) => v > 0);
    const medianHz = Math.round(computeMedian(hzValues) * 10) / 10;
    const minHz = hzValues.length > 0 ? Math.min(...hzValues) : 0;
    const maxHz = hzValues.length > 0 ? Math.max(...hzValues) : 0;
    const spreadPct =
      medianHz > 0 && hzValues.length >= 2
        ? Math.round(((maxHz - minHz) / medianHz) * 1000) / 10
        : 0;
    const firstWithDim = ordered.find((t) => t.lengthCm || t.diameterCm || t.wallThicknessMm);

    summaries.push({
      sampleKey: label,
      sampleLabel: label,
      lengthCm: firstWithDim?.lengthCm ?? null,
      diameterCm: firstWithDim?.diameterCm ?? null,
      wallThicknessMm: firstWithDim?.wallThicknessMm ?? null,
      trials: ordered,
      medianHz,
      minHz,
      maxHz,
      spreadPct,
      needsRecheck: ordered.length >= 2 && spreadPct > 8.5,
    });
  }

  return summaries;
}
