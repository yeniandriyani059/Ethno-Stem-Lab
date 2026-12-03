import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Camera, Maximize2, X } from 'lucide-react';
import { OFFICIAL_ASSETS } from '../data/curriculum';

export function EthnoStemLogo({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <img
      src={OFFICIAL_ASSETS.medali.calung}
      alt="Logo ETHNO STEM LAB"
      className={`${className} object-contain drop-shadow`}
    />
  );
}

/**
 * Maskot Calung berukuran besar dan jelas dengan gelembung petunjuk singkat (maksimal 1 kalimat).
 */
export function MascotHintBanner({
  title,
  message,
  tone = 'gold',
}: {
  title?: string;
  message: string;
  tone?: 'gold' | 'green' | 'amber';
}) {
  const palette =
    tone === 'green'
      ? 'bg-[#EAF5EC]/95 border-[#2E7D4F] text-[#123520]'
      : tone === 'amber'
        ? 'bg-[#FDF1D6]/95 border-[#C7831C] text-[#452408]'
        : 'bg-[#FCF7EB]/95 border-[#D99B26] text-[#173623]';

  return (
    <div className="flex items-center gap-3.5">
      <img
        src={OFFICIAL_ASSETS.mascotCalung}
        alt="Maskot Calung ETHNO STEM LAB"
        className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 object-contain shrink-0 drop-shadow-[0_10px_14px_rgba(8,24,15,0.5)]"
      />
      <div
        className={`flex-1 rounded-2xl border-2 px-4 py-3 shadow-md backdrop-blur-sm ${palette}`}
      >
        {title && (
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#9A5B13] mb-0.5">
            {title}
          </p>
        )}
        <p className="text-sm md:text-base font-extrabold leading-snug">{message}</p>
      </div>
    </div>
  );
}

/**
 * Strip instruksi ringkas 1 baris dengan Banyu/Laras tanpa mengulang judul misi.
 */
export function MissionGuideStrip({
  character,
  instruction,
  rightSlot,
}: {
  character: 'banyu' | 'laras';
  instruction: string;
  rightSlot?: React.ReactNode;
}) {
  const isBanyu = character === 'banyu';
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <img
          src={isBanyu ? OFFICIAL_ASSETS.charBanyu : OFFICIAL_ASSETS.charLaras}
          alt={isBanyu ? 'Banyu' : 'Laras'}
          className="w-12 h-16 sm:w-14 sm:h-20 object-contain shrink-0 drop-shadow-[0_8px_12px_rgba(8,24,15,0.5)]"
        />
        <p className="rounded-2xl bg-[#FCF7EB]/92 border-2 border-[#D99B26]/70 px-4 py-2 text-xs sm:text-sm md:text-base font-bold text-[#123823] shadow-sm backdrop-blur-sm">
          {instruction}
        </p>
      </div>
      {rightSlot && <div className="shrink-0 hidden sm:block">{rightSlot}</div>}
    </div>
  );
}

/**
 * Pertahankan CompanionBanner untuk layar non-misi (seperti Jurnal).
 */
export function CompanionBanner({
  character,
  missionTag,
  title,
  subtitle,
  rightSlot,
}: {
  character: 'banyu' | 'laras';
  missionTag: string;
  title: string;
  subtitle: string;
  rightSlot?: React.ReactNode;
}) {
  const isBanyu = character === 'banyu';
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3.5">
        <img
          src={isBanyu ? OFFICIAL_ASSETS.charBanyu : OFFICIAL_ASSETS.charLaras}
          alt={isBanyu ? 'Banyu' : 'Laras'}
          className="w-20 h-28 object-contain shrink-0 drop-shadow-[0_10px_14px_rgba(8,24,15,0.5)]"
        />
        <div className="ethno-card rounded-2xl px-4 py-3 space-y-0.5 max-w-2xl">
          <p className="text-[11px] font-extrabold text-[#9A5B13] uppercase tracking-wide">
            {missionTag}
          </p>
          <h2 className="text-lg md:text-xl font-extrabold text-[#123823] leading-tight">
            {title}
          </h2>
          <p className="text-xs md:text-sm text-[#2D4F3B] leading-snug">{subtitle}</p>
        </div>
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}

