import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardEdit,
  Lock,
  Mic,
  MicOff,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import type { BambooSlatSpec, MicAnalysisTrial } from '../types/lab';
import { audioManager } from '../utils/audioManager';
import {
  computeFrameMetrics,
  createInitialSession,
  downsampleSpectrum,
  downsampleWaveform,
  processAudioFrame,
  summarizeSampleTrials,
  unlockForRetry,
  type StrikeHoldSession,
} from '../utils/soundAnalyzerLogic';

interface MicrophoneAnalyzerProps {
  slats: BambooSlatSpec[];
  trials: MicAnalysisTrial[];
  onAddTrial: (trial: MicAnalysisTrial) => void;
  onRemoveTrial: (id: string) => void;
}

function drawStaticOrFrozenCanvas(
  waveCanvas: HTMLCanvasElement | null,
  specCanvas: HTMLCanvasElement | null,
  waveform: number[] | null,
  spectrum: number[] | null,
  isLocked: boolean,
  idleText: string,
) {
  if (waveCanvas) {
    const wctx = waveCanvas.getContext('2d');
    if (wctx) {
      const w = waveCanvas.width;
      const h = waveCanvas.height;
      wctx.fillStyle = '#07150E';
      wctx.fillRect(0, 0, w, h);

      wctx.strokeStyle = '#183C29';
      wctx.lineWidth = 1;
      for (let x = 48; x < w; x += 48) {
        wctx.beginPath();
        wctx.moveTo(x, 0);
        wctx.lineTo(x, h);
        wctx.stroke();
      }
      wctx.beginPath();
      wctx.moveTo(0, h / 2);
      wctx.lineTo(w, h / 2);
      wctx.stroke();

      if (waveform && waveform.length > 1) {
        wctx.strokeStyle = isLocked ? '#F3C45B' : '#34D399';
        wctx.lineWidth = 2.4;
        wctx.beginPath();
        for (let i = 0; i < waveform.length; i++) {
          const x = (i / (waveform.length - 1)) * w;
          const y = h / 2 - waveform[i] * (h * 0.42);
          if (i === 0) wctx.moveTo(x, y);
          else wctx.lineTo(x, y);
        }
        wctx.stroke();
      } else {
        wctx.fillStyle = '#9BB4A5';
        wctx.font = '13px sans-serif';
        wctx.textAlign = 'center';
        wctx.fillText(idleText, w / 2, h / 2 - 10);
      }
    }
  }

  if (specCanvas) {
    const sctx = specCanvas.getContext('2d');
    if (sctx) {
      const w = specCanvas.width;
      const h = specCanvas.height;
      sctx.fillStyle = '#07150E';
      sctx.fillRect(0, 0, w, h);

      sctx.strokeStyle = '#183C29';
      sctx.lineWidth = 1;
      for (let y = 36; y < h; y += 36) {
        sctx.beginPath();
        sctx.moveTo(0, y);
        sctx.lineTo(w, y);
        sctx.stroke();
      }

      if (spectrum && spectrum.length > 0) {
        const barW = w / spectrum.length;
        for (let i = 0; i < spectrum.length; i++) {
          const norm = spectrum[i];
          const barH = Math.max(2, norm * (h - 18));
          sctx.fillStyle = isLocked
            ? norm > 0.55
              ? '#F3C45B'
              : '#D99B26'
            : norm > 0.65
              ? '#F3C45B'
              : '#2DD4BF';
          sctx.fillRect(i * barW + 1, h - barH, Math.max(2, barW - 2), barH);
        }
      } else {
        sctx.fillStyle = '#9BB4A5';
        sctx.font = '13px sans-serif';
        sctx.textAlign = 'center';
        sctx.fillText('Spektrum frekuensi tampil saat bunyi terukur', w / 2, h / 2);
      }
    }
  }
}

