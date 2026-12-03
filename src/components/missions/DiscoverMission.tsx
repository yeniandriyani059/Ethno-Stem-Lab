import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { NUSANTARA_INSTRUMENTS, OFFICIAL_ASSETS } from '../../data/curriculum';
import { audioManager } from '../../utils/audioManager';
import { CulturalAudioPlayer } from '../CulturalAudioPlayer';
import {
  CulturalPhotoSlot,
  InfographicZoomCard,
  MascotHintBanner,
  MissionGuideStrip,
  MissionStageFooter,
} from '../EthnoArtwork';

interface DiscoverMissionProps {
  completed: boolean;
  reflectionSaved: boolean;
  onSaveReflection: (title: string, content: string) => void;
  onComplete: () => void;
  onBackToMap: () => void;
  onGoNext: () => void;
}

export const DiscoverMission: React.FC<DiscoverMissionProps> = ({
  completed,
  reflectionSaved,
  onSaveReflection,
  onComplete,
  onBackToMap,
  onGoNext,
}) => {
  const calungInfo = NUSANTARA_INSTRUMENTS[0];
  const [stage, setStage] = useState(1);
  const [reflection, setReflection] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
    if (stage !== 2) {
      audioManager.stopCulturalAudio();
    }
  }, [stage]);

  useEffect(() => {
    return () => {
      audioManager.stopCulturalAudio();
    };
  }, []);

  const submitReflectionAndComplete = (): boolean => {
    setErrorMsg('');
    if (reflection.trim().length < 15) {
      setErrorMsg('Tulis minimal 1 kalimat refleksi (min. 15 huruf).');
      return false;
    }
    onSaveReflection('Refleksi Misi 1: Calung Banyumasan', reflection.trim());
    onComplete();
    setReflection('');
    return true;
  };

  const handleNext = () => {
    if (stage < 3) {
      setStage((s) => s + 1);
      return;
    }
    if (completed && reflection.trim().length === 0) {
      onGoNext();
      return;
    }
    if (submitReflectionAndComplete()) {
      onGoNext();
    }
  };

  const stageInstruction =
    stage === 1
      ? 'Amati bagian calung dan 3 nilai kearifan lokal Banyumas.'
      : stage === 2
        ? 'Lihat foto calung lalu dengarkan contoh Bunyi Calung.'
        : 'Tulis 1 kalimat nilai budaya yang kamu temukan.';

  return (
    <div className="space-y-4">
      <MissionGuideStrip
        character="banyu"
        instruction={stageInstruction}
        rightSlot={
          <img
            src={OFFICIAL_ASSETS.calungJinjingLengkap}
            alt="Calung Jinjing"
            className="w-16 h-16 object-contain drop-shadow"
          />
        }
      />

      {stage === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7">
            <InfographicZoomCard
              src={OFFICIAL_ASSETS.infoCalung3D}
              title="Bagian Calung Jinjing"
              caption="Klik gambar untuk memperbesar."
            />
          </div>

          <div className="lg:col-span-5 ethno-card rounded-2xl p-5 space-y-3">
            <h2 className="text-base font-extrabold text-[#123823]">
              3 Nilai Budaya Banyumas
            </h2>
            <ul className="space-y-2.5 text-sm text-[#123823]">
              <li className="rounded-xl bg-white/85 border border-[#C78C26]/40 p-3">
                <strong className="text-[#1E6B42]">1. Harmoni Alam:</strong> Memilih bambu tua tanpa merusak rumpun muda.
              </li>
              <li className="rounded-xl bg-white/85 border border-[#C78C26]/40 p-3">
                <strong className="text-[#9A5B13]">2. Gotong Royong:</strong> Bermain kompak saling mengisi irama.
              </li>
              <li className="rounded-xl bg-white/85 border border-[#C78C26]/40 p-3">
                <strong className="text-[#5C3416]">3. Cablaka:</strong> Musik rakyat yang jujur, hangat, dan akrab.
              </li>
            </ul>
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6">
            <CulturalPhotoSlot
              title="Calung Banyumasan"
              region="Banyumas, Jawa Tengah"
              previewImageUrl={OFFICIAL_ASSETS.props.fotoCalungAsli}
              statusText="Dokumentasi foto calung asli Banyumas."
            />
          </div>

          <div className="lg:col-span-6 ethno-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={OFFICIAL_ASSETS.props.kumpulanBambu}
                alt="Potongan bambu"
                className="w-20 h-20 object-contain shrink-0"
              />
              <div>
                <h2 className="text-base font-extrabold text-[#123823]">
                  Bunyi Calung Banyumasan
                </h2>
                <p className="text-xs text-[#2E543D]">
                  Dengarkan karakter suara bilah bambu Calung Banyumasan.
                </p>
              </div>
            </div>

            <CulturalAudioPlayer
              slotId="calung-banyumasan"
              title={calungInfo.audioTitle}
              audioUrl={OFFICIAL_ASSETS.audio.instruments.calung}
            />
          </div>
        </div>
      )}

      {stage === 3 && (
        <div className="space-y-4">
          <MascotHintBanner
            tone={completed || reflectionSaved ? 'green' : 'gold'}
            message={
              completed || reflectionSaved
                ? 'Keren! Refleksimu sudah tersimpan di Jurnal.'
                : 'Tulis nilai gotong royong atau harmoni alam yang kamu pelajari!'
            }
          />

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitReflectionAndComplete();
            }}
            className="ethno-card rounded-2xl p-5 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-[#123823]">
                Catatan Refleksi Singkat
              </h2>
              {(completed || reflectionSaved) && (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1E6B42]">
                  <CheckCircle2 className="w-4 h-4" />
                  Selesai
                </span>
              )}
            </div>

            <textarea
              rows={3}
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="Contoh: Calung Banyumasan mengajarkan kita bekerja sama menjaga alam bambu."
              aria-label="Tuliskan refleksi kearifan lokal Calung Banyumasan"
              className="w-full rounded-xl bg-white border-2 border-[#C78C26]/50 p-3 text-sm text-[#123823]"
            />

            {errorMsg && (
              <p role="alert" className="text-xs font-bold text-[#991B1B]">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#144229] hover:bg-[#1E5B3A] text-[#FCF7EB] text-sm font-extrabold cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
              Simpan Refleksi
            </button>
          </form>
        </div>
      )}

      <MissionStageFooter
        stage={stage}
        totalStages={3}
        prevLabel={stage === 1 ? 'Peta Misi' : 'Sebelumnya'}
        nextLabel={stage < 3 ? 'Lanjutkan' : completed ? 'Lanjut Misi 2' : 'Simpan & Lanjutkan'}
        onPrev={() => (stage === 1 ? onBackToMap() : setStage((s) => s - 1))}
        onNext={handleNext}
      />
    </div>
  );
};
