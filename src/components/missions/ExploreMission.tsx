import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { NUSANTARA_INSTRUMENTS } from '../../data/curriculum';
import { audioManager } from '../../utils/audioManager';
import {
  getValidVisitedExploreIds,
  isExploreMissionComplete,
} from '../../utils/labLogic';
import { CulturalAudioPlayer } from '../CulturalAudioPlayer';
import {
  MascotHintBanner,
  MissionGuideStrip,
  MissionStageFooter,
} from '../EthnoArtwork';

interface ExploreMissionProps {
  visitedIds: string[];
  completed: boolean;
  onVisitInstrument: (id: string) => void;
  onComplete: () => void;
  onBackToMap: () => void;
  onGoNext: () => void;
}

export const ExploreMission: React.FC<ExploreMissionProps> = ({
  visitedIds,
  completed,
  onVisitInstrument,
  onComplete,
  onBackToMap,
  onGoNext,
}) => {
  const [stage, setStage] = useState(1);
  const [activeId, setActiveId] = useState(NUSANTARA_INSTRUMENTS[0].id);
  const [comparisonAnswer, setComparisonAnswer] = useState('');
  const [feedback, setFeedback] = useState('');

  const validVisited = useMemo(
    () => getValidVisitedExploreIds(visitedIds),
    [visitedIds],
  );
  const allVisited = isExploreMissionComplete(validVisited);

  useEffect(() => {
    window.scrollTo(0, 0);
    // Hentikan audio alat musik saat berpindah tahap misi
    if (stage !== 1) {
      audioManager.stopCulturalAudio();
    }
  }, [stage]);

  useEffect(() => {
    return () => {
      audioManager.stopCulturalAudio();
    };
  }, []);

  const selected =
    NUSANTARA_INSTRUMENTS.find((i) => i.id === activeId) ?? NUSANTARA_INSTRUMENTS[0];

  const handleSelectInstrument = (id: string) => {
    if (id !== activeId) {
      audioManager.stopCulturalAudio();
    }
    setActiveId(id);
    onVisitInstrument(id);
  };

  const submitExploreComplete = (): boolean => {
    if (!allVisited) {
      setFeedback(
        `Lihat semua 6 alat musik pada Tahap 1 dulu ya (${validVisited.length}/6 dilihat).`,
      );
      return false;
    }
    if (comparisonAnswer.trim().length < 12) {
      setFeedback('Tulis kesimpulan singkat (min. 12 huruf).');
      return false;
    }
    setFeedback('');
    onComplete();
    return true;
  };

  const handleNext = () => {
    if (stage < 3) {
      setStage((s) => s + 1);
      return;
    }
    if (completed && comparisonAnswer.trim().length === 0) {
      onGoNext();
      return;
    }
    if (submitExploreComplete()) {
      onGoNext();
    }
  };

  const instruction =
    stage === 1
      ? `Klik keenam alat musik Nusantara (${validVisited.length}/6 dilihat).`
      : stage === 2
        ? 'Bandingkan daerah asal, bahan, dan cara memainkannya.'
        : 'Tulis keunikan Calung dibanding 5 alat musik lainnya.';

  return (
    <div className="space-y-4">
      <MissionGuideStrip character="laras" instruction={instruction} />

      {stage === 1 && (
        <div className="space-y-4">
          {/* 6 Kartu Pilihan Alat Musik Nusantara */}
          <div
            role="list"
            aria-label="Daftar 6 alat musik Nusantara"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3"
          >
            {NUSANTARA_INSTRUMENTS.map((inst) => {
              const isActive = inst.id === selected.id;
              const isVisited = validVisited.includes(inst.id);
              return (
                <button
                  key={inst.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleSelectInstrument(inst.id)}
                  className={`group rounded-2xl border-2 p-3 text-center transition-all cursor-pointer flex flex-col items-center justify-between gap-2 ${
                    isActive
                      ? 'bg-[#FDF1D6] border-[#D99B26] shadow-lg ring-2 ring-[#F3C45B]/70'
                      : 'bg-[#FCF7EB]/92 border-[#C78C26]/40 hover:bg-white hover:border-[#D99B26]'
                  }`}
                >
                  <img
                    src={inst.imageUrl}
                    alt={inst.name}
                    className="w-20 h-20 sm:w-24 sm:h-24 object-contain drop-shadow-sm transition-transform group-hover:scale-105"
                  />
                  <div className="space-y-0.5">
                    <span className="block text-xs sm:text-sm font-extrabold text-[#123823] leading-tight">
                      {inst.name}
                    </span>
                    <span
                      className={`block text-[11px] font-bold ${
                        isVisited ? 'text-[#1E6B42]' : 'text-[#8C5318]'
                      }`}
                    >
                      {isVisited ? 'Sudah dilihat ✓' : 'Klik lihat'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Satu Panel Informasi Utama Alat Musik Terpilih */}
          <section
            aria-label={`Detail ${selected.name}`}
            className="ethno-card rounded-3xl p-5 md:p-6 space-y-5"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-4 rounded-2xl bg-[#FDF5E2] border border-[#C78C26]/35 p-4 flex items-center justify-center">
                <img
                  src={selected.imageUrl}
                  alt={selected.name}
                  className="w-40 h-40 sm:w-48 sm:h-48 object-contain drop-shadow-md"
                />
              </div>

              <div className="md:col-span-8 space-y-3">
                <h2 className="text-2xl font-extrabold text-[#123823] leading-tight">
                  {selected.name}
                </h2>

                <dl className="divide-y divide-[#C78C26]/25 text-sm">
                  <div className="py-2 grid grid-cols-1 sm:grid-cols-12 gap-1">
                    <dt className="sm:col-span-4 font-bold text-[#7F4B23]">
                      Daerah Asal
                    </dt>
                    <dd className="sm:col-span-8 font-bold text-[#123823]">
                      {selected.origin}
                    </dd>
                  </div>
                  <div className="py-2 grid grid-cols-1 sm:grid-cols-12 gap-1">
                    <dt className="sm:col-span-4 font-bold text-[#7F4B23]">
                      Bahan
                    </dt>
                    <dd className="sm:col-span-8 font-semibold text-[#123823]">
                      {selected.material}
                    </dd>
                  </div>
                  <div className="py-2 grid grid-cols-1 sm:grid-cols-12 gap-1">
                    <dt className="sm:col-span-4 font-bold text-[#7F4B23]">
                      Cara Memainkan
                    </dt>
                    <dd className="sm:col-span-8 font-semibold text-[#123823]">
                      {selected.playMethod}
                    </dd>
                  </div>
                  <div className="py-2 grid grid-cols-1 sm:grid-cols-12 gap-1">
                    <dt className="sm:col-span-4 font-bold text-[#1E6B42]">
                      Nilai Budaya
                    </dt>
                    <dd className="sm:col-span-8 text-[#123823] leading-snug">
                      {selected.culturalValue}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <CulturalAudioPlayer
              slotId={selected.id}
              title={selected.audioTitle}
              audioUrl={selected.audioUrl}
            />
          </section>
        </div>
      )}

      {stage === 2 && (
        <div className="ethno-card rounded-2xl p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm border-collapse">
              <thead>
                <tr className="border-b-2 border-[#C78C26]/50 text-[#5C3416]">
                  <th className="py-2 pr-3">Alat Musik</th>
                  <th className="py-2 pr-3">Daerah Asal</th>
                  <th className="py-2 pr-3">Bahan</th>
                  <th className="py-2">Cara Memainkan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C78C26]/25">
                {NUSANTARA_INSTRUMENTS.map((inst) => (
                  <tr key={inst.id} className="text-[#123823]">
                    <td className="py-3 pr-3 font-extrabold">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={inst.imageUrl}
                          alt=""
                          className="w-11 h-11 object-contain shrink-0"
                        />
                        <span>{inst.name}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-3 font-semibold">{inst.origin}</td>
                    <td className="py-3 pr-3">{inst.material}</td>
                    <td className="py-3">{inst.playMethod}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {stage === 3 && (
        <div className="space-y-4">
          <MascotHintBanner
            tone={allVisited ? 'green' : 'amber'}
            message={
              !allVisited
                ? `Kembali ke Tahap 1 untuk membuka semua 6 alat musik dulu ya (${validVisited.length}/6 dilihat).`
                : 'Hebat! Semua 6 alat musik sudah dijelajahi. Tulis kesimpulanmu sekarang.'
            }
          />

          <div className="ethno-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-[#123823]">
                Kesimpulanmu
              </h2>
              {completed && (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1E6B42]">
                  <CheckCircle2 className="w-4 h-4" />
                  Selesai
                </span>
              )}
            </div>
            <textarea
              rows={3}
              value={comparisonAnswer}
              onChange={(e) => setComparisonAnswer(e.target.value)}
              placeholder="Contoh: Calung dipukul dari bambu, Angklung digoyangkan, Kolintang dipukul bilah kayu, Sasando dipetik, Gong dipukul, dan Kendang ditepuk. Semua memperkaya budaya Nusantara."
              aria-label="Tuliskan kesimpulan perbandingan alat musik Nusantara"
              className="w-full rounded-xl bg-white border-2 border-[#C78C26]/50 p-3 text-sm text-[#123823]"
            />
            {feedback && (
              <p role="alert" className="text-xs font-bold text-[#991B1B]">
                {feedback}
              </p>
            )}
            <button
              type="button"
              onClick={submitExploreComplete}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#144229] hover:bg-[#1E5B3A] text-[#FCF7EB] text-sm font-extrabold cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
              Selesaikan Misi 2
            </button>
          </div>
        </div>
      )}

      <MissionStageFooter
        stage={stage}
        totalStages={3}
        prevLabel={stage === 1 ? 'Peta Misi' : 'Sebelumnya'}
        nextLabel={stage < 3 ? 'Lanjutkan' : completed ? 'Lanjut Misi 3' : 'Selesaikan & Lanjutkan'}
        onPrev={() => (stage === 1 ? onBackToMap() : setStage((s) => s - 1))}
        onNext={handleNext}
      />
    </div>
  );
};
