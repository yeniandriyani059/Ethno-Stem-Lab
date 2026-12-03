import React, { useEffect } from 'react';
import { Pause, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import { useAudioSnapshot } from '../contexts/AudioContext';
import { audioManager } from '../utils/audioManager';
import { formatAudioTime } from '../utils/audioPolicy';

interface CulturalAudioPlayerProps {
  slotId: string;
  title: string;
  audioUrl: string;
}

export const CulturalAudioPlayer: React.FC<CulturalAudioPlayerProps> = ({
  slotId,
  title,
  audioUrl,
}) => {
  const snapshot = useAudioSnapshot();

  // Muat metadata MP3 saat berpindah alat musik & hentikan pemutaran saat keluar halaman
  useEffect(() => {
    audioManager.selectCulturalTrack(slotId, audioUrl);
  }, [slotId, audioUrl]);

  useEffect(() => {
    return () => {
      audioManager.stopCulturalAudio();
    };
  }, []);

  const isThisSlot = snapshot.cultural.slotId === slotId;
  const status = isThisSlot ? snapshot.cultural.status : 'idle';
  const currentTime = isThisSlot ? snapshot.cultural.currentTime : 0;
  const duration = isThisSlot ? snapshot.cultural.duration : 0;
  const error = isThisSlot ? snapshot.cultural.error : null;
  const volume = snapshot.cultural.volume;

  const isPlaying = status === 'playing';
  const isPaused = status === 'paused';
  const canStopOrReset = isPlaying || isPaused || currentTime > 0.05;

  return (
    <div className="rounded-2xl bg-[#FCF7EB]/90 border border-[#C78C26]/45 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              isPlaying
                ? 'bg-[#1E6B42] animate-pulse'
                : isPaused
                  ? 'bg-[#D99B26]'
                  : 'bg-[#9A5B13]/45'
            }`}
            aria-hidden="true"
          />
          <h3 className="text-sm md:text-base font-extrabold text-[#123823]">
            {title}
          </h3>
        </div>

        <span className="text-xs font-mono font-bold tabular-nums text-[#5C3416]">
          {formatAudioTime(currentTime)} /{' '}
          {duration > 0 ? formatAudioTime(duration) : '--:--'}
        </span>
      </div>

      {/* Progress Bar */}
      <input
        type="range"
        aria-label={`Posisi pemutaran ${title}`}
        min={0}
        max={Math.max(0.1, duration)}
        step={0.05}
        value={Math.min(currentTime, Math.max(0.1, duration))}
        disabled={duration <= 0}
        onChange={(e) => audioManager.seekCulturalAudio(Number(e.target.value))}
        className="w-full accent-[#D99B26] cursor-pointer disabled:opacity-50"
      />

      {/* Kontrol Minimal Profesional: Putar/Jeda, Stop, Ulangi, Volume */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {!isPlaying ? (
            <button
              type="button"
              disabled={snapshot.micActive}
              onClick={() => audioManager.playCulturalAudio(slotId, audioUrl, false)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D99B26] hover:bg-[#EBB33E] disabled:opacity-50 text-[#1D1206] text-xs md:text-sm font-extrabold cursor-pointer shadow-sm"
            >
              <Play className="w-4 h-4 fill-current" />
              Putar
            </button>
          ) : (
            <button
              type="button"
              onClick={() => audioManager.pauseCulturalAudio()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#144229] hover:bg-[#1E5B3A] text-[#FCF7EB] text-xs md:text-sm font-extrabold cursor-pointer shadow-sm"
            >
              <Pause className="w-4 h-4" />
              Jeda
            </button>
          )}

          <button
            type="button"
            disabled={!canStopOrReset}
            onClick={() => audioManager.stopCulturalAudio()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F4E0B5] disabled:opacity-45 border border-[#C78C26]/55 text-[#452408] text-xs font-extrabold cursor-pointer disabled:cursor-not-allowed"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            Stop
          </button>

          <button
            type="button"
            disabled={snapshot.micActive}
            onClick={() => audioManager.repeatCulturalAudio(slotId, audioUrl)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#FDF1D6] disabled:opacity-45 border border-[#C78C26]/55 text-[#123823] text-xs font-extrabold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#9A5B13]" />
            Ulangi
          </button>
        </div>

        <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#452408]">
          <Volume2 className="w-3.5 h-3.5 text-[#144229]" />
          <span className="sr-only">Volume audio {title}</span>
          <input
            type="range"
            aria-label={`Volume ${title}`}
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => audioManager.setCulturalVolume(Number(e.target.value))}
            className="w-20 sm:w-24 accent-[#144229] cursor-pointer"
          />
          <span className="font-mono w-8 text-right tabular-nums">
            {Math.round(volume * 100)}%
          </span>
        </label>
      </div>

      {error && (
        <p role="alert" className="text-xs font-bold text-[#991B1B] bg-[#FEE2E2] rounded-xl px-3 py-2">
          {error}
        </p>
      )}
    </div>
  );
};
