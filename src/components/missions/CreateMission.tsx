import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  Volume2,
  Wand2,
  X,
} from 'lucide-react';
import { LAB_IDENTITY, OFFICIAL_ASSETS } from '../../data/curriculum';
import type { BambooSlatSpec } from '../../types/lab';
import { checkSlatOrder, computeIllustrativeHz } from '../../utils/labLogic';
import { audioManager } from '../../utils/audioManager';
import { Calung3DCanvas, type CameraPreset } from '../Calung3DCanvas';
import {
  InfographicZoomCard,
  MascotHintBanner,
  MissionGuideStrip,
  MissionStageFooter,
} from '../EthnoArtwork';

interface CreateMissionProps {
  slats: BambooSlatSpec[];
  workshopSlots: (string | null)[];
  safetyChecked: boolean;
  completed: boolean;
  onAssignSlot: (slotIndex: number, slatId: string | null) => void;
  onAutoAssemble: () => void;
  onClearSlots: () => void;
  onSafetyChange: (checked: boolean) => void;
  onComplete: () => void;
  onBackToMap: () => void;
  onGoNext: () => void;
}

export const CreateMission: React.FC<CreateMissionProps> = ({
  slats,
  workshopSlots,
  safetyChecked,
  completed,
  onAssignSlot,
  onAutoAssemble,
  onClearSlots,
  onSafetyChange,
  onComplete,
  onBackToMap,
  onGoNext,
}) => {
  const [stage, setStage] = useState(1);
  const [selectedSlatId, setSelectedSlatId] = useState(slats[0]?.id ?? 'bilah-1');
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(0);
  const [draggedSlatId, setDraggedSlatId] = useState<string | null>(null);
  const [cameraTrigger, setCameraTrigger] = useState<{
    preset: CameraPreset;
    seq: number;
  } | null>(null);
  const [strikeTrigger, setStrikeTrigger] = useState<{
    slatId: string;
    seq: number;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [stage]);

  useEffect(() => {
    return () => {
      audioManager.stopSimulationAudio();
    };
  }, []);

  const { isComplete, isOrderedLowToHigh } = checkSlatOrder(workshopSlots, slats);
  const filledCount = workshopSlots.filter(Boolean).length;

  const handleAssignSelectedToSlot = (slotIdx: number, slatIdToPlace?: string) => {
    const targetId = slatIdToPlace ?? selectedSlatId;
    if (!targetId) return;
    onAssignSlot(slotIdx, targetId);
    setSelectedSlotIndex(slotIdx);
    const spec = slats.find((s) => s.id === targetId);
    if (spec) {
      const hz = computeIllustrativeHz(spec.lengthCm, spec.diameterCm, spec.wallThicknessMm);
      audioManager.playSimulationStrike(hz, 460, 0.25);
    }
  };

  useEffect(() => {
    if (stage !== 1) return;
    const handleKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < 5) {
        handleAssignSelectedToSlot(idx);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedSlatId, slats, stage]);

  const handleTestStrikeSlot = (slotIdx: number) => {
    const id = workshopSlots[slotIdx];
    if (!id) return;
    const spec = slats.find((s) => s.id === id);
    if (!spec) return;
    const hz = computeIllustrativeHz(spec.lengthCm, spec.diameterCm, spec.wallThicknessMm);
    setStrikeTrigger((prev) => ({ slatId: spec.id, seq: (prev?.seq ?? 0) + 1 }));
    audioManager.playSimulationStrike(hz, 650, 0.35);
  };

  const validateAndFinish = (): boolean => {
    setErrorMsg('');
    if (!isComplete) {
      setErrorMsg('Pasang semua 5 bilah ke dalam slot rangka 3D dulu ya.');
      return false;
    }
    if (!safetyChecked) {
      setErrorMsg('Centang persetujuan keselamatan kerja dulu ya.');
      return false;
    }
    onComplete();
    return true;
  };

  const mascotTone = !isComplete
    ? 'gold'
    : isOrderedLowToHigh
      ? 'green'
      : 'amber';

  const mascotHint = !isComplete
    ? `Seret bilah ke rangka 3D atau tekan angka 1–5! (${filledCount}/5 terpasang)`
    : isOrderedLowToHigh
      ? 'Mantap! Semua 5 bilah terpasang rapi dari panjang ke pendek!'
      : 'Semua slot terisi! Coba urutkan dari terpanjang ke terpendek.';

  return (
    <div className="space-y-4">
      <MissionGuideStrip
        character="banyu"
        instruction={
          stage === 1
            ? 'Pasang 5 bilah bambu ke rangka 3D lalu uji pukul!'
            : 'Cek simpul tali aman dan setujui aturan keselamatan kerja.'
        }
      />

      {stage === 1 && (
        <div className="space-y-3">
          <MascotHintBanner message={mascotHint} tone={mascotTone} />

          {/* Fokus Utama: Bengkel 3D */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
            <div className="lg:col-span-8 flex flex-col gap-2">
              <div className="relative h-[400px] sm:h-[460px] lg:h-[500px] rounded-3xl border-2 border-[#D99B26]/80 overflow-hidden bg-[#0c2419] shadow-xl">
                <Calung3DCanvas
                  mode="workshop"
                  slats={slats}
                  workshopSlots={workshopSlots}
                  selectedSlatId={selectedSlatId}
                  selectedSlotIndex={selectedSlotIndex}
                  onSelectSlat={(id) => setSelectedSlatId(id)}
                  onSelectSlot={(idx) => setSelectedSlotIndex(idx)}
                  onAssignSlot={(idx, id) => handleAssignSelectedToSlot(idx, id)}
                  onStrikeSlat={(spec, hz) => audioManager.playSimulationStrike(hz, 650, 0.35)}
                  cameraPresetTrigger={cameraTrigger}
                  strikeTrigger={strikeTrigger}
                />

                <div className="pointer-events-none absolute top-3 right-3 flex justify-end">
                  <span className="rounded-xl bg-[#081A11]/92 border border-[#D99B26]/80 px-3 py-1.5 text-xs font-extrabold font-mono text-[#F3C45B]">
                    {filledCount}/5 Terpasang
                  </span>
                </div>
              </div>

              <div className="ethno-card rounded-2xl p-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onAutoAssemble}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#144229] hover:bg-[#1E5B3A] border border-[#D99B26]/60 text-xs font-bold text-[#FAF6EE] cursor-pointer"
                  >
                    <Wand2 className="w-3.5 h-3.5 text-[#F3C45B]" />
                    Rakit Otomatis
                  </button>
                  <button
                    type="button"
                    onClick={onClearSlots}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#F4EAD2] border border-[#C78C26]/60 text-xs font-bold text-[#5C3416] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Kosongkan
                  </button>
                </div>

                <div className="flex items-center gap-1 text-xs">
                  {(['front', 'side', 'top', 'reset'] as CameraPreset[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() =>
                        setCameraTrigger((prev) => ({ preset: p, seq: (prev?.seq ?? 0) + 1 }))
                      }
                      className="px-2 py-1 rounded-lg bg-[#5C3416] hover:bg-[#7F4B23] text-[#FCF7EB] font-semibold cursor-pointer"
                    >
                      {p === 'front'
                        ? 'Depan'
                        : p === 'side'
                          ? 'Samping'
                          : p === 'top'
                            ? 'Atas'
                            : 'Reset'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Panel Rakit Ringkas (~33% Area) */}
            <div className="lg:col-span-4 ethno-card rounded-3xl p-4 space-y-3.5">
              <div>
                <p className="text-xs font-extrabold text-[#123823] mb-1.5">
                  1. Pilih / Seret Bilah
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {slats.map((slat) => {
                    const placedSlotIdx = workshopSlots.indexOf(slat.id);
                    const isSelected = selectedSlatId === slat.id;
                    return (
                      <button
                        key={slat.id}
                        type="button"
                        draggable
                        onDragStart={() => {
                          setDraggedSlatId(slat.id);
                          setSelectedSlatId(slat.id);
                        }}
                        onClick={() => setSelectedSlatId(slat.id)}
                        className={`flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl border-2 text-left text-xs transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#144229] border-[#D99B26] text-[#FAF6EE]'
                            : 'bg-white/85 border-[#C78C26]/40 text-[#123823] hover:bg-[#FDF6E4]'
                        }`}
                      >
                        <span className="font-bold truncate">
                          {slat.label} ({slat.lengthCm} cm)
                        </span>
                        <span
                          className={`font-mono text-[11px] font-bold shrink-0 ${
                            isSelected ? 'text-[#F3C45B]' : 'text-[#7F4B23]'
                          }`}
                        >
                          {placedSlotIdx !== -1 ? `Slot ${placedSlotIdx + 1}` : 'Rak'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-extrabold text-[#123823] mb-1.5">
                  2. Slot Rangka (Klik / Tekan 1–5)
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {workshopSlots.map((assignedId, idx) => {
                    const assignedSlat = slats.find((s) => s.id === assignedId);
                    return (
                      <div
                        key={idx}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          const id = draggedSlatId ?? selectedSlatId;
                          if (id) handleAssignSelectedToSlot(idx, id);
                          setDraggedSlatId(null);
                        }}
                        className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border-2 transition-colors ${
                          assignedSlat
                            ? 'bg-[#EAF5EC] border-[#2E7D4F]'
                            : 'bg-white/80 border-dashed border-[#C78C26]/70'
                        }`}
                      >
                        <p className="text-xs font-bold text-[#123823] truncate">
                          Slot {idx + 1}
                          {assignedSlat ? `: ${assignedSlat.lengthCm}cm` : ''}
                        </p>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleAssignSelectedToSlot(idx)}
                            className="px-2 py-1 rounded-lg bg-[#D99B26] hover:bg-[#F3C45B] text-[#1A1205] text-[11px] font-extrabold cursor-pointer"
                          >
                            Pasang
                          </button>

                          {assignedSlat && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleTestStrikeSlot(idx)}
                                aria-label={`Uji pukul slot ${idx + 1}`}
                                className="p-1.5 rounded-lg bg-[#144229] hover:bg-[#1E5B3A] text-[#FAF6EE] cursor-pointer"
                              >
                                <Volume2 className="w-3 h-3 text-[#F3C45B]" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onAssignSlot(idx, null)}
                                aria-label={`Lepas bilah dari slot ${idx + 1}`}
                                className="p-1.5 rounded-lg bg-[#FEE2E2] hover:bg-[#FECACA] text-[#991B1B] cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5">
            <InfographicZoomCard
              src={OFFICIAL_ASSETS.infoTaliPengikat}
              title="Panduan Tali Pengikat"
              caption="Klik gambar untuk memperbesar."
            />
          </div>

          <div className="lg:col-span-7 ethno-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={OFFICIAL_ASSETS.props.pemukul}
                alt="Pemukul calung"
                className="w-14 h-14 object-contain shrink-0"
              />
              <p className="text-xs md:text-sm font-semibold text-[#2D4F3B]">
                {LAB_IDENTITY.prototypeDisclaimer}
              </p>
            </div>

            <label className="flex items-start gap-2.5 text-xs md:text-sm text-[#452408] bg-[#FDF1D6] border-2 border-[#C7831C]/70 rounded-xl p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={safetyChecked}
                onChange={(e) => onSafetyChange(e.target.checked)}
                className="mt-0.5 accent-[#144229] w-4 h-4 shrink-0"
              />
              <span>
                <strong>Keselamatan Proyek Fisik:</strong> {LAB_IDENTITY.safetyNotice}
              </span>
            </label>

            {errorMsg && (
              <p
                role="alert"
                className="text-xs font-bold text-[#991B1B] bg-[#FEE2E2] rounded-lg px-3 py-2 flex items-center gap-1.5"
              >
                <ShieldAlert className="w-4 h-4 shrink-0" />
                {errorMsg}
              </p>
            )}

            <button
              type="button"
              onClick={validateAndFinish}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#144229] hover:bg-[#1E5B3A] text-[#FAF6EE] text-sm font-extrabold cursor-pointer shadow"
            >
              <CheckCircle2 className="w-4 h-4 text-[#F3C45B]" />
              Selesaikan Misi 5
            </button>
          </div>
        </div>
      )}

      <MissionStageFooter
        stage={stage}
        totalStages={2}
        prevLabel={stage === 1 ? 'Peta Misi' : 'Sebelumnya'}
        nextLabel={stage === 1 ? 'Lanjutkan' : completed ? 'Lanjut Misi 6' : 'Selesaikan & Lanjutkan'}
        onPrev={() => (stage === 1 ? onBackToMap() : setStage(1))}
        onNext={() => {
          if (stage === 1) {
            setStage(2);
          } else if (completed) {
            onGoNext();
          } else if (validateAndFinish()) {
            onGoNext();
          }
        }}
      />
    </div>
  );
};
