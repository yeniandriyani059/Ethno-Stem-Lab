import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, FileDown, Save, UserCheck } from 'lucide-react';
import { BADGES, OFFICIAL_ASSETS } from '../data/curriculum';
import type { LabState, StudentProfile } from '../types/lab';
import { computeBadgeUnlocks } from '../utils/labLogic';
import { downloadLearningReportPdf } from '../utils/pdfReport';
import { MascotHintBanner } from './EthnoArtwork';

interface ProfileExportViewProps {
  state: LabState;
  onUpdateProfile: (patch: Partial<StudentProfile>) => void;
  onBack?: () => void;
}

export const ProfileExportView: React.FC<ProfileExportViewProps> = ({
  state,
  onUpdateProfile,
  onBack,
}) => {
  const [savedBanner, setSavedBanner] = useState(false);
  const [pdfNotice, setPdfNotice] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2500);
  };

  const handleDownloadPdf = () => {
    downloadLearningReportPdf(state);
    setPdfNotice('Laporan Belajar (PDF) berhasil dibuat dan diunduh!');
    window.setTimeout(() => setPdfNotice(''), 3500);
  };

  const unlockedBadges = computeBadgeUnlocks(state).length;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="ethno-wood-panel rounded-2xl p-4 md:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-[#FCF7EB] flex items-center gap-2.5">
            <UserCheck className="w-6 h-6 text-[#F3C45B]" />
            Profil Penjelajah
          </h1>
          <p className="text-xs text-[#E8DFC8] mt-0.5">
            Identitas ini tampil pada Sertifikat Penghargaan dan Laporan Belajar (PDF).
          </p>
        </div>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D99B26] hover:bg-[#F3C45B] text-[#1D1206] text-xs font-extrabold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Peta Petualangan
          </button>
        )}
      </div>

      <MascotHintBanner
        title="Lengkapi Identitasmu"
        message="Isi nama siswa, kelompok, guru pembimbing, dan kepala sekolah agar laporan belajar dan sertifikatmu lengkap!"
      />

      <form onSubmit={handleSave} className="ethno-card rounded-2xl p-5 md:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-bold text-[#123823] mb-1">
              Nama Lengkap Siswa
            </label>
            <input
              id="prof-name"
              type="text"
              value={state.profile.name}
              onChange={(e) => onUpdateProfile({ name: e.target.value })}
              placeholder="Contoh: Arjuna Pratama"
              className="w-full rounded-xl bg-white border-2 border-[#C78C26]/55 px-3 py-2 text-sm text-[#123823]"
            />
          </div>

          <div>
            <label htmlFor="prof-group" className="block text-xs font-bold text-[#123823] mb-1">
              Nama Kelompok
            </label>
            <input
              id="prof-group"
              type="text"
              value={state.profile.groupName ?? ''}
              onChange={(e) => onUpdateProfile({ groupName: e.target.value })}
              placeholder="Contoh: Kelompok Bambu Wulung"
              className="w-full rounded-xl bg-white border-2 border-[#C78C26]/55 px-3 py-2 text-sm text-[#123823]"
            />
          </div>

          <div>
            <label htmlFor="prof-class" className="block text-xs font-bold text-[#123823] mb-1">
              Kelas
            </label>
            <input
              id="prof-class"
              type="text"
              value={state.profile.className}
              onChange={(e) => onUpdateProfile({ className: e.target.value })}
              className="w-full rounded-xl bg-white border-2 border-[#C78C26]/55 px-3 py-2 text-sm text-[#123823]"
            />
          </div>

          <div>
            <label htmlFor="prof-school" className="block text-xs font-bold text-[#123823] mb-1">
              Sekolah
            </label>
            <input
              id="prof-school"
              type="text"
              value={state.profile.school}
              onChange={(e) => onUpdateProfile({ school: e.target.value })}
              className="w-full rounded-xl bg-white border-2 border-[#C78C26]/55 px-3 py-2 text-sm text-[#123823]"
            />
          </div>

          <div>
            <label htmlFor="prof-teacher" className="block text-xs font-bold text-[#123823] mb-1">
              Guru Pembimbing
            </label>
            <input
              id="prof-teacher"
              type="text"
              value={state.profile.teacher}
              onChange={(e) => onUpdateProfile({ teacher: e.target.value })}
              className="w-full rounded-xl bg-white border-2 border-[#C78C26]/55 px-3 py-2 text-sm text-[#123823]"
            />
          </div>

          <div>
            <label htmlFor="prof-principal" className="block text-xs font-bold text-[#123823] mb-1">
              Kepala Sekolah (untuk Sertifikat)
            </label>
            <input
              id="prof-principal"
              type="text"
              value={state.profile.principal}
              onChange={(e) => onUpdateProfile({ principal: e.target.value })}
              placeholder="Contoh: Kepala SD Negeri Karanggintung 06"
              className="w-full rounded-xl bg-white border-2 border-[#C78C26]/55 px-3 py-2 text-sm text-[#123823]"
            />
          </div>
        </div>

        {/* Pilihan Avatar Pendamping */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#123823]">Pilih Pendamping Belajarmu</p>
          <div className="grid grid-cols-2 gap-3 max-w-md">
            {(['banyu', 'laras'] as const).map((av) => {
              const active = state.profile.avatar === av;
              return (
                <button
                  key={av}
                  type="button"
                  onClick={() => onUpdateProfile({ avatar: av })}
                  className={`flex items-center gap-3 p-2.5 rounded-2xl border-2 text-left cursor-pointer transition-all ${
                    active
                      ? 'bg-[#E5F2E8] border-[#1E6B42] shadow-md'
                      : 'bg-white/75 border-[#C78C26]/40 hover:bg-white'
                  }`}
                >
                  <img
                    src={av === 'banyu' ? OFFICIAL_ASSETS.charBanyu : OFFICIAL_ASSETS.charLaras}
                    alt={av === 'banyu' ? 'Banyu' : 'Laras'}
                    className="w-12 h-14 object-contain shrink-0"
                  />
                  <div>
                    <p className="text-sm font-extrabold text-[#123823] capitalize">{av}</p>
                    <p className="text-xs font-semibold text-[#6E472B]">
                      {active ? 'Dipilih ✓' : 'Pilih'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D99B26] hover:bg-[#EBB33E] text-[#1D1206] text-sm font-extrabold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Simpan Profil
          </button>
          {savedBanner && (
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1E6B42]">
              <CheckCircle2 className="w-4 h-4" />
              Profil penjelajah berhasil disimpan!
            </span>
          )}
        </div>
      </form>

      {/* Unduh Laporan Belajar (PDF) */}
      <div className="ethno-card rounded-2xl p-5 md:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#123823]">
              Laporan Belajar Penjelajah
            </h2>
            <p className="text-xs text-[#2E543D] mt-0.5">
              Unduh laporan rapi ukuran A4 siap cetak untuk dikumpulkan kepada{' '}
              {state.profile.teacher.replace(/\.+$/, '')}.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#144229] hover:bg-[#1E5B3A] text-[#FCF7EB] text-sm font-extrabold border border-[#D99B26]/70 shadow cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileDown className="w-4 h-4 text-[#F3C45B]" />
            Unduh Laporan Belajar (PDF)
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="rounded-xl bg-white/85 border border-[#C78C26]/40 p-3">
            <p className="font-bold text-[#7F4B23]">Misi Selesai</p>
            <p className="text-base font-extrabold text-[#123823] tabular-nums mt-0.5">
              {state.completedMissions.length}/7
            </p>
          </div>
          <div className="rounded-xl bg-white/85 border border-[#C78C26]/40 p-3">
            <p className="font-bold text-[#7F4B23]">Pengukuran Nyata</p>
            <p className="text-base font-extrabold text-[#123823] tabular-nums mt-0.5">
              {state.micTrials.length} data
            </p>
          </div>
          <div className="rounded-xl bg-white/85 border border-[#C78C26]/40 p-3">
            <p className="font-bold text-[#7F4B23]">Uji Lab Virtual</p>
            <p className="text-base font-extrabold text-[#123823] tabular-nums mt-0.5">
              {state.investigationTrials.length} data
            </p>
          </div>
          <div className="rounded-xl bg-white/85 border border-[#C78C26]/40 p-3">
            <p className="font-bold text-[#7F4B23]">Lencana</p>
            <p className="text-base font-extrabold text-[#123823] tabular-nums mt-0.5">
              {unlockedBadges}/{BADGES.length}
            </p>
          </div>
        </div>

        {pdfNotice && (
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1E6B42]">
            <CheckCircle2 className="w-4 h-4" />
            {pdfNotice}
          </p>
        )}
      </div>
    </div>
  );
};
