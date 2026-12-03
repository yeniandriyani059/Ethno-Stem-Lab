import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  PlusCircle,
  RotateCcw,
  Trash2,
  Volume2,
} from 'lucide-react';
import type { BambooSlatSpec, InvestigationTrial } from '../../types/lab';
import { OFFICIAL_ASSETS } from '../../data/curriculum';
import { computeIllustrativeHz } from '../../utils/labLogic';
import { audioManager } from '../../utils/audioManager';
import { Calung3DCanvas } from '../Calung3DCanvas';
import {
  InfographicZoomCard,
  MascotHintBanner,
  MissionGuideStrip,
  MissionStageFooter,
} from '../EthnoArtwork';

interface InvestigateMissionProps {
  slats: BambooSlatSpec[];
  trials: InvestigationTrial[];
  completed: boolean;
  onUpdateSlat: (
    slatId: string,
    patch: Partial<{ lengthCm: number; diameterCm: number; wallThicknessMm: number }>,
  ) => void;
  onResetSlats: () => void;
  onAddTrial: (trial: InvestigationTrial) => void;
  onClearTrials: () => void;
  onComplete: () => void;
  onBackToMap: () => void;
  onGoNext: () => void;
}

export const InvestigateMission: React.FC<InvestigateMissionProps> = ({
  slats,
  trials,
  completed,
  onUpdateSlat,
  onResetSlats,
  onAddTrial,
  onClearTrials,
  onComplete,
  onBackToMap,
  onGoNext,
}) => {
  const [stage, setStage] = useState(1);
  const [selectedSlatId, setSelectedSlatId] = useState(slats[0]?.id ?? 'bilah-1');
  const [strikeCount, setStrikeCount] = useState(0);
  const [lastStruck, setLastStruck] = useState<{
    label: string;
    hz: number;
  } | null>(null);
  const [strikeTrigger, setStrikeTrigger] = useState<{
    slatId: string;
    seq: number;
  } | null>(null);
  const [trialNote, setTrialNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [stage]);

  useEffect(() => {
    return () => {
      audioManager.stopSimulationAudio();
    };
  }, []);

  const activeIndex = Math.max(
    0,
    slats.findIndex((s) => s.id === selectedSlatId),
  );
  const activeSlat = slats[activeIndex] ?? slats[0];
  const currentHz = computeIllustrativeHz(
    activeSlat.lengthCm,
    activeSlat.diameterCm,
    activeSlat.wallThicknessMm,
  );

  const strikeSlat = (spec: BambooSlatSpec) => {
    const hz = computeIllustrativeHz(
      spec.lengthCm,
      spec.diameterCm,
      spec.wallThicknessMm,
    );
    setSelectedSlatId(spec.id);
    setStrikeCount((c) => c + 1);
    setLastStruck({ label: spec.label, hz });
    setStrikeTrigger((prev) => ({ slatId: spec.id, seq: (prev?.seq ?? 0) + 1 }));
    audioManager.playSimulationStrike(hz, 680, 0.36);
  };

  useEffect(() => {
    if (stage !== 1) return;
    const handleKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < slats.length) {
        strikeSlat(slats[idx]);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [slats, stage]);

  const handleSaveTrial = () => {
    setErrorMsg('');
    const nextNum = trials.length + 1;
    onAddTrial({
      id: `inv-${Date.now()}`,
      trialNumber: nextNum,
      slatNumber: activeIndex + 1,
      timestamp: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
      slatId: activeSlat.id,
      slatLabel: activeSlat.label,
      lengthCm: activeSlat.lengthCm,
      diameterCm: activeSlat.diameterCm,
      wallThicknessMm: activeSlat.wallThicknessMm,
      illustrativeHz: currentHz,
      note: trialNote.trim() || 'Pengamatan lab 3D',
    });
    setTrialNote('');
  };

  const handleCompleteAndNext = () => {
    setErrorMsg('');
    if (trials.length === 0) {
      setErrorMsg('Klik "Catat Percobaan" di Tahap 1 minimal 1 kali dulu ya.');
      return;
    }
    onComplete();
    onGoNext();
  };

  const mascotPrompt =
    strikeCount === 0
      ? 'Coba pukul bilah paling panjang dulu!'
      : strikeCount === 1
        ? 'Bandingkan dengan bilah paling pendek, ya!'
        : trials.length === 0
          ? `${lastStruck?.label} = ${lastStruck?.hz} Hz (Simulasi). Klik Catat Percobaan!`
          : 'Hebat! Data percobaan sudah tersimpan ke Jurnal. Klik Lanjutkan untuk melihat tabelnya.';

  return (
    <div className="space-y-3">
      <MissionGuideStrip
        character="banyu"
        instruction={
          stage === 1
            ? 'Ketuk bilah calung dan ubah ukurannya untuk mendengar perbedaan bunyinya.'
            : 'Periksa catatan percobaanmu lalu lanjut ke Misi 4.'
        }
      />

      {stage === 1 && (
        <div className="space-y-3">
          <MascotHintBanner
            tone={trials.length > 0 ? 'green' : 'gold'}
            message={mascotPrompt}
          />

          {/* Fokus Utama: Area Calung 3D Besar + Panel Kontrol Sederhana */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
            <div className="lg:col-span-8 flex flex-col gap-2">
              <div className="relative h-[430px] sm:h-[500px] lg:h-[560px] rounded-3xl border-2 border-[#D99B26]/80 overflow-hidden bg-[#0c2419] shadow-xl">
                <Calung3DCanvas
                  mode="lab"
                  slats={slats}
                  workshopSlots={slats.map((s) => s.id)}
                  selectedSlatId={selectedSlatId}
                  selectedSlotIndex={null}
                  onSelectSlat={(id) => setSelectedSlatId(id)}
                  onStrikeSlat={(spec, hz) => {
                    setSelectedSlatId(spec.id);
                    setStrikeCount((c) => c + 1);
                    setLastStruck({ label: spec.label, hz });
                    audioManager.playSimulationStrike(hz, 680, 0.36);
                  }}
                  cameraPresetTrigger={null}
                  strikeTrigger={strikeTrigger}
                />

                <div className="pointer-events-none absolute top-3 inset-x-3 flex flex-wrap items-center justify-between gap-1.5">
                  <span className="rounded-xl bg-[#081A11]/90 border border-[#D99B26]/65 px-2.5 sm:px-3 py-1 text-[11px] font-extrabold text-[#FCF7EB]">
                    Simulasi Virtual 3D
                  </span>
                  <span className="rounded-xl bg-[#081A11]/92 border border-[#D99B26]/80 px-2.5 sm:px-3.5 py-1 text-[11px] sm:text-xs md:text-sm font-extrabold font-mono tabular-nums text-[#F3C45B]">
                    {lastStruck
                      ? `${lastStruck.label}: ${lastStruck.hz} Hz (Simulasi)`
                      : `${activeSlat.label}: ${currentHz} Hz (Simulasi)`}
                  </span>
                </div>

                <div className="pointer-events-none absolute bottom-3 inset-x-3 flex justify-start">
                  <span className="rounded-lg bg-black/70 px-2.5 py-1 text-[10px] sm:text-[11px] font-semibold text-[#E8DFC8] leading-snug">
                    Seret untuk putar • Cubit/gulir untuk zoom • Ketuk bilah
                  </span>
                </div>
              </div>

              {/* Tombol Pukul 1–5 (Tanpa tombol preset kamera Depan/Samping/Atas/Reset) */}
              <div className="ethno-card rounded-2xl p-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {slats.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => strikeSlat(s)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                        s.id === activeSlat.id
                          ? 'bg-[#D99B26] text-[#1D1206] shadow'
                          : 'bg-[#144229] text-[#FCF7EB] hover:bg-[#1E5B3A]'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Pukul [{idx + 1}]
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Panel Pengaturan Bambu Sederhana */}
            <div className="lg:col-span-4 ethno-card rounded-3xl p-4 flex flex-col justify-between gap-3.5">
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm md:text-base font-extrabold text-[#123823] truncate">
                    {activeSlat.label}
                  </h2>
                  <button
                    type="button"
                    onClick={onResetSlats}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#9A5B13] hover:underline shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Ukuran
                  </button>
                </div>

                {/* Pilihan Bilah Langsung */}
                <div className="grid grid-cols-5 gap-1.5">
                  {slats.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSlatId(s.id)}
                      className={`py-1.5 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer ${
                        s.id === activeSlat.id
                          ? 'bg-[#D99B26] text-[#1D1206] border-[#9A5B13]'
                          : 'bg-white text-[#123823] border-[#C78C26]/45 hover:bg-[#FDF1D6]'
                      }`}
                    >
                      B{idx + 1}
                    </button>
                  ))}
                </div>

                {/* Frekuensi Simulasi */}
                <div className="rounded-xl bg-[#FDF1D6] border border-[#C7831C]/60 px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#452408]">Frekuensi Simulasi</span>
                  <span className="text-base md:text-lg font-extrabold font-mono tabular-nums text-[#9A5B13]">
                    {currentHz} Hz
                  </span>
                </div>

                {/* 3 Slider Bebas (Panjang, Diameter, Ketebalan) */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <img
                      src={OFFICIAL_ASSETS.props.mistarKayu}
                      alt="Mistar"
                      className="w-7 h-7 object-contain shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between text-xs mb-0.5">
                        <label htmlFor="slider-length" className="font-bold text-[#123823]">
                          Panjang
                        </label>
                        <span className="font-mono font-extrabold tabular-nums text-[#9A5B13]">
                          {activeSlat.lengthCm} cm
                        </span>
                      </div>
                      <input
                        id="slider-length"
                        type="range"
                        min={20}
                        max={55}
                        step={1}
                        value={activeSlat.lengthCm}
                        onChange={(e) =>
                          onUpdateSlat(activeSlat.id, { lengthCm: Number(e.target.value) })
                        }
                        className="w-full accent-[#D99B26]"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <img
                      src={OFFICIAL_ASSETS.props.jangkaSorong}
                      alt="Diameter"
                      className="w-7 h-7 object-contain shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between text-xs mb-0.5">
                        <label htmlFor="slider-diameter" className="font-bold text-[#123823]">
                          Diameter
                        </label>
                        <span className="font-mono font-extrabold tabular-nums text-[#9A5B13]">
                          {activeSlat.diameterCm.toFixed(1)} cm
                        </span>
                      </div>
                      <input
                        id="slider-diameter"
                        type="range"
                        min={3.2}
                        max={6.5}
                        step={0.1}
                        value={activeSlat.diameterCm}
                        onChange={(e) =>
                          onUpdateSlat(activeSlat.id, { diameterCm: Number(e.target.value) })
                        }
                        className="w-full accent-[#D99B26]"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <img
                      src={OFFICIAL_ASSETS.props.meteranGulung}
                      alt="Tebal"
                      className="w-7 h-7 object-contain shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between text-xs mb-0.5">
                        <label htmlFor="slider-wall" className="font-bold text-[#123823]">
                          Ketebalan
                        </label>
                        <span className="font-mono font-extrabold tabular-nums text-[#9A5B13]">
                          {activeSlat.wallThicknessMm.toFixed(1)} mm
                        </span>
                      </div>
                      <input
                        id="slider-wall"
                        type="range"
                        min={3.5}
                        max={8.0}
                        step={0.1}
                        value={activeSlat.wallThicknessMm}
                        onChange={(e) =>
                          onUpdateSlat(activeSlat.id, { wallThicknessMm: Number(e.target.value) })
                        }
                        className="w-full accent-[#D99B26]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Catatan Siswa & Tombol Catat Percobaan */}
              <div className="space-y-2 pt-2.5 border-t border-[#C78C26]/30">
                <textarea
                  rows={2}
                  value={trialNote}
                  onChange={(e) => setTrialNote(e.target.value)}
                  placeholder='Apa yang kamu amati? Contoh: "Bambu semakin pendek, nada semakin tinggi."'
                  aria-label="Apa yang kamu amati?"
                  className="w-full rounded-xl bg-white border-2 border-[#C78C26]/45 px-2.5 py-1.5 text-xs text-[#123823] resize-none"
                />
                <button
                  type="button"
                  onClick={handleSaveTrial}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#D99B26] hover:bg-[#EBB33E] text-[#1D1206] text-xs md:text-sm font-extrabold cursor-pointer shadow"
                >
                  <PlusCircle className="w-4 h-4" />
                  Catat Percobaan ({trials.length})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 ethno-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-[#123823]">
                  Data Percobaan Lab 3D (Simulasi)
                </h2>
                <p className="text-[11px] font-semibold text-[#5C3416]">
                  Tersimpan otomatis ke Jurnal (berbeda dari pengukuran mikrofon di Misi 6).
                </p>
              </div>
              {trials.length > 0 && (
                <button
                  type="button"
                  onClick={onClearTrials}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#991B1B] hover:underline shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Hapus
                </button>
              )}
            </div>

            {trials.length === 0 ? (
              <div className="rounded-xl bg-[#FDF1D6] p-4 space-y-2">
                <p className="text-sm font-bold text-[#452408]">
                  Belum ada data percobaan.
                </p>
                <button
                  type="button"
                  onClick={() => setStage(1)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#144229] text-[#FCF7EB] text-xs font-bold cursor-pointer"
                >
                  Kembali ke Lab 3D
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs md:text-sm border-collapse">
                  <thead>
                    <tr className="border-b-2 border-[#C78C26]/40 text-[#5C3416]">
                      <th className="py-2 pr-3">Bilah</th>
                      <th className="py-2 pr-3">Ukuran (P / D / T)</th>
                      <th className="py-2 pr-3">Frekuensi</th>
                      <th className="py-2">Catatan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C78C26]/25 text-[#123823]">
                    {trials.map((t) => (
                      <tr key={t.id}>
                        <td className="py-2 pr-3 font-bold">{t.slatLabel}</td>
                        <td className="py-2 pr-3 font-mono text-xs tabular-nums">
                          {t.lengthCm} cm / {t.diameterCm.toFixed(1)} cm / {t.wallThicknessMm.toFixed(1)} mm
                        </td>
                        <td className="py-2 pr-3 font-mono font-bold tabular-nums text-[#9A5B13]">
                          {t.illustrativeHz} Hz (Simulasi)
                        </td>
                        <td className="py-2 text-xs">{t.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {errorMsg && (
              <p role="alert" className="text-xs font-bold text-[#991B1B]">
                {errorMsg}
              </p>
            )}

            <button
              type="button"
              onClick={() => {
                if (trials.length === 0) {
                  setErrorMsg('Klik "Catat Percobaan" di Tahap 1 minimal 1 kali dulu ya.');
                  return;
                }
                setErrorMsg('');
                onComplete();
              }}
              disabled={trials.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#144229] hover:bg-[#1E5B3A] disabled:opacity-50 text-[#FCF7EB] text-xs md:text-sm font-extrabold cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
              Selesaikan Misi 3
            </button>
          </div>

          <div className="lg:col-span-5">
            <InfographicZoomCard
              src={OFFICIAL_ASSETS.infoAlatUkurStem}
              title="Alat Ukur STEM"
              caption="Klik gambar untuk memperbesar."
            />
          </div>
        </div>
      )}

      <MissionStageFooter
        stage={stage}
        totalStages={2}
        prevLabel={stage === 1 ? 'Peta Misi' : 'Sebelumnya'}
        nextLabel={stage === 1 ? 'Lanjutkan' : completed ? 'Lanjut Misi 4' : 'Selesaikan & Lanjutkan'}
        onPrev={() => (stage === 1 ? onBackToMap() : setStage(1))}
        onNext={() => (stage === 1 ? setStage(2) : handleCompleteAndNext())}
      />
    </div>
  );
};
