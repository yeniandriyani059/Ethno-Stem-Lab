import React, { useEffect } from 'react';
import { Info, Music, Play, RotateCcw, Settings, VolumeX } from 'lucide-react';
import { LAB_IDENTITY, OFFICIAL_ASSETS } from '../data/curriculum';

interface TitleScreenProps {
  studentName: string;
  hasProgress: boolean;
  musicEnabled?: boolean;
  onToggleMusic?: () => void;
  onStartFresh: () => void;
  onContinue: () => void;
  onOpenInfo: () => void;
  onOpenSettings: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  studentName,
  hasProgress,
  musicEnabled = true,
  onToggleMusic,
  onStartFresh,
  onContinue,
  onOpenInfo,
  onOpenSettings,
}) => {
  const handlePrimaryAction = hasProgress ? onContinue : onStartFresh;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
        e.preventDefault();
        handlePrimaryAction();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handlePrimaryAction]);

  return (
    <div className="relative min-h-screen lg:h-screen w-full overflow-x-hidden lg:overflow-hidden flex flex-col justify-between bg-[#070B08] text-[#FCF7EB]">
      {/* Latar Belakang Pendhapa Asli */}
      <img
        src={OFFICIAL_ASSETS.bgPendhapa}
        alt="Pendhapa Jawa dan calung bambu di pedesaan Banyumas"
        className="absolute inset-0 z-0 w-full h-full object-cover object-center select-none pointer-events-none"
      />

      {/* Gradasi Overlay Hitam Transparan Horizontal: Kiri 80% -> Tengah 65% -> Kanan 55% */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 pointer-events-none bg-[linear-gradient(90deg,rgba(0,0,0,0.80)_0%,rgba(0,0,0,0.65)_50%,rgba(0,0,0,0.55)_100%)]"
      />

      {/* Vignette Hitam Lembut pada Sudut Layar */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_46%,rgba(0,0,0,0.58)_100%)]"
      />

      {/* Bar Atas Ringkas: Musik, Informasi & Pengaturan */}
      <header className="relative z-20 max-w-7xl w-full mx-auto px-5 sm:px-8 pt-4 sm:pt-5 flex items-center justify-end gap-2.5">
        {onToggleMusic && (
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={musicEnabled ? 'Matikan musik latar' : 'Nyalakan musik latar'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              musicEnabled
                ? 'bg-[#D99B26]/90 hover:bg-[#F3C45B] text-[#1D1206] border-[#FFE5A3]/70'
                : 'bg-black/45 hover:bg-black/70 text-[#FCF7EB] border-[#D99B26]/55'
            }`}
          >
            {musicEnabled ? (
              <Music className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-[#F3C45B]" />
            )}
            {musicEnabled ? 'Musik ON' : 'Musik OFF'}
          </button>
        )}
        <button
          type="button"
          onClick={onOpenInfo}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/45 hover:bg-black/70 text-[#FCF7EB] text-xs font-semibold border border-[#D99B26]/55 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Info className="w-3.5 h-3.5 text-[#F3C45B]" />
          Informasi
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/45 hover:bg-black/70 text-[#FCF7EB] text-xs font-semibold border border-[#D99B26]/55 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Settings className="w-3.5 h-3.5 text-[#F3C45B]" />
          Pengaturan
        </button>
      </header>

      {/* Konten Utama: 45% Tipografi (Kiri) & 55% Karakter (Kanan) */}
      <main className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 py-4 lg:py-0 flex-1 flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-4 min-h-0">
        {/* Kiri (45%): Tipografi Cinematic Premium & Tombol Aksi */}
        <div className="w-full lg:w-[45%] flex flex-col items-start space-y-4 sm:space-y-5">
          <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.24em] text-[#E6C57B]">
            INTERACTIVE CULTURAL SCIENCE LABORATORY
          </p>

          <h1 className="font-cinzel font-bold text-5xl sm:text-6xl lg:text-[4.15rem] xl:text-[4.85rem] leading-[1.02] tracking-[0.04em] drop-shadow-[0_6px_22px_rgba(0,0,0,0.85)]">
            <span className="block text-[#FCF7EB]">ETHNO</span>
            <span className="block text-[#F3C45B]">STEM LAB</span>
          </h1>

          <p className="text-base sm:text-lg xl:text-xl font-medium text-[#F4EAD2]/95 tracking-wide">
            {LAB_IDENTITY.tagline}
          </p>

          <div
            aria-hidden="true"
            className="h-px w-28 bg-gradient-to-r from-[#F3C45B] via-[#D99B26]/70 to-transparent"
          />

          <div className="text-sm sm:text-base font-medium text-[#DDD5C2]/90 leading-relaxed">
            <p>IPAS — Fase C</p>
            <p>Kelas V Sekolah Dasar</p>
          </div>

          {hasProgress && studentName.trim() && (
            <p className="text-xs sm:text-sm font-medium text-[#F4EAD2]/90">
              Selamat datang kembali,{' '}
              <span className="font-bold text-[#F3C45B]">{studentName}</span>
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              data-start="true"
              onClick={handlePrimaryAction}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-b from-[#F3C45B] to-[#C8881C] hover:from-[#FAD474] hover:to-[#D99B26] text-[#1A1005] font-bold text-sm sm:text-base tracking-wide shadow-[0_12px_30px_rgba(217,155,38,0.28)] border border-[#FFE5A3]/60 transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" strokeWidth={2.2} />
              {hasProgress ? 'Lanjutkan Petualangan' : 'Mulai Petualangan'}
            </button>

            {hasProgress && (
              <button
                type="button"
                onClick={onStartFresh}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-transparent hover:bg-[#F3C45B]/12 text-[#F3C45B] font-semibold text-sm border border-[#D99B26]/85 hover:border-[#F3C45B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Mulai Petualangan Baru
              </button>
            )}
          </div>
        </div>

        {/* Kanan (55%): Banyu (kiri), Maskot Calung (tengah), Laras (kanan) Utuh Kepala hingga Kaki */}
        <div className="w-full lg:w-[55%] lg:self-end lg:pb-4 flex items-end justify-center lg:justify-end select-none min-w-0">
          <div className="w-full max-w-[460px] sm:max-w-[580px] lg:max-w-none flex items-end justify-center">
            <img
              src={OFFICIAL_ASSETS.charBanyu}
              alt="Banyu"
              className="w-[35%] max-w-[155px] sm:max-w-[210px] lg:max-w-[255px] xl:max-w-[285px] max-h-[60vh] lg:max-h-[76vh] h-auto object-contain brightness-105 contrast-[1.03] drop-shadow-[0_0_2px_rgba(243,196,91,0.4)] drop-shadow-[0_22px_30px_rgba(0,0,0,0.92)]"
            />
            <img
              src={OFFICIAL_ASSETS.mascotCalung}
              alt="Maskot Calung"
              className="w-[35%] max-w-[160px] sm:max-w-[215px] lg:max-w-[260px] xl:max-w-[290px] max-h-[56vh] lg:max-h-[70vh] h-auto object-contain -mx-3 sm:-mx-4 z-20 brightness-105 contrast-[1.03] drop-shadow-[0_0_2px_rgba(243,196,91,0.48)] drop-shadow-[0_24px_34px_rgba(0,0,0,0.95)]"
            />
            <img
              src={OFFICIAL_ASSETS.charLaras}
              alt="Laras"
              className="w-[35%] max-w-[155px] sm:max-w-[210px] lg:max-w-[255px] xl:max-w-[285px] max-h-[60vh] lg:max-h-[76vh] h-auto object-contain brightness-105 contrast-[1.03] drop-shadow-[0_0_2px_rgba(243,196,91,0.4)] drop-shadow-[0_22px_30px_rgba(0,0,0,0.92)]"
            />
          </div>
        </div>
      </main>

      <div className="h-3 sm:h-4" aria-hidden="true" />
    </div>
  );
};
