import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeSpectrumFrame,
  buildInvestigationJournalEntry,
  checkSlatOrder,
  computeBadgeUnlocks,
  computeIllustrativeHz,
  getValidVisitedExploreIds,
  gradeAssessment,
  isAssemblyComplete,
  isExploreMissionComplete,
  VALID_EXPLORE_INSTRUMENT_IDS,
} from './labLogic';
import {
  computeFrameMetrics,
  createInitialSession,
  processAudioFrame,
  summarizeSampleTrials,
  unlockForRetry,
} from './soundAnalyzerLogic';
import { buildLearningReportPdfDoc } from './pdfReport';
import {
  evaluateBacksoundPolicy,
  formatAudioTime,
  isRouteMusicAllowed,
} from './audioPolicy';
import {
  DEFAULT_SLATS,
  INITIAL_LAB_STATE,
  PRE_TEST_QUESTIONS,
} from '../data/curriculum';

function makeSineFrame(freqHz: number, amp: number, sampleRate = 48000, fftSize = 2048) {
  const timeDomain = new Float32Array(fftSize);
  for (let i = 0; i < fftSize; i++) {
    timeDomain[i] = amp * Math.sin((2 * Math.PI * freqHz * i) / sampleRate);
  }
  const frequencyDb = new Float32Array(fftSize / 2).fill(-92);
  const binHz = sampleRate / fftSize;
  const centerBin = Math.round(freqHz / binHz);
  frequencyDb[Math.max(1, centerBin - 1)] = -22;
  frequencyDb[centerBin] = -10;
  frequencyDb[Math.min(frequencyDb.length - 1, centerBin + 1)] = -22;
  return { timeDomain, frequencyDb, sampleRate, fftSize };
}

function makeNoiseFrame(amp: number, seedOffset: number, sampleRate = 48000, fftSize = 2048) {
  const timeDomain = new Float32Array(fftSize);
  for (let i = 0; i < fftSize; i++) {
    // Deterministic pseudo-noise broadband signal
    timeDomain[i] = amp * Math.sin((i + seedOffset) * 1.732) * Math.cos((i + seedOffset) * 3.1415);
  }
  const frequencyDb = new Float32Array(fftSize / 2).fill(-45);
  return { timeDomain, frequencyDb, sampleRate, fftSize };
}

test('computeIllustrativeHz produces higher illustrative pitch for shorter bamboo slats', () => {
  const longHz = computeIllustrativeHz(44, 5.2, 5.5);
  const shortHz = computeIllustrativeHz(27, 3.9, 4.5);
  assert.ok(shortHz > longHz, `Expected ${shortHz} > ${longHz}`);
});

test('gradeAssessment computes accurate score and feedback', () => {
  const answers: Record<string, number> = {};
  PRE_TEST_QUESTIONS.forEach((q) => {
    answers[q.id] = q.correctIndex;
  });
  const result = gradeAssessment(PRE_TEST_QUESTIONS, answers);
  assert.equal(result.score, PRE_TEST_QUESTIONS.length);
  assert.equal(result.percentage, 100);
  assert.ok(result.feedbackSummary.includes('Sangat baik'));
});

test('isAssemblyComplete and checkSlatOrder verify 5-slot order', () => {
  assert.equal(isAssemblyComplete([null, 'bilah-2', null, null, null]), false);
  const orderedSlots = ['bilah-1', 'bilah-2', 'bilah-3', 'bilah-4', 'bilah-5'];
  const unorderedSlots = ['bilah-5', 'bilah-2', 'bilah-3', 'bilah-4', 'bilah-1'];
  assert.deepEqual(checkSlatOrder(orderedSlots, DEFAULT_SLATS), {
    isComplete: true,
    isOrderedLowToHigh: true,
  });
  assert.deepEqual(checkSlatOrder(unorderedSlots, DEFAULT_SLATS), {
    isComplete: true,
    isOrderedLowToHigh: false,
  });
});

