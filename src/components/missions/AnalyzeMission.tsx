import React, { useEffect, useState } from 'react';
import { CheckCircle2, HelpCircle } from 'lucide-react';
import { OFFICIAL_ASSETS } from '../../data/curriculum';
import type { BambooSlatSpec, MicAnalysisTrial } from '../../types/lab';
import {
  InfographicZoomCard,
  MascotHintBanner,
  MissionGuideStrip,
  MissionStageFooter,
} from '../EthnoArtwork';
import { MicrophoneAnalyzer } from '../MicrophoneAnalyzer';

interface AnalyzeMissionProps {
  slats: BambooSlatSpec[];
  trials: MicAnalysisTrial[];
  completed: boolean;
  onAddTrial: (trial: MicAnalysisTrial) => void;
  onRemoveTrial: (id: string) => void;
  onSaveJournalNote: (title: string, content: string) => void;
  onComplete: () => void;
  onBackToMap: () => void;
  onGoNext: () => void;
}

export const AnalyzeMission: React.FC<AnalyzeMissionProps> = ({
  slats,
  trials,
  completed,
  onAddTrial,
  onRemoveTrial,
  onSaveJournalNote,
  onComplete,
  onBackToMap,
  onGoNext,
}) => {
  const [stage, setStage] = useState(1);
  const [analysisNote, setAnalysisNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [stage]);

  const submitAnalysis = (): boolean => {
    setErrorMsg('');
    if (trials.length === 0) {
      setErrorMsg('Simpan minimal 1 pengukuran bunyi di Tahap 1 dulu ya.');
      return false;
    }
    if (analysisNote.trim().length < 15) {
      setErrorMsg('Tulis kesimpulan berdasarkan datamu minimal 15 huruf.');
      return false;
    }
    onSaveJournalNote('Kesimpulan Bamboo Sound Analyzer (Misi 6)', analysisNote.trim());
    onComplete();
    setAnalysisNote('');
    return true;
  };

  const handleNext = () => {
    if (stage === 1) {
      setStage(2);
      return;
    }
    if (completed && analysisNote.trim().length === 0) {
      onGoNext();
      return;
    }
    if (submitAnalysis()) {
      onGoNext();
    }
  };

  return (
    <div className="space-y-4">
      <MissionGuideStrip
        character="laras"
        instruction={
          stage === 1
            ? `Ukur setiap bilah bambu hingga 3 kali (${trials.length} data tersimpan).`
            : 'Jawab pertanyaan pengarah dan simpulkan hubungan ukuran bambu dengan bunyi.'
        }
      />

      {stage === 1 && (
        <div className="space-y-4">
          <MascotHintBanner
            message="Pukul satu bilah bambu lalu tunggu status Hasil Terkunci sebelum menyimpan!"
            tone={trials.length >= 3 ? 'green' : 'gold'}
          />

          <MicrophoneAnalyzer
            slats={slats}
            trials={trials}
            onAddTrial={onAddTrial}
            onRemoveTrial={onRemoveTrial}
          />
        </div>
      )}

      {stage === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5">
            <InfographicZoomCard
              src={OFFICIAL_ASSETS.infoAlatUkurProyek}
              title="Panduan Pengukuran"
              caption="Klik gambar untuk memperbesar."
            />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitAnalysis();
            }}
            className="lg:col-span-7 ethno-card rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-[#123823]">
                Kesimpulan Uji Karya ({trials.length} Data)
              </h2>
              {completed && (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#144229]">
                  <CheckCircle2 className="w-4 h-4 text-[#2E7D4F]" />
                  Selesai
                </span>
              )}
            </div>

            <div className="rounded-xl bg-[#FDF1D6] border border-[#C7831C]/55 p-3.5 space-y-1.5 text-xs text-[#452408]">
              <p className="font-extrabold flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-[#9A5B13]" />
                Pertanyaan Pengarah:
              </p>
              <ol className="list-decimal pl-5 space-y-1 font-medium">
                <li>Bilah bambu mana yang memiliki median frekuensi paling tinggi dan paling rendah?</li>
                <li>Bagaimana hubungan panjang dan ukuran bambu dengan tinggi-rendahnya frekuensi berdasarkan data percobaanmu?</li>
              </ol>
            </div>

            <textarea
              rows={4}
              value={analysisNote}
              onChange={(e) => setAnalysisNote(e.target.value)}
              placeholder="Contoh: Berdasarkan data pengukuran, bilah bambu yang lebih pendek menghasilkan median frekuensi lebih tinggi daripada bilah yang lebih panjang."
              aria-label="Tuliskan kesimpulan hubungan ukuran bambu dan bunyi berdasarkan data"
              className="w-full rounded-xl bg-white border-2 border-[#C78C26]/55 p-3 text-sm text-[#123823]"
            />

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
              Simpan & Selesaikan Misi 6
            </button>
          </form>
        </div>
      )}

      <MissionStageFooter
        stage={stage}
        totalStages={2}
        prevLabel={stage === 1 ? 'Peta Misi' : 'Sebelumnya'}
        nextLabel={stage === 1 ? 'Lanjutkan' : completed ? 'Lanjut Misi 7' : 'Simpan & Lanjutkan'}
        onPrev={() => (stage === 1 ? onBackToMap() : setStage(1))}
        onNext={handleNext}
      />
    </div>
  );
};
