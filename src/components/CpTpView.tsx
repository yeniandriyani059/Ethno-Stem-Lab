import React, { useState } from 'react';
import { ArrowLeft, BookOpen, ChevronDown, ChevronUp, ShieldAlert } from 'lucide-react';
import { LAB_IDENTITY, OFFICIAL_ASSETS } from '../data/curriculum';

interface CpTpViewProps {
  onBack: () => void;
}

export const CpTpView: React.FC<CpTpViewProps> = ({ onBack }) => {
  const [showMore, setShowMore] = useState(false);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-lg md:text-2xl font-extrabold text-[#FCF7EB] bg-[#103420]/90 px-4 py-2 rounded-2xl border border-[#D99B26]/65 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#F3C45B]" />
          Tujuan Belajar (CP & TP)
        </h1>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D99B26] hover:bg-[#F3C45B] text-xs md:text-sm font-extrabold text-[#1D1206] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali
        </button>
      </div>

      <div className="flex items-center gap-4">
        <img
          src={OFFICIAL_ASSETS.mascotCalung}
          alt="Maskot Calung"
          className="w-24 h-24 md:w-28 md:h-28 object-contain shrink-0 drop-shadow-[0_10px_14px_rgba(8,24,15,0.5)]"
        />
        <p className="rounded-2xl bg-[#FCF7EB]/95 border-2 border-[#D99B26] px-4 py-3 text-sm md:text-base font-extrabold text-[#123823] shadow">
          Hari ini kita akan mengenal Calung Banyumasan, membandingkan musik Nusantara, dan merakit prototipe aman!
        </p>
      </div>

      {/* Ringkasan Poin Singkat */}
      <div className="ethno-card rounded-3xl p-6 space-y-4">
        <p className="text-xs font-extrabold uppercase tracking-wide text-[#9A5B13]">
          IPAS Kelas V Fase C • Poin Utama
        </p>

        <ul className="space-y-3 text-sm md:text-base text-[#123823] font-semibold">
          <li className="flex items-start gap-2.5">
            <span className="w-6 h-6 rounded-full bg-[#144229] text-[#F3C45B] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
              1
            </span>
            <span>Menjelaskan nilai kearifan lokal Calung Banyumasan.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="w-6 h-6 rounded-full bg-[#144229] text-[#F3C45B] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
              2
            </span>
            <span>Membandingkan alat musik tradisional Nusantara dalam kebhinnekaan.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="w-6 h-6 rounded-full bg-[#144229] text-[#F3C45B] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
              3
            </span>
            <span>Membuat dan menguji prototipe calung jinjing dengan aman.</span>
          </li>
        </ul>

        <div className="pt-2 border-t border-[#C78C26]/30">
          <button
            type="button"
            onClick={() => setShowMore((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs md:text-sm font-extrabold text-[#9A5B13] hover:underline cursor-pointer"
          >
            {showMore ? (
              <>
                <ChevronUp className="w-4 h-4" />
                Tutup Detail CP & TP
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                Lihat Selengkapnya (Teks Resmi Kurikulum)
              </>
            )}
          </button>
        </div>

        {showMore && (
          <div className="space-y-3 pt-2 text-xs md:text-sm text-[#2D4F3B] leading-relaxed">
            <div>
              <p className="font-extrabold text-[#123823]">Capaian Pembelajaran (CP):</p>
              <p>{LAB_IDENTITY.cpUtama}</p>
            </div>
            <div>
              <p className="font-extrabold text-[#123823]">Tujuan Pembelajaran (TP):</p>
              <p>{LAB_IDENTITY.tpUtama}</p>
            </div>
            <p className="font-semibold text-[#1E6B42]">{LAB_IDENTITY.cpStemNote}</p>
            <div className="rounded-xl bg-[#FDF1D6] border border-[#C7831C]/60 p-3 flex items-start gap-2 text-xs text-[#452408]">
              <ShieldAlert className="w-4 h-4 text-[#9A5B13] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p>{LAB_IDENTITY.safetyNotice}</p>
                <p>{LAB_IDENTITY.prototypeDisclaimer}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