test('analyzeSpectrumFrame detects weak signal and distinguishes Hz vs dB for sine wave', () => {
  const sampleRate = 48000;
  const fftSize = 2048;
  const silent = new Float32Array(fftSize);
  const freqZero = new Float32Array(fftSize / 2).fill(-100);
  const weak = analyzeSpectrumFrame(silent, freqZero, sampleRate, fftSize);
  assert.equal(weak.isWeakSignal, true);
  assert.equal(weak.peakSpectrumHz, 0);

  const tone = new Float32Array(fftSize);
  for (let i = 0; i < fftSize; i++) {
    tone[i] = 0.25 * Math.sin((2 * Math.PI * 440 * i) / sampleRate);
  }
  const freqMock = new Float32Array(fftSize / 2).fill(-90);
  const bin880 = Math.round(880 / (sampleRate / fftSize));
  freqMock[bin880] = -12;

  const active = analyzeSpectrumFrame(tone, freqMock, sampleRate, fftSize);
  assert.equal(active.isWeakSignal, false);
  assert.ok(active.signalDb > -30);
  assert.ok(Math.abs(active.estimatedFundamentalHz - 440) < 10);
  assert.ok(Math.abs(active.peakSpectrumHz - 880) < 25);
});

test('Smart Frequency Hold handles quiet room, ambient noise, strike lock, silence, interfering sound, and unlock', () => {
  let session = createInitialSession();
  const quiet = makeNoiseFrame(0.002, 1);
  const quietMetrics = computeFrameMetrics(quiet.timeDomain, quiet.frequencyDb, quiet.sampleRate, quiet.fftSize);

  // 1. Kalibrasi ruangan hening (~700 ms) -> masuk fase 'ready'
  for (let t = 0; t <= 720; t += 40) {
    session = processAudioFrame(session, quietMetrics, [0, 0], [0.1, 0.1], t);
  }
  assert.equal(session.phase, 'ready');
  assert.equal(session.lockedResult, null);

  // 2. Suara lingkungan pelan/konstan tanpa pukulan -> tetap 'ready', tidak memicu palsu
  const lowAmbient = makeNoiseFrame(0.012, 10);
  const lowMetrics = computeFrameMetrics(
    lowAmbient.timeDomain,
    lowAmbient.frequencyDb,
    lowAmbient.sampleRate,
    lowAmbient.fftSize,
  );
  for (let t = 760; t <= 1100; t += 40) {
    session = processAudioFrame(session, lowMetrics, [0.01], [0.2], t);
  }
  assert.equal(session.phase, 'ready');

  // 3. Satu pukulan bambu (~392 Hz): transien awal lalu resonansi stabil -> mengunci hasil
  const transient = makeNoiseFrame(0.32, 3);
  const transientMetrics = computeFrameMetrics(
    transient.timeDomain,
    transient.frequencyDb,
    transient.sampleRate,
    transient.fftSize,
  );
  session = processAudioFrame(session, transientMetrics, [0.3, -0.3], [0.6, 0.2], 1200);
  assert.equal(session.phase, 'capturing');

  const strike = makeSineFrame(392, 0.28);
  const strikeMetrics = computeFrameMetrics(
    strike.timeDomain,
    strike.frequencyDb,
    strike.sampleRate,
    strike.fftSize,
  );
  for (let t = 1260; t <= 1820; t += 45) {
    session = processAudioFrame(session, strikeMetrics, [0.28, -0.28], [0.9, 0.3], t);
  }
  assert.equal(session.phase, 'locked');
  assert.ok(session.lockedResult !== null);
  const lockedHz = session.lockedResult.dominantHz;
  assert.ok(Math.abs(lockedHz - 392) < 15, `Expected ~392 Hz, got ${lockedHz}`);

  // 4. Bunyi berhenti (hening) & bunyi lain muncul (880 Hz keras) -> hasil terkunci TIDAK tertimpa
  session = processAudioFrame(session, quietMetrics, [0, 0], [0, 0], 2000);
  assert.equal(session.phase, 'locked');
  assert.equal(session.lockedResult?.dominantHz, lockedHz);

  const otherSound = makeSineFrame(880, 0.5);
  const otherMetrics = computeFrameMetrics(
    otherSound.timeDomain,
    otherSound.frequencyDb,
    otherSound.sampleRate,
    otherSound.fftSize,
  );
  session = processAudioFrame(session, otherMetrics, [0.5, -0.5], [0.8, 0.8], 2200);
  assert.equal(session.phase, 'locked');
  assert.equal(session.lockedResult?.dominantHz, lockedHz);

  // 5. Ukur lagi membuka kunci dan mengembalikan status 'ready'
  session = unlockForRetry(session);
  assert.equal(session.phase, 'ready');
  assert.equal(session.lockedResult, null);
});

