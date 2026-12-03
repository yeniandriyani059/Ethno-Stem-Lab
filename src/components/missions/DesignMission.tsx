import React, { useEffect, useState } from 'react';
import { CheckCircle2, Ruler, ShieldAlert } from 'lucide-react';
import { LAB_IDENTITY, OFFICIAL_ASSETS } from '../../data/curriculum';
import type { DesignPlan } from '../../types/lab';
import {
  InfographicZoomCard,
  MascotHintBanner,
  MissionGuideStrip,
  MissionStageFooter,
} from '../EthnoArtwork';

interface DesignMissionProps {
  plan: DesignPlan;
  completed: boolean;
  onUpdatePlan: (patch: Partial<DesignPlan>) => void;
  onComplete: () => void;
  onBackToMap: () => void;
  onGoNext: () => void;
}

export const DesignMission: React.FC<DesignMissionProps> = ({
  plan,
  completed,
  onUpdatePlan,
  onComplete,
  onBackToMap,
  onGoNext,
}) => {
  const [stage, setStage] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [stage]);

  const handleLengthChange = (index: number, value: number) => {
    const next = [...plan.targetLengthsCm] as [number, number, number, number, number];
    next[index] = value;
    onUpdatePlan({ targetLengthsCm: next });
  };

  const validateAndComplete = (): boolean => {
    setErrorMsg('');
    if (plan.hypothesis.trim().length < 12) {
      setErrorMsg('Tulis dugaan susunan nada minimal 12 huruf pada Tahap 2.');
      return false;
    }
    if (!plan.safetyAdultChecked || !plan.educationalDisclaimerChecked) {
      setErrorMsg('Centang kedua kotak keselamatan kerja di bawah dulu ya.');
      return false;
    }
    onComplete();
    return true;
  };

  const handleNext = () => {
    setErrorMsg('');
    if (stage === 1) {
      setStage(2);
      return;
    }
    if (stage === 2) {
      if (plan.hypothesis.trim().length < 12) {
        setErrorMsg('Tulis dugaan susunan nada minimal 12 huruf dulu ya.');
        return;
      }
      setStage(3);
      return;
    }
    if (completed && plan.safetyAdultChecked && plan.educationalDisclaimerChecked) {
      onGoNext();
      return;
    }
    if (validateAndComplete()) {
      onGoNext();
    }
  };

  const instruction =
    stage === 1
      ? 'Lihat panduan gambar rangka, tali, dan aturan keselamatan.'
      : stage === 2
        ? 'Atur panjang 5 bilah bambu dan tulis dugaan nadanya.'
        : 'Periksa alat rakit lalu centang keselamatan kerja.';

  return (
    <div className="space-y-4">
      <MissionGuideStrip
        character="laras"
        instruction={instruction}
        rightSlot={
          <img
            src={OFFICIAL_ASSETS.rangkaCalungKayu}
            alt="Rangka Calung Kayu"
            className="w-16 h-16 object-contain drop-shadow"
          />
        }
      />

      {stage === 1 && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#FDF1D6]/95 border-2 border-[#C7831C] p-3.5 flex items-center gap-3 text-xs md:text-sm font-bold text-[#452408]">
            <ShieldAlert className="w-5 h-5 text-[#9A5B13] shrink-0" />
            <span>{LAB_IDENTITY.safetyNotice}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InfographicZoomCard
              src={OFFICIAL_ASSETS.infoRangkaPemukul}
              title="Rangka & Pemukul"
            />
            <InfographicZoomCard
              src={OFFICIAL_ASSETS.infoTaliPengikat}
              title="Tali Pengikat"
            />
            <InfographicZoomCard
              src={OFFICIAL_ASSETS.infoAlatUkurProyek}
              title="Alat Ukur Proyek"
            />
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="ethno-card rounded-2xl p-5 space-y-4">
          <h2 className="text-base font-extrabold text-[#123823] flex items-center gap-2">
            <Ruler className="w-5 h-5 text-[#9A5B13]" />
            Ukuran Rancangan Prototipe
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="design-name" className="block text-xs font-bold text-[#123823] mb-1">
                Nama Karya
              </label>
              <input
                id="design-name"
                type="text"
                value={plan.prototypeName}
                onChange={(e) => onUpdatePlan({ prototypeName: e.target.value })}
                className="w-full rounded-xl bg-white border-2 border-[#C78C26]/50 px-3 py-2 text-sm text-[#123823]"
              />
            </div>

            <div>
              <label htmlFor="design-bamboo" className="block text-xs font-bold text-[#123823] mb-1">
                Bahan Bambu
              </label>
              <select
                id="design-bamboo"
                value={plan.bambooType}
                onChange={(e) => onUpdatePlan({ bambooType: e.target.value })}
                className="w-full rounded-xl bg-white border-2 border-[#C78C26]/50 px-3 py-2 text-sm text-[#123823]"
              >
                <option value="Bambu Wulung / Apus Kering (Adaptasi Edukatif)">
                  Bambu Wulung / Apus Kering (Adaptasi Edukatif)
                </option>
                <option value="Bambu Kuning Kering (Dipotong Orang Dewasa)">
                  Bambu Kuning Kering (Dipotong Orang Dewasa)
                </option>
                <option value="Tabung Bambu Daur Ulang Ramah Lingkungan">
                  Tabung Bambu Daur Ulang Ramah Lingkungan
                </option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {plan.targetLengthsCm.map((len, idx) => (
              <div key={idx}>
                <label htmlFor={`len-${idx}`} className="block text-xs font-bold text-[#5C3416] mb-1">
                  Bilah {idx + 1} (cm)
                </label>
                <input
                  id={`len-${idx}`}
                  type="number"
                  min={18}
                  max={60}
                  value={len}
                  onChange={(e) => handleLengthChange(idx, Number(e.target.value))}
                  className="w-full rounded-xl bg-white border-2 border-[#C78C26]/50 px-2.5 py-2 text-sm font-mono font-extrabold tabular-nums text-[#9A5B13]"
                />
              </div>
            ))}
          </div>

          <div>
            <label htmlFor="design-hypothesis" className="block text-xs font-bold text-[#123823] mb-1">
              Dugaan Susunan Nada
            </label>
            <textarea
              id="design-hypothesis"
              rows={2}
              value={plan.hypothesis}
              onChange={(e) => onUpdatePlan({ hypothesis: e.target.value })}
              placeholder="Contoh: Bilah yang makin pendek menghasilkan bunyi yang makin tinggi."
              className="w-full rounded-xl bg-white border-2 border-[#C78C26]/50 p-3 text-sm text-[#123823]"
            />
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs font-bold text-[#991B1B]">
              {errorMsg}
            </p>
          )}
        </div>
      )}

      {stage === 3 && (
        <div className="space-y-4">
          <MascotHintBanner
            tone={completed ? 'green' : 'gold'}
            message="Siswa ukur nada, alat tajam dipegang orang dewasa ya!"
          />

          <div className="ethno-card rounded-2xl p-5 space-y-4">
            <div className="grid grid-cols-4 gap-3 text-center">
              <div className="flex flex-col items-center gap-1">
                <img src={OFFICIAL_ASSETS.props.rangkaBambu} alt="Rangka" className="w-12 h-12 object-contain" />
                <span className="text-xs font-bold text-[#123823]">Rangka</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <img src={OFFICIAL_ASSETS.props.taliRami} alt="Tali" className="w-12 h-12 object-contain" />
                <span className="text-xs font-bold text-[#123823]">Tali</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <img src={OFFICIAL_ASSETS.props.pemukul} alt="Pemukul" className="w-12 h-12 object-contain" />
                <span className="text-xs font-bold text-[#123823]">Pemukul</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <img src={OFFICIAL_ASSETS.props.penggarisSegitiga} alt="Siku" className="w-12 h-12 object-contain" />
                <span className="text-xs font-bold text-[#123823]">Siku 90°</span>
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs md:text-sm text-[#123823] bg-white/85 border-2 border-[#C78C26]/45 rounded-xl p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={plan.safetyAdultChecked}
                onChange={(e) => onUpdatePlan({ safetyAdultChecked: e.target.checked })}
                className="mt-0.5 accent-[#D99B26] w-4 h-4 shrink-0"
              />
              <span>Pemotongan bambu & alat tajam ditangani orang dewasa.</span>
            </label>

            <label className="flex items-start gap-2.5 text-xs md:text-sm text-[#123823] bg-white/85 border-2 border-[#C78C26]/45 rounded-xl p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={plan.educationalDisclaimerChecked}
                onChange={(e) =>
                  onUpdatePlan({ educationalDisclaimerChecked: e.target.checked })
                }
                className="mt-0.5 accent-[#D99B26] w-4 h-4 shrink-0"
              />
              <span>Prototipe 5 bilah ini adalah adaptasi edukatif SD, bukan klaim laras tradisional autentik.</span>
            </label>

            {errorMsg && (
              <p role="alert" className="text-xs font-bold text-[#991B1B]">
                {errorMsg}
              </p>
            )}

            <button
              type="button"
              onClick={validateAndComplete}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#144229] hover:bg-[#1E5B3A] text-[#FCF7EB] text-sm font-extrabold cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
              Simpan & Selesaikan Misi 4
            </button>
          </div>
        </div>
      )}

      <MissionStageFooter
        stage={stage}
        totalStages={3}
        prevLabel={stage === 1 ? 'Peta Misi' : 'Sebelumnya'}
        nextLabel={stage < 3 ? 'Lanjutkan' : completed ? 'Lanjut Misi 5' : 'Simpan & Lanjutkan'}
        onPrev={() => (stage === 1 ? onBackToMap() : setStage((s) => s - 1))}
        onNext={handleNext}
      />
    </div>
  );
};