export const MicrophoneAnalyzer: React.FC<MicrophoneAnalyzerProps> = ({
  slats,
  trials,
  onAddTrial,
  onRemoveTrial,
}) => {
  const [micStatus, setMicStatus] = useState<
    'idle' | 'requesting' | 'active' | 'denied' | 'unsupported'
  >('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [session, setSession] = useState<StrikeHoldSession>(createInitialSession);
  const [savedCurrentLock, setSavedCurrentLock] = useState(false);

  // Pemilihan Sampel Bambu & Ukuran
  const [selectedSampleId, setSelectedSampleId] = useState<string>(
    slats[0]?.id ?? 'kustom',
  );
  const [customSampleName, setCustomSampleName] = useState('Bambu Percobaan');
  const [lengthCm, setLengthCm] = useState<string>(
    slats[0] ? String(slats[0].lengthCm) : '',
  );
  const [diameterCm, setDiameterCm] = useState<string>(
    slats[0] ? String(slats[0].diameterCm) : '',
  );
  const [wallThicknessMm, setWallThicknessMm] = useState<string>(
    slats[0] ? String(slats[0].wallThicknessMm) : '',
  );

  // Kondisi Pengujian Konsisten
  const [micDistanceCm, setMicDistanceCm] = useState('15 cm');
  const [malletType, setMalletType] = useState('Pemukul Kayu');
  const [strikePoint, setStrikePoint] = useState('Tengah Bilah');
  const [supportType, setSupportType] = useState('Tali / Busa');

  // Panel sekunder yang diringkas
  const [showDetails, setShowDetails] = useState(false);
  const [showManual, setShowManual] = useState(false);

  // Form Manual
  const [manualDominantHz, setManualDominantHz] = useState('');
  const [manualFundHz, setManualFundHz] = useState('');
  const [manualDbfs, setManualDbfs] = useState('-20');
  const [manualNote, setManualNote] = useState('');
  const [manualError, setManualError] = useState('');

  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);
  const sessionRef = useRef<StrikeHoldSession>(session);
  sessionRef.current = session;

  const selectedSlat = slats.find((s) => s.id === selectedSampleId) ?? null;
  const activeSampleLabel = selectedSlat
    ? selectedSlat.label
    : customSampleName.trim() || 'Sampel Bambu Kustom';

  const handleSelectSample = (sampleId: string) => {
    setSelectedSampleId(sampleId);
    const found = slats.find((s) => s.id === sampleId);
    if (found) {
      setLengthCm(String(found.lengthCm));
      setDiameterCm(String(found.diameterCm));
      setWallThicknessMm(String(found.wallThicknessMm));
    }
  };

  const stopMicrophone = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    setMicStatus('idle');
    setSession(createInitialSession());
    setSavedCurrentLock(false);
    audioManager.releaseMicrophoneCapture();
  };

  useEffect(() => {
    return () => {
      stopMicrophone();
    };
  }, []);

  // Gambar ulang kanvas ketika tidak sedang streaming aktif atau ketika hasil terkunci
  useEffect(() => {
    if (session.phase === 'locked' && session.lockedResult) {
      drawStaticOrFrozenCanvas(
        waveCanvasRef.current,
        specCanvasRef.current,
        session.lockedResult.frozenWaveform,
        session.lockedResult.frozenSpectrum,
        true,
        '',
      );
      return;
    }
    if (micStatus !== 'active') {
      drawStaticOrFrozenCanvas(
        waveCanvasRef.current,
        specCanvasRef.current,
        null,
        null,
        false,
        'Aktifkan mikrofon untuk mengukur bunyi bambu',
      );
    }
  }, [micStatus, session.phase, session.lockedResult]);

  const startMicrophone = async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setMicStatus('unsupported');
      setErrorMessage(
        'Perangkat atau peramban ini tidak mendukung mikrofon. Gunakan Catat Manual di bawah.',
      );
      setShowManual(true);
      return;
    }

    setMicStatus('requesting');
    setErrorMessage('');
    setSavedCurrentLock(false);

    // Hentikan seluruh audio aplikasi dan tunggu jeda singkat sebelum mengaktifkan mikrofon
    await audioManager.prepareMicrophoneCapture();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      streamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.0; // Tanpa smoothing agar deteksi pukulan & analisis frame akurat
      source.connect(analyser);

      const timeBuf = new Float32Array(analyser.fftSize);
      const freqBuf = new Float32Array(analyser.frequencyBinCount);

      const init = createInitialSession();
      sessionRef.current = init;
      setSession(init);
      setMicStatus('active');

      let lastUiSync = 0;

      const tick = (now: number) => {
        if (!audioCtxRef.current) return;

        // Jika hasil sudah terkunci, pertahankan grafik beku & abaikan bunyi berikutnya
        if (sessionRef.current.phase === 'locked') {
          rafRef.current = requestAnimationFrame(tick);
          return;
        }

        analyser.getFloatTimeDomainData(timeBuf);
        analyser.getFloatFrequencyData(freqBuf);

        const metrics = computeFrameMetrics(
          timeBuf,
          freqBuf,
          ctx.sampleRate,
          analyser.fftSize,
        );
        const waveSnap = downsampleWaveform(timeBuf, 140);
        const specSnap = downsampleSpectrum(freqBuf, ctx.sampleRate, analyser.fftSize, 64);

        const nextSession = processAudioFrame(
          sessionRef.current,
          metrics,
          waveSnap,
          specSnap,
          now,
        );

        const phaseChanged = nextSession.phase !== sessionRef.current.phase;
        sessionRef.current = nextSession;

        if (nextSession.phase === 'locked' && nextSession.lockedResult) {
          drawStaticOrFrozenCanvas(
            waveCanvasRef.current,
            specCanvasRef.current,
            nextSession.lockedResult.frozenWaveform,
            nextSession.lockedResult.frozenSpectrum,
            true,
            '',
          );
          setSession(nextSession);
        } else {
          drawStaticOrFrozenCanvas(
            waveCanvasRef.current,
            specCanvasRef.current,
            waveSnap,
            specSnap,
            false,
            '',
          );
          if (phaseChanged || now - lastUiSync > 120) {
            lastUiSync = now;
            setSession(nextSession);
          }
        }

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch {
      audioManager.releaseMicrophoneCapture();
      setMicStatus('denied');
      setErrorMessage(
        'Izin mikrofon belum diberikan. Izinkan mikrofon pada peramban atau gunakan tombol Catat Manual.',
      );
    }
  };

  const handleUnlockAndRetry = () => {
    const unlocked = unlockForRetry(sessionRef.current);
    sessionRef.current = unlocked;
    setSession(unlocked);
    setSavedCurrentLock(false);
  };

  const sampleSummaries = useMemo(() => summarizeSampleTrials(trials), [trials]);
  const activeSampleSummary = sampleSummaries.find(
    (s) => s.sampleLabel === activeSampleLabel,
  );
  const currentSampleRepeatCount = activeSampleSummary?.trials.length ?? 0;

  const conditionSummary = `${micDistanceCm} • ${malletType} • ${strikePoint} • ${supportType}`;

  const handleSaveLockedResult = () => {
    if (session.phase !== 'locked' || !session.lockedResult || savedCurrentLock) return;
    const locked = session.lockedResult;
    const nextTrialNum = currentSampleRepeatCount + 1;

    onAddTrial({
      id: `mic-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
      source: 'mikrofon',
      peakSpectrumHz: locked.dominantHz,
      dominantHz: locked.dominantHz,
      estimatedFundamentalHz: locked.fundamentalHz ?? 0,
      fundamentalReliable: locked.fundamentalReliable,
      signalDb: locked.signalDbfs,
      isWeakSignal: false,
      sampleId: selectedSampleId,
      sampleLabel: activeSampleLabel,
      lengthCm: lengthCm ? Number(lengthCm) : null,
      diameterCm: diameterCm ? Number(diameterCm) : null,
      wallThicknessMm: wallThicknessMm ? Number(wallThicknessMm) : null,
      testCondition: conditionSummary,
      trialNumber: nextTrialNum,
      note: `${activeSampleLabel} — Uji #${nextTrialNum} (${conditionSummary})`,
    });
    setSavedCurrentLock(true);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setManualError('');
    const domHz = Number(manualDominantHz);
    const dbfs = Number(manualDbfs || -20);
    const fundHz = manualFundHz.trim() ? Number(manualFundHz) : 0;

    if (!manualDominantHz || Number.isNaN(domHz) || domHz < 40 || domHz > 4000) {
      setManualError('Masukkan frekuensi dominan antara 40 hingga 4000 Hz.');
      return;
    }
    if (manualFundHz.trim() && (Number.isNaN(fundHz) || fundHz < 40 || fundHz > 4000)) {
      setManualError('Estimasi nada dasar harus antara 40 hingga 4000 Hz.');
      return;
    }
    if (Number.isNaN(dbfs) || dbfs < -96 || dbfs > 0) {
      setManualError('Level sinyal (dBFS) harus antara -96 hingga 0 dBFS.');
      return;
    }

    const nextTrialNum = currentSampleRepeatCount + 1;
    onAddTrial({
      id: `manual-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
      source: 'manual',
      peakSpectrumHz: Math.round(domHz * 10) / 10,
      dominantHz: Math.round(domHz * 10) / 10,
      estimatedFundamentalHz: fundHz > 0 ? Math.round(fundHz * 10) / 10 : 0,
      fundamentalReliable: fundHz > 0,
      signalDb: Math.round(dbfs * 10) / 10,
      isWeakSignal: dbfs < -40,
      sampleId: selectedSampleId,
      sampleLabel: activeSampleLabel,
      lengthCm: lengthCm ? Number(lengthCm) : null,
      diameterCm: diameterCm ? Number(diameterCm) : null,
      wallThicknessMm: wallThicknessMm ? Number(wallThicknessMm) : null,
      testCondition: conditionSummary,
      trialNumber: nextTrialNum,
      note:
        manualNote.trim() ||
        `${activeSampleLabel} — Uji #${nextTrialNum} (${conditionSummary})`,
    });

    setManualDominantHz('');
    setManualFundHz('');
    setManualNote('');
  };

  const isLocked = session.phase === 'locked' && session.lockedResult !== null;

  const statusText = (() => {
    if (micStatus === 'idle') return 'Mikrofon Belum Aktif';
    if (micStatus === 'requesting') return 'Meminta Izin Mikrofon...';
    if (micStatus === 'denied') return 'Izin Mikrofon Ditolak';
    if (micStatus === 'unsupported') return 'Mikrofon Tidak Didukung';
    if (session.phase === 'calibrating') return 'Mengukur Kebisingan Awal...';
    if (session.phase === 'ready') return 'Siap Mengukur';
    if (session.phase === 'capturing') return 'Merekam Pukulan...';
    if (session.phase === 'locked') return 'Hasil Terkunci';
    return 'Coba ukur lagi';
  })();

  const maxChartHz = Math.max(
    450,
    ...sampleSummaries.map((s) => s.medianHz * 1.15),
  );

  return (
    <div className="space-y-5">
      {/* Kartu Utama Bamboo Sound Analyzer */}
      <div className="rounded-2xl bg-[#0F2C1C]/94 border-2 border-[#D99B26]/70 text-[#FCF7EB] p-5 md:p-6 shadow-xl space-y-5">
        {/* Header & Tombol Mikrofon */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold text-[#FCF7EB] tracking-tight">
              Bamboo Sound Analyzer
            </h1>
            <p className="text-xs font-bold uppercase tracking-wider text-[#F3C45B]">
              Pengukur Bunyi
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {micStatus !== 'active' ? (
              <button
                type="button"
                onClick={startMicrophone}
                disabled={micStatus === 'requesting'}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D99B26] hover:bg-[#F3C45B] text-[#1A1005] font-extrabold text-sm cursor-pointer disabled:opacity-60 shadow"
              >
                <Mic className="w-4 h-4" />
                {micStatus === 'requesting' ? 'Meminta Izin...' : 'Aktifkan Mikrofon'}
              </button>
            ) : (
              <button
                type="button"
                onClick={stopMicrophone}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#991B1B] hover:bg-[#B91C1C] text-[#FCF7EB] font-extrabold text-sm cursor-pointer shadow"
              >
                <MicOff className="w-4 h-4" />
                Matikan Mikrofon
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowManual((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#194B2F] hover:bg-[#236540] border border-[#D99B26]/55 text-[#FCF7EB] text-xs font-bold cursor-pointer"
            >
              <ClipboardEdit className="w-4 h-4 text-[#F3C45B]" />
              Catat Manual
            </button>
          </div>
        </div>

        {/* Pilihan Sampel Bilah Bambu & Kondisi Pengujian */}
        <div className="rounded-xl bg-[#091D12]/80 border border-[#D99B26]/40 p-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-5">
              <label
                htmlFor="sample-select"
                className="block text-xs font-bold text-[#F3C45B] mb-1"
              >
                Bilah Bambu yang Diuji ({Math.min(currentSampleRepeatCount, 3)}/3 pengulangan)
              </label>
              <select
                id="sample-select"
                value={selectedSampleId}
                onChange={(e) => handleSelectSample(e.target.value)}
                className="w-full rounded-xl bg-[#143B25] border border-[#D99B26]/55 px-3 py-2 text-sm font-bold text-[#FCF7EB]"
              >
                {slats.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
                <option value="kustom">Sampel Bambu Lainnya</option>
              </select>
            </div>

            {selectedSampleId === 'kustom' && (
              <div className="md:col-span-3">
                <label
                  htmlFor="custom-sample-name"
                  className="block text-xs font-bold text-[#E8DFC8] mb-1"
                >
                  Nama Sampel
                </label>
                <input
                  id="custom-sample-name"
                  type="text"
                  value={customSampleName}
                  onChange={(e) => setCustomSampleName(e.target.value)}
                  className="w-full rounded-xl bg-[#143B25] border border-[#D99B26]/45 px-3 py-2 text-sm text-[#FCF7EB]"
                />
              </div>
            )}

            <div className={selectedSampleId === 'kustom' ? 'md:col-span-4' : 'md:col-span-7'}>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label
                    htmlFor="sample-len"
                    className="block text-[11px] font-bold text-[#D9E6DC] mb-1"
                  >
                    Panjang (cm)
                  </label>
                  <input
                    id="sample-len"
                    type="number"
                    step="0.1"
                    value={lengthCm}
                    onChange={(e) => setLengthCm(e.target.value)}
                    placeholder="Opsional"
                    className="w-full rounded-lg bg-[#143B25] border border-[#D99B26]/45 px-2.5 py-1.5 text-sm text-[#FCF7EB] tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sample-dia"
                    className="block text-[11px] font-bold text-[#D9E6DC] mb-1"
                  >
                    Diameter (cm)
                  </label>
                  <input
                    id="sample-dia"
                    type="number"
                    step="0.1"
                    value={diameterCm}
                    onChange={(e) => setDiameterCm(e.target.value)}
                    placeholder="Opsional"
                    className="w-full rounded-lg bg-[#143B25] border border-[#D99B26]/45 px-2.5 py-1.5 text-sm text-[#FCF7EB] tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sample-wall"
                    className="block text-[11px] font-bold text-[#D9E6DC] mb-1"
                  >
                    Ketebalan (mm)
                  </label>
                  <input
                    id="sample-wall"
                    type="number"
                    step="0.1"
                    value={wallThicknessMm}
                    onChange={(e) => setWallThicknessMm(e.target.value)}
                    placeholder="Opsional"
                    className="w-full rounded-lg bg-[#143B25] border border-[#D99B26]/45 px-2.5 py-1.5 text-sm text-[#FCF7EB] tabular-nums"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Kondisi Pengujian Konsisten */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-[#C5D8CB]">Jarak Mikrofon</span>
              <select
                value={micDistanceCm}
                onChange={(e) => setMicDistanceCm(e.target.value)}
                className="rounded-lg bg-[#143B25] border border-[#2E7D4F]/60 px-2 py-1 text-xs text-[#FCF7EB]"
              >
                <option value="15 cm">15 cm (Disarankan)</option>
                <option value="20 cm">20 cm</option>
                <option value="30 cm">30 cm</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-[#C5D8CB]">Alat Pemukul</span>
              <select
                value={malletType}
                onChange={(e) => setMalletType(e.target.value)}
                className="rounded-lg bg-[#143B25] border border-[#2E7D4F]/60 px-2 py-1 text-xs text-[#FCF7EB]"
              >
                <option value="Pemukul Kayu">Pemukul Kayu</option>
                <option value="Pemukul Karet">Pemukul Karet</option>
                <option value="Stik Bambu">Stik Bambu</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-[#C5D8CB]">Posisi Pukulan</span>
              <select
                value={strikePoint}
                onChange={(e) => setStrikePoint(e.target.value)}
                className="rounded-lg bg-[#143B25] border border-[#2E7D4F]/60 px-2 py-1 text-xs text-[#FCF7EB]"
              >
                <option value="Tengah Bilah">Tengah Bilah</option>
                <option value="Ujung Resonansi">Ujung Resonansi</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-[#C5D8CB]">Penyangga</span>
              <select
                value={supportType}
                onChange={(e) => setSupportType(e.target.value)}
                className="rounded-lg bg-[#143B25] border border-[#2E7D4F]/60 px-2 py-1 text-xs text-[#FCF7EB]"
              >
                <option value="Tali / Busa">Tali / Busa</option>
                <option value="Dipegang Tangan">Dipegang Tangan</option>
              </select>
            </label>
          </div>
        </div>

        {/* Pesan Error Izin */}
        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl bg-[#7F1D1D]/85 border border-[#FCA5A5]/60 px-4 py-3 text-xs sm:text-sm text-[#FEF2F2] flex items-start gap-2.5"
          >
            <AlertTriangle className="w-4 h-4 text-[#FCA5A5] shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Fokus Utama: Angka Frekuensi Dominan + Status Smart Frequency Hold */}
        <div
          className={`rounded-2xl p-5 border-2 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            isLocked
              ? 'bg-[#17462C] border-[#F3C45B]'
              : session.phase === 'retry'
                ? 'bg-[#3D1D14] border-[#F87171]/70'
                : 'bg-[#091D12]/90 border-[#2E7D4F]/70'
          }`}
        >
          <div>
            <div className="flex items-center gap-2">
              {isLocked && <Lock className="w-4 h-4 text-[#F3C45B]" />}
              <span
                className={`text-xs font-extrabold uppercase tracking-wider ${
                  isLocked
                    ? 'text-[#F3C45B]'
                    : session.phase === 'retry'
                      ? 'text-[#FCA5A5]'
                      : 'text-[#86EFAC]'
                }`}
              >
                {statusText}
              </span>
            </div>

            <p className="text-4xl sm:text-5xl font-extrabold font-mono tabular-nums text-[#FCF7EB] mt-1">
              {isLocked && session.lockedResult
                ? `${session.lockedResult.dominantHz} Hz`
                : '— Hz'}
            </p>
            <p className="text-xs text-[#C5D8CB] mt-1">
              {isLocked
                ? `Frekuensi dominan terkunci untuk ${activeSampleLabel}. Suara lain tidak akan mengubah angka ini.`
                : session.phase === 'retry'
                  ? session.retryReason
                  : micStatus === 'active'
                    ? session.phase === 'ready'
                      ? 'Pukul bilah bambu satu kali dengan jelas di dekat mikrofon.'
                      : 'Sedang merekam getaran bunyi bambu...'
                    : 'Tekan "Aktifkan Mikrofon" lalu pukul satu bilah bambu.'}
            </p>
          </div>

          {/* Tombol Aksi Smart Frequency Hold */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {isLocked && (
              <>
                <button
                  type="button"
                  onClick={handleSaveLockedResult}
                  disabled={savedCurrentLock}
                  className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl font-extrabold text-sm cursor-pointer shadow transition-colors ${
                    savedCurrentLock
                      ? 'bg-[#2E7D4F] text-[#FCF7EB] cursor-default'
                      : 'bg-[#D99B26] hover:bg-[#F3C45B] text-[#1A1005]'
                  }`}
                >
                  {savedCurrentLock ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Tersimpan
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Simpan Hasil
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleUnlockAndRetry}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#194B2F] hover:bg-[#236540] border border-[#F3C45B]/60 text-[#FCF7EB] font-bold text-sm cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-[#F3C45B]" />
                  Ukur Lagi
                </button>
              </>
            )}
          </div>
        </div>

        {/* Grafik Gelombang & Spektrum Diperbesar */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[#E8DFC8]">
              Gelombang Bunyi {isLocked ? '(Terkunci)' : ''}
            </span>
            <canvas
              ref={waveCanvasRef}
              width={560}
              height={190}
              className="w-full h-44 sm:h-48 rounded-xl border-2 border-[#266B45] bg-[#07150E]"
            />
          </div>
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[#E8DFC8]">
              Spektrum Frekuensi {isLocked ? '(Terkunci)' : ''}
            </span>
            <canvas
              ref={specCanvasRef}
              width={560}
              height={190}
              className="w-full h-44 sm:h-48 rounded-xl border-2 border-[#266B45] bg-[#07150E]"
            />
          </div>
        </div>

        {/* Menu Detail Pengukuran (Disembunyikan secara default agar UI sederhana) */}
        <div className="border-t border-[#266B45]/60 pt-3">
          <button
            type="button"
            onClick={() => setShowDetails((v) => !v)}
            aria-expanded={showDetails}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F3C45B] hover:underline cursor-pointer"
          >
            {showDetails ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
            Detail Pengukuran
          </button>

          {showDetails && (
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-[#091D12]/90 border border-[#266B45]/70 p-3">
                <p className="text-[#9BB4A5] font-semibold">Estimasi Nada Dasar</p>
                <p className="text-lg font-extrabold font-mono tabular-nums text-[#FCF7EB] mt-0.5">
                  {isLocked && session.lockedResult?.fundamentalReliable
                    ? `${session.lockedResult.fundamentalHz} Hz`
                    : 'Belum cukup andal'}
                </p>
              </div>
              <div className="rounded-xl bg-[#091D12]/90 border border-[#266B45]/70 p-3">
                <p className="text-[#9BB4A5] font-semibold">Level Sinyal Digital</p>
                <p className="text-lg font-extrabold font-mono tabular-nums text-[#FCF7EB] mt-0.5">
                  {isLocked && session.lockedResult
                    ? `${session.lockedResult.signalDbfs} dBFS`
                    : micStatus === 'active'
                      ? `Latar ${session.noiseFloorDbfs} dBFS`
                      : '— dBFS'}
                </p>
              </div>
              <div className="rounded-xl bg-[#091D12]/90 border border-[#266B45]/70 p-3">
                <p className="text-[#9BB4A5] font-semibold">Kestabilan Cuplikan</p>
                <p className="text-lg font-extrabold font-mono tabular-nums text-[#FCF7EB] mt-0.5">
                  {isLocked && session.lockedResult
                    ? `${session.lockedResult.consistencyPct}% (${session.lockedResult.frameCountUsed} frame)`
                    : 'Menunggu pukulan'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Panel Catat Manual (Opsional jika mikrofon tidak tersedia) */}
      {showManual && (
        <form
          onSubmit={handleManualSubmit}
          className="ethno-card rounded-2xl p-5 space-y-4"
        >
          <div>
            <h2 className="text-base font-extrabold text-[#123823]">
              Catat Manual Hasil Pengukuran ({activeSampleLabel})
            </h2>
            <p className="text-xs text-[#3C5947] mt-0.5">
              Gunakan jika perangkat tanpa mikrofon atau mengukur dengan alat pengukur bunyi terpisah.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label
                htmlFor="manual-dom-hz"
                className="block text-xs font-bold text-[#123823] mb-1"
              >
                Frekuensi Dominan (Hz)
              </label>
              <input
                id="manual-dom-hz"
                type="number"
                step="0.1"
                value={manualDominantHz}
                onChange={(e) => setManualDominantHz(e.target.value)}
                placeholder="Contoh: 392"
                className="w-full rounded-xl bg-white border-2 border-[#C78C26]/55 px-3 py-2 text-sm text-[#123823] tabular-nums"
              />
            </div>
            <div>
              <label
                htmlFor="manual-fund-hz"
                className="block text-xs font-bold text-[#123823] mb-1"
              >
                Nada Dasar (Hz, opsional)
              </label>
              <input
                id="manual-fund-hz"
                type="number"
                step="0.1"
                value={manualFundHz}
                onChange={(e) => setManualFundHz(e.target.value)}
                placeholder="Opsional"
                className="w-full rounded-xl bg-white border-2 border-[#C78C26]/55 px-3 py-2 text-sm text-[#123823] tabular-nums"
              />
            </div>
            <div>
              <label
                htmlFor="manual-dbfs"
                className="block text-xs font-bold text-[#123823] mb-1"
              >
                Level Sinyal (dBFS)
              </label>
              <input
                id="manual-dbfs"
                type="number"
                step="0.1"
                value={manualDbfs}
                onChange={(e) => setManualDbfs(e.target.value)}
                className="w-full rounded-xl bg-white border-2 border-[#C78C26]/55 px-3 py-2 text-sm text-[#123823] tabular-nums"
              />
            </div>
            <div>
              <label
                htmlFor="manual-note"
                className="block text-xs font-bold text-[#123823] mb-1"
              >
                Catatan Singkat
              </label>
              <input
                id="manual-note"
                type="text"
                value={manualNote}
                onChange={(e) => setManualNote(e.target.value)}
                placeholder="Contoh: Uji ke-1"
                className="w-full rounded-xl bg-white border-2 border-[#C78C26]/55 px-3 py-2 text-sm text-[#123823]"
              />
            </div>
          </div>

          {manualError && (
            <p
              role="alert"
              className="text-xs font-bold text-[#991B1B] bg-[#FEE2E2] border border-[#F87171] rounded-lg px-3 py-2"
            >
              {manualError}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D99B26] hover:bg-[#F3C45B] text-[#1A1005] font-extrabold text-sm cursor-pointer shadow"
          >
            <Save className="w-4 h-4" />
            Simpan Pengukuran Manual
          </button>
        </form>
      )}

      {/* Ringkasan 3 Pengulangan, Median & Grafik Perbandingan */}
      <div className="ethno-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base md:text-lg font-extrabold text-[#123823] flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#9A5B13]" />
            Perbandingan Pengulangan & Median ({trials.length} Pengukuran)
          </h2>
          <span className="text-xs font-bold text-[#7F4B23]">
            Target: 3 pengukuran valid untuk setiap sampel bambu
          </span>
        </div>

        {sampleSummaries.some((s) => s.needsRecheck) && (
          <div
            role="alert"
            className="rounded-xl bg-[#FDF1D6] border-2 border-[#C7831C] px-4 py-3 text-xs sm:text-sm text-[#452408] font-semibold flex items-start gap-2"
          >
            <AlertTriangle className="w-4 h-4 text-[#9A5B13] shrink-0 mt-0.5" />
            <span>
              Beberapa pengulangan pada sampel yang sama berbeda cukup jauh. Periksa jarak mikrofon, alat pemukul, posisi pukulan, dan kondisi penyangga, lalu lakukan pengukuran ulang.
            </span>
          </div>
        )}

        {sampleSummaries.length === 0 ? (
          <p className="text-sm text-[#3C5947]">
            Belum ada hasil pengukuran tersimpan. Lakukan 3 kali pukulan untuk setiap bilah bambu agar dapat menghitung nilai tengah (median).
          </p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Tabel Ringkasan & Median */}
            <div className="lg:col-span-7 overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b-2 border-[#C78C26]/40 text-xs text-[#7F4B23]">
                    <th className="py-2 pr-2">Sampel Bambu</th>
                    <th className="py-2 pr-2">Ukuran</th>
                    <th className="py-2 pr-2">Pengulangan</th>
                    <th className="py-2 pr-2">Median</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C78C26]/25">
                  {sampleSummaries.map((s) => (
                    <tr key={s.sampleKey} className="text-[#123823]">
                      <td className="py-2.5 pr-2 font-bold">
                        {s.sampleLabel}
                        {s.needsRecheck && (
                          <span className="block text-[11px] font-semibold text-[#B45309]">
                            Selisih tinggi ({s.spreadPct}%) — ukur ulang
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 pr-2 text-xs text-[#3C5947]">
                        {s.lengthCm ? `P ${s.lengthCm}cm` : '—'}
                        {s.diameterCm ? ` • D ${s.diameterCm}cm` : ''}
                      </td>
                      <td className="py-2.5 pr-2 font-mono text-xs tabular-nums">
                        {s.trials
                          .map((t) => `${t.dominantHz ?? t.peakSpectrumHz}`)
                          .join(', ')}{' '}
                        Hz ({s.trials.length}/3)
                      </td>
                      <td className="py-2.5 pr-2 font-mono font-extrabold tabular-nums text-[#144229]">
                        {s.medianHz} Hz
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Grafik Batang Perbandingan Median */}
            <div className="lg:col-span-5 rounded-xl bg-white/85 border border-[#C78C26]/45 p-3.5 space-y-2.5">
              <p className="text-xs font-extrabold text-[#123823]">
                Grafik Median Frekuensi Dominan (Hz)
              </p>
              <div className="space-y-2">
                {sampleSummaries.map((s) => {
                  const pct = Math.min(100, Math.round((s.medianHz / maxChartHz) * 100));
                  return (
                    <div key={s.sampleKey} className="space-y-0.5">
                      <div className="flex justify-between text-xs font-bold text-[#123823]">
                        <span className="truncate pr-2">{s.sampleLabel}</span>
                        <span className="font-mono tabular-nums shrink-0">
                          {s.medianHz} Hz
                        </span>
                      </div>
                      <div className="h-3.5 rounded-full bg-[#E6ECE8] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#144229] to-[#D99B26]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Daftar Detail Semua Catatan Pengulangan (Bisa Hapus) */}
        {trials.length > 0 && (
          <details className="pt-2 border-t border-[#C78C26]/30">
            <summary className="text-xs font-bold text-[#7F4B23] cursor-pointer">
              Lihat Daftar Lengkap ({trials.length} catatan)
            </summary>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#C78C26]/35 text-[#7F4B23]">
                    <th className="py-1.5 pr-2">Waktu</th>
                    <th className="py-1.5 pr-2">Sampel</th>
                    <th className="py-1.5 pr-2">Frekuensi</th>
                    <th className="py-1.5 pr-2">Sinyal</th>
                    <th className="py-1.5 text-right">Hapus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C78C26]/20">
                  {trials.map((t) => (
                    <tr key={t.id}>
                      <td className="py-1.5 pr-2 font-mono tabular-nums text-[#3C5947]">
                        {t.timestamp}
                      </td>
                      <td className="py-1.5 pr-2 font-semibold text-[#123823]">
                        {t.sampleLabel || t.note}
                      </td>
                      <td className="py-1.5 pr-2 font-mono font-bold tabular-nums text-[#9A5B13]">
                        {t.dominantHz ?? t.peakSpectrumHz} Hz
                      </td>
                      <td className="py-1.5 pr-2 font-mono tabular-nums text-[#3C5947]">
                        {t.signalDb} dBFS
                      </td>
                      <td className="py-1.5 text-right">
                        <button
                          type="button"
                          onClick={() => onRemoveTrial(t.id)}
                          aria-label={`Hapus catatan ${t.sampleLabel || t.note}`}
                          className="p-1 rounded text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        )}
      </div>
    </div>
  );
};