test('Smart Frequency Hold rejects broadband noise strike with retry state', () => {
  let session = createInitialSession();
  const quiet = makeNoiseFrame(0.002, 1);
  const quietM = computeFrameMetrics(quiet.timeDomain, quiet.frequencyDb, quiet.sampleRate, quiet.fftSize);
  for (let t = 0; t <= 700; t += 50) {
    session = processAudioFrame(session, quietM, [0], [0], t);
  }
  assert.equal(session.phase, 'ready');

  const loudNoise = makeNoiseFrame(0.35, 99);
  const loudM = computeFrameMetrics(
    loudNoise.timeDomain,
    loudNoise.frequencyDb,
    loudNoise.sampleRate,
    loudNoise.fftSize,
  );
  for (let t = 800; t <= 1450; t += 50) {
    session = processAudioFrame(session, loudM, [0.2], [0.4], t);
  }
  assert.equal(session.phase, 'retry');
  assert.equal(session.lockedResult, null);
  assert.ok(session.retryReason.toLowerCase().includes('coba ukur lagi'));
});

test('summarizeSampleTrials computes median of 3 repeats and flags excessive spread', () => {
  const trials = [
    {
      id: '3',
      timestamp: '10:02',
      source: 'mikrofon' as const,
      peakSpectrumHz: 396,
      dominantHz: 396,
      estimatedFundamentalHz: 396,
      signalDb: -18,
      isWeakSignal: false,
      note: 'Uji 3',
      sampleLabel: 'Bilah 2',
      lengthCm: 39,
    },
    {
      id: '2',
      timestamp: '10:01',
      source: 'mikrofon' as const,
      peakSpectrumHz: 392,
      dominantHz: 392,
      estimatedFundamentalHz: 392,
      signalDb: -17,
      isWeakSignal: false,
      note: 'Uji 2',
      sampleLabel: 'Bilah 2',
      lengthCm: 39,
    },
    {
      id: '1',
      timestamp: '10:00',
      source: 'mikrofon' as const,
      peakSpectrumHz: 390,
      dominantHz: 390,
      estimatedFundamentalHz: 390,
      signalDb: -19,
      isWeakSignal: false,
      note: 'Uji 1',
      sampleLabel: 'Bilah 2',
      lengthCm: 39,
    },
    {
      id: 'x2',
      timestamp: '10:05',
      source: 'manual' as const,
      peakSpectrumHz: 620,
      dominantHz: 620,
      estimatedFundamentalHz: 0,
      signalDb: -20,
      isWeakSignal: false,
      note: 'Beda jauh',
      sampleLabel: 'Bilah 4',
    },
    {
      id: 'x1',
      timestamp: '10:04',
      source: 'manual' as const,
      peakSpectrumHz: 450,
      dominantHz: 450,
      estimatedFundamentalHz: 0,
      signalDb: -21,
      isWeakSignal: false,
      note: 'Uji awal',
      sampleLabel: 'Bilah 4',
    },
  ];

  const summary = summarizeSampleTrials(trials);
  const bilah2 = summary.find((s) => s.sampleLabel === 'Bilah 2');
  const bilah4 = summary.find((s) => s.sampleLabel === 'Bilah 4');
  assert.ok(bilah2 && bilah4);
  assert.equal(bilah2.medianHz, 392);
  assert.equal(bilah2.needsRecheck, false);
  assert.equal(bilah4.needsRecheck, true);
});

