import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { AssessmentQuestion, AssessmentResult } from '../types/lab';
import { OFFICIAL_ASSETS } from '../data/curriculum';
import { gradeAssessment } from '../utils/labLogic';

interface AssessmentsViewProps {
  mode: 'pre' | 'post';
  isOnboarding?: boolean;
  questions: AssessmentQuestion[];
  existingResult: AssessmentResult | null;
  preTestComparison: AssessmentResult | null;
  onSubmitResult: (result: AssessmentResult) => void;
  onBack: () => void;
  onNextDestination?: () => void;
}

export const AssessmentsView: React.FC<AssessmentsViewProps> = ({
  mode,
  isOnboarding = false,
  questions,
  existingResult,
  preTestComparison,
  onSubmitResult,
  onBack,
  onNextDestination,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>(
    existingResult?.answers ?? {},
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRetaking, setIsRetaking] = useState(existingResult === null);
  const [showReview, setShowReview] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentIndex, isRetaking]);

  const activeQuestion = questions[currentIndex] ?? questions[0];
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const isLast = currentIndex === questions.length - 1;

  const handleSelectOption = (questionId: string, optIdx: number) => {
    setErrorMsg('');
    setAnswers((prev) => ({ ...prev, [questionId]: optIdx }));
  };

  const handleNextOrSubmit = () => {
    setErrorMsg('');
    if (answers[activeQuestion.id] === undefined) {
      setErrorMsg('Pilih satu jawaban dulu ya!');
      return;
    }
    if (!isLast) {
      setCurrentIndex((i) => i + 1);
      return;
    }
    if (answeredCount < questions.length) {
      const firstUnanswered = questions.findIndex((q) => answers[q.id] === undefined);
      if (firstUnanswered !== -1) setCurrentIndex(firstUnanswered);
      setErrorMsg('Masih ada soal yang belum dijawab.');
      return;
    }
    const graded = gradeAssessment(questions, answers);
    onSubmitResult(graded);
    setIsRetaking(false);
    setShowReview(false);
  };

  // Tampilan Hasil Sederhana & Ramah Anak
  if (existingResult && !isRetaking) {
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#103420]/90 hover:bg-[#194B2F] border border-[#D99B26]/60 text-xs font-extrabold text-[#FCF7EB] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#F3C45B]" />
            Kembali
          </button>
          <span className="text-xs font-extrabold uppercase tracking-wide text-[#F3C45B] bg-[#103420]/90 px-3 py-1.5 rounded-xl border border-[#D99B26]/50">
            {mode === 'pre' ? 'Asesmen Awal' : 'Asesmen Akhir'}
          </span>
        </div>

        <div className="ethno-card rounded-3xl p-6 md:p-8 text-center space-y-5">
          <div className="flex flex-col items-center gap-3">
            <img
              src={OFFICIAL_ASSETS.mascotCalung}
              alt="Maskot Calung"
              className="w-28 h-28 md:w-32 md:h-32 object-contain drop-shadow-[0_12px_18px_rgba(8,24,15,0.45)]"
            />

            <div className="space-y-1">
              <p className="text-3xl md:text-4xl font-extrabold font-mono tabular-nums text-[#144229]">
                Skor: {existingResult.score}/{existingResult.total}
              </p>
              <p className="text-base md:text-lg font-extrabold text-[#9A5B13]">
                {existingResult.feedbackSummary}
              </p>
            </div>

            {mode === 'post' && preTestComparison && (
              <p className="inline-block rounded-xl bg-[#EAF5EC] border border-[#2E7D4F]/50 px-4 py-1.5 text-xs md:text-sm font-bold text-[#144229]">
                Awal: {preTestComparison.score}/{preTestComparison.total} → Akhir:{' '}
                {existingResult.score}/{existingResult.total}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {onNextDestination ? (
              <button
                type="button"
                onClick={onNextDestination}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#D99B26] hover:bg-[#F3C45B] text-[#1D1206] font-extrabold text-sm md:text-base shadow-lg cursor-pointer"
              >
                {mode === 'pre' ? 'Lanjut ke Peta Misi' : 'Lihat Lencana & Sertifikat'}
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#D99B26] hover:bg-[#F3C45B] text-[#1D1206] font-extrabold text-sm md:text-base shadow-lg cursor-pointer"
              >
                Lanjut ke Peta Misi
                <ArrowRight className="w-5 h-5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setCurrentIndex(0);
                setIsRetaking(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-white hover:bg-[#F4EAD2] border-2 border-[#C78C26]/55 text-xs md:text-sm font-extrabold text-[#123823] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-[#9A5B13]" />
              Jawab Ulang
            </button>
          </div>

          <div className="pt-2 border-t border-[#C78C26]/30">
            <button
              type="button"
              onClick={() => setShowReview((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#5C3416] hover:underline cursor-pointer"
            >
              {showReview ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  Tutup Pembahasan
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  Lihat Pembahasan ({questions.length} Soal)
                </>
              )}
            </button>
          </div>
        </div>

        {showReview && (
          <div className="space-y-3">
            {questions.map((q, idx) => {
              const userPick = existingResult.answers[q.id];
              const isCorrect = userPick === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className="ethno-card rounded-2xl p-4 space-y-1.5 text-sm"
                >
                  <p className="font-extrabold text-[#123823] flex items-start gap-2">
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-[#1E6B42] shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                    )}
                    <span>
                      {idx + 1}. {q.question}
                    </span>
                  </p>
                  <p className="text-xs font-bold text-[#1E6B42] pl-6">
                    Jawaban benar: {q.options[q.correctIndex]}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Tampilan Satu Soal per Layar yang Bersih & Besar
  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#103420]/90 hover:bg-[#194B2F] border border-[#D99B26]/60 text-xs font-extrabold text-[#FCF7EB] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#F3C45B]" />
          {isOnboarding ? 'Sebelumnya' : 'Peta Misi'}
        </button>

        <span className="text-xs sm:text-sm font-extrabold text-[#FCF7EB] bg-[#103420]/90 px-3.5 py-1.5 rounded-xl border border-[#D99B26]/60 font-mono tabular-nums">
          {mode === 'pre' ? 'Asesmen Awal' : 'Asesmen Akhir'} · Soal {currentIndex + 1}/{questions.length}
        </span>

        {isOnboarding && onNextDestination && (
          <button
            type="button"
            onClick={onNextDestination}
            className="px-3 py-2 rounded-xl bg-[#FCF7EB]/90 hover:bg-white text-xs font-extrabold text-[#123823] cursor-pointer"
          >
            Lewati ke Peta
          </button>
        )}
      </div>

      {/* Kartu Satu Soal Fokus */}
      <div
        role="group"
        aria-labelledby="assessment-question-title"
        className="ethno-card rounded-3xl p-6 md:p-8 space-y-5 shadow-xl"
      >
        {/* Progress titik sederhana */}
        <div className="flex items-center gap-1.5">
          {questions.map((q, idx) => (
            <button
              key={q.id}
              type="button"
              onClick={() => {
                setErrorMsg('');
                setCurrentIndex(idx);
              }}
              aria-label={`Buka soal ${idx + 1}`}
              className={`h-2.5 flex-1 rounded-full transition-colors cursor-pointer ${
                idx === currentIndex
                  ? 'bg-[#D99B26]'
                  : answers[q.id] !== undefined
                    ? 'bg-[#2E7D4F]'
                    : 'bg-[#D6C7A9]'
              }`}
            />
          ))}
        </div>

        <h2
          id="assessment-question-title"
          className="text-lg sm:text-xl md:text-2xl font-extrabold text-[#123823] leading-snug pt-1"
        >
          {currentIndex + 1}. {activeQuestion.question}
        </h2>

        <div className="space-y-3">
          {activeQuestion.options.map((opt, optIdx) => {
            const isChecked = answers[activeQuestion.id] === optIdx;
            return (
              <label
                key={optIdx}
                className={`flex items-start gap-3.5 rounded-2xl border-2 p-4 text-sm md:text-base cursor-pointer transition-all ${
                  isChecked
                    ? 'border-[#D99B26] bg-[#FDF1D6] text-[#123823] font-bold shadow-sm'
                    : 'border-[#C78C26]/40 bg-white/85 text-[#123823] hover:bg-white'
                }`}
              >
                <input
                  type="radio"
                  name={activeQuestion.id}
                  value={optIdx}
                  checked={isChecked}
                  onChange={() => handleSelectOption(activeQuestion.id, optIdx)}
                  className="mt-1 accent-[#D99B26] w-4 h-4 shrink-0"
                />
                <span className="flex-1 leading-snug">{opt}</span>
              </label>
            );
          })}
        </div>

        {errorMsg && (
          <p role="alert" className="text-xs md:text-sm font-extrabold text-[#991B1B]">
            {errorMsg}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#C78C26]/30">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => {
              setErrorMsg('');
              setCurrentIndex((i) => Math.max(0, i - 1));
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#194B2F] hover:bg-[#236540] disabled:opacity-40 text-[#FCF7EB] text-sm font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#F3C45B]" />
            Sebelumnya
          </button>

          <button
            type="button"
            onClick={handleNextOrSubmit}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#D99B26] hover:bg-[#F3C45B] text-[#1D1206] text-sm md:text-base font-extrabold cursor-pointer shadow"
          >
            {isLast ? 'Kirim Jawaban' : 'Soal Berikutnya'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
