import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { LAB_IDENTITY, OFFICIAL_ASSETS } from '../data/curriculum';
import type { StudentProfile } from '../types/lab';

interface OnboardingIdentityProps {
  profile: StudentProfile;
  onUpdateProfile: (patch: Partial<StudentProfile>) => void;
  onBack: () => void;
  onNext: () => void;
}

export const OnboardingIdentityView: React.FC<OnboardingIdentityProps> = ({
  profile,
  onUpdateProfile,
  onBack,
  onNext,
}) => {
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (profile.name.trim().length < 2) {
      setErrorMsg('Isi namamu minimal 2 huruf ya!');
      return;
    }
    setErrorMsg('');
    onNext();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center gap-4">
        <img
          src={
            profile.avatar === 'laras'
              ? OFFICIAL_ASSETS.charLaras
              : OFFICIAL_ASSETS.charBanyu
          }
          alt={profile.avatar === 'laras' ? 'Laras' : 'Banyu'}
          className="w-20 h-28 object-contain shrink-0 drop-shadow-[0_10px_14px_rgba(8,24,15,0.5)]"
        />
        <div className="ethno-card rounded-2xl px-5 py-3 flex-1">
          <p className="text-xs font-extrabold uppercase text-[#9A5B13]">
            Langkah 1/3 • Kenalan Yuk!
          </p>
          <h1 className="text-xl md:text-2xl font-extrabold text-[#123823] flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-[#1E6B42]" />
            Isi Identitas Siswa
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="ethno-card rounded-3xl p-5 md:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="onb-name" className="block text-xs font-bold text-[#123823] mb-1">
              Nama Siswa <span className="text-[#991B1B]">*</span>
            </label>
            <input
              id="onb-name"
              type="text"
              value={profile.name}
              onChange={(e) => onUpdateProfile({ name: e.target.value })}
              placeholder="Contoh: Arjuna Pratama"
              className="w-full rounded-xl bg-white border-2 border-[#C78C26]/55 px-3 py-2 text-sm text-[#123823]"
            />
          </div>

          <div>
            <label htmlFor="onb-group" className="block text-xs font-bold text-[#123823] mb-1">
              Nama Kelompok (Opsional)
            </label>
            <input
              id="onb-group"
              type="text"
              value={profile.groupName ?? ''}
              onChange={(e) => onUpdateProfile({ groupName: e.target.value })}
              placeholder="Contoh: Kelompok Bambu Wulung"
              className="w-full rounded-xl bg-white border-2 border-[#C78C26]/55 px-3 py-2 text-sm text-[#123823]"
            />
          </div>

          <div>
            <label htmlFor="onb-class" className="block text-xs font-bold text-[#123823] mb-1">
              Kelas
            </label>
            <input
              id="onb-class"
              type="text"
              value={profile.className}
              onChange={(e) => onUpdateProfile({ className: e.target.value })}
              className="w-full rounded-xl bg-white border-2 border-[#C78C26]/55 px-3 py-2 text-sm text-[#123823]"
            />
          </div>

          <div>
            <label htmlFor="onb-school" className="block text-xs font-bold text-[#123823] mb-1">
              Sekolah
            </label>
            <input
              id="onb-school"
              type="text"
              value={profile.school}
              onChange={(e) => onUpdateProfile({ school: e.target.value })}
              className="w-full rounded-xl bg-white border-2 border-[#C78C26]/55 px-3 py-2 text-sm text-[#123823]"
            />
          </div>

          <div>
            <label htmlFor="onb-teacher" className="block text-xs font-bold text-[#123823] mb-1">
              Guru Pembimbing
            </label>
            <input
              id="onb-teacher"
              type="text"
              value={profile.teacher}
              onChange={(e) => onUpdateProfile({ teacher: e.target.value })}
              className="w-full rounded-xl bg-white border-2 border-[#C78C26]/55 px-3 py-2 text-sm text-[#123823]"
            />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#123823]">Pilih Teman Belajar:</p>
          <div className="grid grid-cols-2 gap-3 max-w-md">
            {(['banyu', 'laras'] as const).map((av) => {
              const active = profile.avatar === av;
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

        {errorMsg && (
          <p role="alert" className="text-xs font-bold text-[#991B1B]">
            {errorMsg}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#194B2F] hover:bg-[#236540] text-[#FCF7EB] text-sm font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#F3C45B]" />
            Kembali
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D99B26] hover:bg-[#F3C45B] text-[#1D1206] text-sm font-extrabold cursor-pointer shadow"
          >
            Lanjut: Tujuan Belajar
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};

interface OnboardingTpProps {
  studentName: string;
  onBack: () => void;
  onNextPreTest: () => void;
}

export const OnboardingTpView: React.FC<OnboardingTpProps> = ({
  studentName,
  onBack,
  onNextPreTest,
}) => {
  const [showFull, setShowFull] = useState(false);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center gap-4">
        <img
          src={OFFICIAL_ASSETS.mascotCalung}
          alt="Maskot Calung"
          className="w-24 h-24 md:w-28 md:h-28 object-contain shrink-0 drop-shadow-[0_10px_14px_rgba(8,24,15,0.5)]"
        />
        <div className="ethno-card rounded-2xl px-5 py-3 flex-1">
          <p className="text-xs font-extrabold uppercase text-[#9A5B13]">
            Langkah 2/3 • Target Petualangan
          </p>
          <h1 className="text-xl md:text-2xl font-extrabold text-[#123823] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#1E6B42]" />
            Tujuan Belajar, {studentName.trim() || 'Penjelajah Muda'}
          </h1>
        </div>
      </div>

      <div className="ethno-card rounded-3xl p-5 md:p-6 space-y-4">
        <ul className="space-y-2.5 text-sm md:text-base font-semibold text-[#123823]">
          <li className="flex items-start gap-2.5">
            <span className="w-6 h-6 rounded-full bg-[#144229] text-[#F3C45B] text-xs font-extrabold flex items-center justify-center shrink-0">
              1
            </span>
            <span>Mengenal kearifan lokal Calung Banyumasan.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="w-6 h-6 rounded-full bg-[#144229] text-[#F3C45B] text-xs font-extrabold flex items-center justify-center shrink-0">
              2
            </span>
            <span>Membandingkan calung dengan alat musik Nusantara.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="w-6 h-6 rounded-full bg-[#144229] text-[#F3C45B] text-xs font-extrabold flex items-center justify-center shrink-0">
              3
            </span>
            <span>Membuat & menguji prototipe calung jinjing dengan aman.</span>
          </li>
        </ul>

        <div className="rounded-xl bg-[#FDF1D6] border border-[#C7831C]/60 p-3 flex items-center gap-2.5 text-xs font-bold text-[#452408]">
          <ShieldAlert className="w-4 h-4 text-[#9A5B13] shrink-0" />
          <span>Alat tajam (gergaji/pisau) selalu ditangani orang dewasa.</span>
        </div>

        <div>
          <button
            type="button"
            onClick={() => setShowFull((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#9A5B13] hover:underline cursor-pointer"
          >
            {showFull ? (
              <>
                <ChevronUp className="w-4 h-4" />
                Sembunyikan Detail Kurikulum
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                Lihat Selengkapnya (CP & TP Lengkap)
              </>
            )}
          </button>

          {showFull && (
            <div className="mt-3 space-y-2 text-xs text-[#2D4F3B] leading-relaxed border-t border-[#C78C26]/30 pt-3">
              <p>
                <strong>CP:</strong> {LAB_IDENTITY.cpUtama}
              </p>
              <p>
                <strong>TP:</strong> {LAB_IDENTITY.tpUtama}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#194B2F] hover:bg-[#236540] text-[#FCF7EB] text-sm font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#F3C45B]" />
            Sebelumnya
          </button>

          <button
            type="button"
            onClick={onNextPreTest}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D99B26] hover:bg-[#F3C45B] text-[#1D1206] text-sm font-extrabold cursor-pointer shadow"
          >
            Lanjut: Asesmen Awal
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
