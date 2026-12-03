import React, { useState } from 'react';
import {
  ArrowLeft,
  FileDown,
  Info,
  Music,
  RefreshCw,
  Settings,
  ShieldAlert,
  UserCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AUDIO_ATTRIBUTIONS,
  LAB_IDENTITY,
  OFFICIAL_ASSETS,
} from '../data/curriculum';
import { useAudioSnapshot } from '../contexts/AudioContext';
import type { LabState } from '../types/lab';
import { downloadLearningReportPdf } from '../utils/pdfReport';
import { EthnoStemLogo } from './EthnoArtwork';

export const InfoView: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="ethno-wood-panel rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Info className="w-5 h-5 text-[#F3C45B]" />
          <h1 className="text-lg md:text-xl font-extrabold text-[#FCF7EB]">
            Informasi Program
          </h1>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D99B26] hover:bg-[#F3C45B] text-[#1D1206] text-xs font-extrabold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <img
          src={OFFICIAL_ASSETS.charBanyu}
          alt="Banyu"
          className="w-24 h-32 object-contain shrink-0 drop-shadow-[0_10px_14px_rgba(8,24,15,0.5)]"
        />
        <div className="ethno-card rounded-2xl p-5 flex-1 space-y-3.5">
          <div className="flex items-center gap-3">
            <EthnoStemLogo className="w-12 h-12 shrink-0" />
            <div>
              <h2 className="text-xl font-extrabold text-[#123823]">
                {LAB_IDENTITY.appName}
              </h2>
              <p className="text-xs font-extrabold text-[#9A5B13]">
                {LAB_IDENTITY.tagline}
              </p>
            </div>
          </div>

          <p className="text-xs md:text-sm text-[#2D4F3B] leading-relaxed">
            {LAB_IDENTITY.programSummary}
          </p>

          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="rounded-xl bg-white/85 border border-[#C78C26]/40 p-3">
              <dt className="font-bold text-[#7F4B23]">Pengembang / Guru Pembimbing</dt>
              <dd className="font-extrabold text-[#123823] text-sm mt-0.5">
                {LAB_IDENTITY.teacher}
              </dd>
            </div>
            <div className="rounded-xl bg-white/85 border border-[#C78C26]/40 p-3">
              <dt className="font-bold text-[#7F4B23]">Satuan Pendidikan</dt>
              <dd className="font-extrabold text-[#123823] text-sm mt-0.5">
                {LAB_IDENTITY.school}
              </dd>
            </div>
            <div className="rounded-xl bg-white/85 border border-[#C78C26]/40 p-3">
              <dt className="font-bold text-[#7F4B23]">Jenjang & Mata Pelajaran</dt>
              <dd className="font-extrabold text-[#123823] text-sm mt-0.5">
                {LAB_IDENTITY.subject}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="ethno-card rounded-2xl p-4 md:p-5 space-y-2.5 text-xs md:text-sm text-[#123823]">
        <h3 className="font-extrabold text-sm md:text-base text-[#123823] flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-[#9A5B13]" />
          Keselamatan & Catatan Edukatif
        </h3>
        <ul className="space-y-1.5 text-xs md:text-sm text-[#2D4F3B] list-disc pl-5">
          <li>{LAB_IDENTITY.safetyShort}</li>
          <li>{LAB_IDENTITY.prototypeShort}</li>
          <li>{LAB_IDENTITY.cpStemNote}</li>
        </ul>
      </div>

      {/* Sumber Audio dan Referensi */}
      <section
        aria-label="Sumber Audio dan Referensi"
        className="ethno-card rounded-2xl p-4 md:p-5 space-y-3 text-xs md:text-sm text-[#123823]"
      >
        <div className="space-y-0.5">
          <h3 className="font-extrabold text-sm md:text-base text-[#123823] flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-[#9A5B13]" />
            Sumber Audio dan Referensi
          </h3>
          <p className="text-xs text-[#2D4F3B]">
            Seluruh rekaman audio pembelajaran disimpan sebagai berkas lokal aplikasi. Pemilik/kreator, tautan sumber, dan lisensi hanya dicantumkan apabila tersedia resmi.
          </p>
        </div>

        <div className="divide-y divide-[#C78C26]/25">
          {AUDIO_ATTRIBUTIONS.map((item) => (
            <div
              key={item.id}
              className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
            >
              <div>
                <p className="font-extrabold text-[#123823]">{item.title}</p>
                <p className="text-[11px] text-[#5C3416]">
                  Digunakan pada: {item.moduleUsage} • Berkas: <span className="font-mono">{item.fileName}</span>
                </p>
              </div>
              <div className="text-[11px] sm:text-right text-[#452408]">
                <p className="font-semibold">Sumber / Pemilik: {item.creatorOrSource}</p>
                <p className="text-[#7F4B23]">Lisensi: {item.licenseNote}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

interface SettingsViewProps {
  state: LabState;
  onToggleMusic: (enabled: boolean) => void;
  onOpenProfile: () => void;
  onBack: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  onToggleMusic,
  onOpenProfile,
  onBack,
}) => {
  const [pdfMessage, setPdfMessage] = useState('');
  const audioSnapshot = useAudioSnapshot();

  const handleDownloadPdf = () => {
    downloadLearningReportPdf(state);
    setPdfMessage('Laporan Belajar (PDF) berhasil diunduh!');
    window.setTimeout(() => setPdfMessage(''), 3000);
  };

  const handleRefreshApp = () => {
    window.location.reload();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="ethno-wood-panel rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Settings className="w-5 h-5 text-[#F3C45B]" />
          <h1 className="text-lg md:text-xl font-extrabold text-[#FCF7EB]">
            Pengaturan Aplikasi
          </h1>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D99B26] hover:bg-[#F3C45B] text-[#1D1206] text-xs font-extrabold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali
        </button>
      </div>

      {/* Pengaturan Musik Latar */}
      <div className="ethno-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-[#123823]">
            Musik Latar Calung
          </h2>
          <p className="text-xs text-[#2D4F3B] mt-0.5">
            Otomatis dijeda saat asesmen, laboratorium bunyi, pemutaran contoh bunyi, dan mikrofon aktif.
          </p>
          {state.musicEnabled && audioSnapshot.backsound.status === 'paused_by_activity' && (
            <p className="text-[11px] font-bold text-[#9A5B13] mt-1">
              Status saat ini: Musik Dijeda ({audioSnapshot.backsound.pauseReason})
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onToggleMusic(!state.musicEnabled)}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer ${
            state.musicEnabled
              ? 'bg-[#D99B26] text-[#1D1206]'
              : 'bg-[#144229] text-[#FCF7EB]'
          }`}
        >
          {state.musicEnabled ? (
            <>
              <Music className="w-4 h-4" />
              Musik ON
            </>
          ) : (
            <>
              <VolumeX className="w-4 h-4 text-[#F3C45B]" />
              Musik OFF
            </>
          )}
        </button>
      </div>

      {/* Profil Penjelajah & Laporan Belajar PDF */}
      <div className="ethno-card rounded-2xl p-5 space-y-3">
        <h2 className="text-base font-extrabold text-[#123823]">
          Profil Penjelajah & Laporan Belajar
        </h2>
        <p className="text-xs text-[#2D4F3B]">
          Progres belajarmu tersimpan otomatis. Kamu dapat melengkapi identitas atau mengunduh laporan PDF kapan saja.
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenProfile}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D99B26] hover:bg-[#F3C45B] text-[#1D1206] text-xs font-extrabold cursor-pointer"
          >
            <UserCheck className="w-4 h-4" />
            Buka Profil Penjelajah
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#144229] hover:bg-[#1E5B3A] text-[#FCF7EB] text-xs font-bold cursor-pointer"
          >
            <FileDown className="w-4 h-4 text-[#F3C45B]" />
            Unduh Laporan Belajar (PDF)
          </button>
        </div>
        {pdfMessage && (
          <p className="text-xs font-extrabold text-[#1E6B42]">{pdfMessage}</p>
        )}
      </div>

      {/* Muat Ulang */}
      <div className="ethno-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-[#123823]">
            Muat Ulang Aplikasi
          </h2>
          <p className="text-xs text-[#2D4F3B] mt-0.5">
            Menyegarkan tampilan tanpa menghapus identitas, progres misi, hasil asesmen, maupun jurnalmu.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRefreshApp}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#144229] hover:bg-[#1E5B3A] text-[#FCF7EB] text-sm font-extrabold cursor-pointer"
        >
          <RefreshCw className="w-4 h-4 text-[#F3C45B]" />
          Muat Ulang
        </button>
      </div>
    </div>
  );
};
