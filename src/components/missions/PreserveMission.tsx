import React, { useEffect, useState } from 'react';
import { CheckCircle2, HeartHandshake, Sparkles } from 'lucide-react';
import { OFFICIAL_ASSETS } from '../../data/curriculum';
import type { PreservationPlan } from '../../types/lab';
import {
  MascotHintBanner,
  MissionGuideStrip,
  MissionStageFooter,
} from '../EthnoArtwork';

interface PreserveMissionProps {
  plan: PreservationPlan;
  completed: boolean;
  onUpdatePlan: (patch: Partial<PreservationPlan>) => void;
  onSaveJournal: (title: string, content: string) => void;
  onComplete: () => void;
  onBackToMap: () => void;
  onGoPostTest: () => void;
}

export const PreserveMission: React.FC<PreserveMissionProps> = ({
  plan,
  completed,
  onUpdatePlan,
  onSaveJournal,
  onComplete,
  onBackToMap,
  onGoPostTest,
}) => {
  const [stage, setStage] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [stage]);

  const submitPreservation = (): boolean => {
    setErrorMsg('');
    if (plan.pledgeTitle.trim().length < 5) {
      setErrorMsg('Tulis judul aksimu minimal 5 huruf.');
      return false;
    }
    if (plan.actionSteps.trim().length < 15) {
      setErrorMsg('Tulis langkah aksi nyata minimal 15 huruf.');
      return false;
    }
    const committedAt = new Date().toISOString();
    onUpdatePlan({ committedAt });
    onSaveJournal(
      `Aksi Pelestarian: ${plan.pledgeTitle.trim()}`,
      `Sasaran: ${plan.targetAudience}. Langkah: ${plan.actionSteps.trim()}. Pesan: ${plan.culturalMessage.trim() || '-'}`,
    );
    onComplete();
    return true;
  };

  const handleNext = () => {
    if (stage === 1) {
      setStage(2);
      return;
    }
    if (completed) {
      onGoPostTest();
      return;
    }
    if (submitPreservation()) {
      onGoPostTest();
    }
  };

  return (
    <div className="space-y-4">
      <MissionGuideStrip
        character="banyu"
        instruction={
          stage === 1
            ? 'Pilih ide sederhana menjaga budaya calung tetap lestari.'
            : 'Tulis rencana aksimu lalu lanjut ke Asesmen Akhir!'
        }
        rightSlot={
          <img
            src={OFFICIAL_ASSETS.props.calungGantung}
            alt="Calung gantung"
            className="w-14 h-14 object-contain drop-shadow"
          />
        }
      />

      {stage === 1 && (
        <div className="space-y-4">
          <MascotHintBanner
            message="Yuk ajak teman dan keluarga mengenal dan bermain Calung Banyumasan!"
            tone="gold"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="ethno-card rounded-2xl p-4 space-y-1">
              <p className="text-xs font-extrabold text-[#1E6B42] uppercase flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Di Sekolah
              </p>
              <h2 className="text-base font-extrabold text-[#123823]">Pentas Kelas V</h2>
              <p className="text-xs text-[#2E543D]">
                Bermain prototipe calung bersama teman sekelas.
              </p>
            </div>

            <div className="ethno-card rounded-2xl p-4 space-y-1">
              <p className="text-xs font-extrabold text-[#9A5B13] uppercase flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Di Rumah
              </p>
              <h2 className="text-base font-extrabold text-[#123823]">Cerita Budaya</h2>
              <p className="text-xs text-[#2E543D]">
                Ceritakan asal-usul calung kepada keluarga di rumah.
              </p>
            </div>

            <div className="ethno-card rounded-2xl p-4 space-y-1">
              <p className="text-xs font-extrabold text-[#5C3416] uppercase flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Di Desa
              </p>
              <h2 className="text-base font-extrabold text-[#123823]">Jaga Bambu Lokal</h2>
              <p className="text-xs text-[#2E543D]">
                Rawat rumpun bambu dan hormati seniman lokal.
              </p>
            </div>
          </div>
        </div>
      )}

      {stage === 2 && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitPreservation();
          }}
          className="ethno-card rounded-2xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#123823] flex items-center gap-2">
              <HeartHandshake className="w-5 h-5 text-[#9A5B13]" />
              Rencana Aksi Pelestarian
            </h2>
            {completed && (
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#144229]">
                <CheckCircle2 className="w-4 h-4 text-[#2E7D4F]" />
                Selesai
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pledge-title" className="block text-xs font-bold text-[#123823] mb-1">
                Judul Aksi
              </label>
              <input
                id="pledge-title"
                type="text"
                value={plan.pledgeTitle}
                onChange={(e) => onUpdatePlan({ pledgeTitle: e.target.value })}
                placeholder="Contoh: Jumat Calung di Sekolah"
                className="w-full rounded-xl bg-white border-2 border-[#C78C26]/55 px-3 py-2 text-sm text-[#123823]"
              />
            </div>

            <div>
              <label htmlFor="pledge-audience" className="block text-xs font-bold text-[#123823] mb-1">
                Sasaran
              </label>
              <select
                id="pledge-audience"
                value={plan.targetAudience}
                onChange={(e) => onUpdatePlan({ targetAudience: e.target.value })}
                className="w-full rounded-xl bg-white border-2 border-[#C78C26]/55 px-3 py-2 text-sm text-[#123823]"
              >
                <option value="Teman Kelas V & Warga Sekolah">
                  Teman Kelas V & Warga Sekolah
                </option>
                <option value="Keluarga & Lingkungan Rumah">
                  Keluarga & Lingkungan Rumah
                </option>
                <option value="Pentas Seni & Komunitas Desa">
                  Pentas Seni & Komunitas Desa
                </option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="pledge-steps" className="block text-xs font-bold text-[#123823] mb-1">
              Langkah Nyata
            </label>
            <textarea
              id="pledge-steps"
              rows={3}
              value={plan.actionSteps}
              onChange={(e) => onUpdatePlan({ actionSteps: e.target.value })}
              placeholder="Contoh: Bermain calung bersama teman setiap hari Jumat."
              className="w-full rounded-xl bg-white border-2 border-[#C78C26]/55 p-3 text-sm text-[#123823]"
            />
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs font-bold text-[#991B1B]">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#144229] hover:bg-[#1E5B3A] text-[#FAF6EE] text-sm font-extrabold cursor-pointer shadow"
          >
            <CheckCircle2 className="w-4 h-4 text-[#F3C45B]" />
            Simpan Rencana
          </button>
        </form>
      )}

      <MissionStageFooter
        stage={stage}
        totalStages={2}
        prevLabel={stage === 1 ? 'Peta Misi' : 'Sebelumnya'}
        nextLabel={stage === 1 ? 'Lanjutkan' : completed ? 'Asesmen Akhir' : 'Simpan & Asesmen Akhir'}
        onPrev={() => (stage === 1 ? onBackToMap() : setStage(1))}
        onNext={handleNext}
      />
    </div>
  );
};