/**
 * Bilah bawah ringkas dalam misi: Sebelumnya & Lanjutkan.
 */
export function MissionStageFooter({
  stage,
  totalStages,
  prevLabel = 'Sebelumnya',
  nextLabel = 'Lanjutkan',
  onPrev,
  onNext,
  nextDisabled = false,
}: {
  stage: number;
  totalStages: number;
  prevLabel?: string;
  nextLabel?: string;
  onPrev: () => void;
  onNext: () => void;
  nextDisabled?: boolean;
}) {
  return (
    <div className="ethno-wood-panel rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        onClick={onPrev}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#194B2F] hover:bg-[#236540] border border-[#D99B26]/50 text-[#FCF7EB] text-sm font-bold cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4 text-[#F3C45B]" />
        {prevLabel}
      </button>

      <span className="text-xs font-extrabold tracking-wide text-[#F3C45B] font-mono tabular-nums">
        Tahap {stage}/{totalStages}
      </span>

      <button
        type="button"
        onClick={onNext}
        disabled={nextDisabled}
        className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#D99B26] hover:bg-[#F3C45B] disabled:opacity-50 text-[#1D1206] text-sm font-extrabold cursor-pointer shadow"
      >
        {nextLabel}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}

/**
 * Infografik resmi dengan pratinjau jernih dan tombol perbesar layar penuh.
 */
export function InfographicZoomCard({
  src,
  title,
  caption,
}: {
  src: string;
  title: string;
  caption?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="ethno-card rounded-2xl p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-extrabold text-[#123823]">{title}</p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#144229] hover:bg-[#1E5B3A] text-[#FAF3E3] text-xs font-bold cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5 text-[#F3C45B]" />
            Perbesar
          </button>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="block w-full rounded-xl bg-white/80 border border-[#D99B26]/40 p-2 cursor-zoom-in overflow-hidden"
          aria-label={`Perbesar infografik ${title}`}
        >
          <img
            src={src}
            alt={title}
            className="w-full max-h-64 object-contain mx-auto"
          />
        </button>
        {caption && <p className="text-xs text-[#3C5947]">{caption}</p>}
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm p-4 md:p-8 flex items-center justify-center"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative max-w-5xl w-full bg-[#FCF7EB] rounded-2xl border-4 border-[#D99B26] p-4 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-base md:text-lg font-extrabold text-[#123823]">
                {title}
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup pratinjau infografik"
                className="p-2 rounded-lg bg-[#5C3416] text-[#FAF3E3] hover:bg-[#7F4B23] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={src}
              alt={title}
              className="w-full max-h-[75vh] object-contain rounded-xl bg-white"
            />
          </div>
        </div>
      )}
    </>
  );
}

export function CulturalPhotoSlot({
  title,
  region,
  statusText,
  previewImageUrl,
}: {
  title: string;
  region: string;
  statusText: string;
  previewImageUrl?: string;
}) {
  return (
    <div className="ethno-card rounded-2xl p-4 flex flex-col justify-between gap-3">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-[#144229] border border-[#D99B26] flex items-center justify-center shrink-0">
          <Camera className="w-5 h-5 text-[#F3C45B]" />
        </div>
        <div>
          <p className="text-sm font-extrabold text-[#123823]">{title}</p>
          <p className="text-xs font-semibold text-[#7F4B23]">{region}</p>
        </div>
      </div>

      {previewImageUrl && (
        <div className="rounded-xl bg-white/75 border border-[#D99B26]/40 p-2 flex items-center justify-center">
          <img
            src={previewImageUrl}
            alt={title}
            className="h-36 w-auto object-contain"
          />
        </div>
      )}

      <div className="rounded-lg bg-[#EFE4CC] border border-[#C78C26]/40 px-3 py-2 text-xs text-[#3D220E] leading-snug">
        {statusText}
      </div>
    </div>
  );
}