test('computeBadgeUnlocks and A4 PDF generator reflect student state without fake placeholders', () => {
  const state = {
    ...INITIAL_LAB_STATE,
    profile: {
      ...INITIAL_LAB_STATE.profile,
      name: 'Siti Aminah',
      groupName: 'Kelompok Bambu Wulung',
      principal: 'Drs. Bambang Sutrisno',
    },
    completedMissions: ['discover', 'create'] as typeof INITIAL_LAB_STATE.completedMissions,
  };
  const badges = computeBadgeUnlocks(state);
  assert.deepEqual(badges, ['badge-discover', 'badge-create']);

  const doc = buildLearningReportPdfDoc(state);
  const output = doc.output('arraybuffer');
  const header = new TextDecoder().decode(new Uint8Array(output.slice(0, 8)));
  assert.ok(header.startsWith('%PDF-'), `Expected valid PDF header, got ${header}`);
  assert.ok(output.byteLength > 2000);
});

test('Smart Audio Policy enforces route rules, autoplay interaction gate, cultural preemption, mic isolation, and manual OFF persistence', () => {
  // 1. Halaman pembuka, hub, info, settings, dan materi pasif mengizinkan musik
  assert.equal(isRouteMusicAllowed('title', 'discover'), true);
  assert.equal(isRouteMusicAllowed('hub', 'discover'), true);
  assert.equal(isRouteMusicAllowed('info', 'discover'), true);
  assert.equal(isRouteMusicAllowed('settings', 'discover'), true);
  assert.equal(isRouteMusicAllowed('mission', 'discover'), true);
  assert.equal(isRouteMusicAllowed('mission', 'explore'), true);
  assert.equal(isRouteMusicAllowed('mission', 'preserve'), true);

  // 2. Asesmen, Lab Bunyi, Bengkel Virtual, dan Bamboo Sound Analyzer menjeda musik otomatis
  assert.equal(isRouteMusicAllowed('pre_test', 'discover'), false);
  assert.equal(isRouteMusicAllowed('post_test', 'discover'), false);
  assert.equal(isRouteMusicAllowed('mission', 'investigate'), false);
  assert.equal(isRouteMusicAllowed('mission', 'create'), false);
  assert.equal(isRouteMusicAllowed('mission', 'analyze'), false);

  // 3. Sebelum interaksi pertama -> menunggu interaksi (tidak melanggar kebijakan autoplay)
  const beforeInteract = evaluateBacksoundPolicy({
    musicEnabled: true,
    userInteracted: false,
    screen: 'title',
    activeMission: 'discover',
    culturalPlaying: false,
    micActive: false,
  });
  assert.equal(beforeInteract.shouldPlay, false);
  assert.equal(beforeInteract.status, 'waiting_interaction');

  // 4. Setelah interaksi di halaman pembuka -> musik diputar
  const onTitleAfterClick = evaluateBacksoundPolicy({
    musicEnabled: true,
    userInteracted: true,
    screen: 'title',
    activeMission: 'discover',
    culturalPlaying: false,
    micActive: false,
  });
  assert.equal(onTitleAfterClick.shouldPlay, true);
  assert.equal(onTitleAfterClick.status, 'playing');

  // 5. Memutar audio materi di Misi 1 -> musik latar otomatis dijeda
  const whileCulturalPlays = evaluateBacksoundPolicy({
    musicEnabled: true,
    userInteracted: true,
    screen: 'mission',
    activeMission: 'discover',
    culturalPlaying: true,
    micActive: false,
  });
  assert.equal(whileCulturalPlays.shouldPlay, false);
  assert.equal(whileCulturalPlays.status, 'paused_by_activity');

  // 6. Setelah audio materi selesai / dihentikan -> musik latar lanjut kembali jika Musik ON
  const afterCulturalStops = evaluateBacksoundPolicy({
    musicEnabled: true,
    userInteracted: true,
    screen: 'mission',
    activeMission: 'discover',
    culturalPlaying: false,
    micActive: false,
  });
  assert.equal(afterCulturalStops.shouldPlay, true);
  assert.equal(afterCulturalStops.status, 'playing');

  // 7. Mikrofon aktif selalu memblokir musik latar
  const whileMicActive = evaluateBacksoundPolicy({
    musicEnabled: true,
    userInteracted: true,
    screen: 'hub',
    activeMission: 'analyze',
    culturalPlaying: false,
    micActive: true,
  });
  assert.equal(whileMicActive.shouldPlay, false);
  assert.equal(whileMicActive.status, 'paused_by_activity');

  // 8. Jika pengguna memilih Musik OFF, pindah halaman tidak pernah menyalakannya kembali
  const manualOff = evaluateBacksoundPolicy({
    musicEnabled: false,
    userInteracted: true,
    screen: 'hub',
    activeMission: 'discover',
    culturalPlaying: false,
    micActive: false,
  });
  assert.equal(manualOff.shouldPlay, false);
  assert.equal(manualOff.status, 'off');

  // 9. Format waktu MM:SS akurat
  assert.equal(formatAudioTime(0), '00:00');
  assert.equal(formatAudioTime(65.9), '01:05');
  assert.equal(formatAudioTime(-5), '00:00');
});

test('ExploreMission validates all 6 Nusantara instruments and ignores stale IDs', () => {
  assert.equal(VALID_EXPLORE_INSTRUMENT_IDS.length, 6);
  const filtered = getValidVisitedExploreIds([
    'calung-banyumasan',
    'gamelan-gambang',
    'angklung',
    'calung-banyumasan',
  ]);
  assert.deepEqual(filtered, ['calung-banyumasan', 'angklung']);
  assert.equal(isExploreMissionComplete(filtered), false);
  assert.equal(
    isExploreMissionComplete([...VALID_EXPLORE_INSTRUMENT_IDS]),
    true,
  );
});

test('InvestigateMission auto-journal records bamboo dimensions, simulated Hz, student note, and PDF rendering', () => {
  const trial = {
    id: 'inv-1',
    trialNumber: 1,
    slatNumber: 1,
    timestamp: '10:15:00',
    slatId: 'bilah-1',
    slatLabel: 'Bilah 1 (Nada Rendah)',
    lengthCm: 34,
    diameterCm: 5.2,
    wallThicknessMm: 5.5,
    illustrativeHz: computeIllustrativeHz(34, 5.2, 5.5),
    note: 'Bambu semakin pendek, nada semakin tinggi.',
  };

  const journal = buildInvestigationJournalEntry(trial);
  assert.equal(journal.missionId, 'investigate');
  assert.ok(journal.content.includes('Simulasi Virtual 3D'));
  assert.ok(journal.content.includes('34 cm'));
  assert.ok(journal.content.includes('5.2 cm'));
  assert.ok(journal.content.includes('5.5 mm'));
  assert.ok(journal.content.includes(`${trial.illustrativeHz} Hz`));
  assert.ok(journal.content.includes('Bambu semakin pendek, nada semakin tinggi.'));

  const stateWithTrial = {
    ...INITIAL_LAB_STATE,
    investigationTrials: [trial],
    journalEntries: [journal],
  };
  const doc = buildLearningReportPdfDoc(stateWithTrial);
  const output = doc.output('arraybuffer');
  const header = new TextDecoder().decode(new Uint8Array(output.slice(0, 8)));
  assert.ok(header.startsWith('%PDF-'));
  assert.ok(output.byteLength > 2500);
});
