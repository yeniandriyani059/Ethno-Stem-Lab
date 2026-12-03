import React from 'react';
import { ArrowLeft, Award, CheckCircle2, Lock, Printer, UserPen } from 'lucide-react';
import { BADGES, MISSIONS, OFFICIAL_ASSETS } from '../data/curriculum';
import type { LabState, StudentProfile } from '../types/lab';
import { computeBadgeUnlocks } from '../utils/labLogic';
import { MascotHintBanner } from './EthnoArtwork';

interface BadgesCertificateViewProps {
  mode: 'badges' | 'certificate';
  state: LabState;
  onUpdateProfile: (patch: Partial<StudentProfile>) => void;
  onGoProfile: () => void;
  onBack?: () => void;
}

export const BadgesCertificateView: React.FC<BadgesCertificateViewProps> = ({
  mode,
  state,
  onUpdateProfile,
  onGoProfile,
  onBack,
}) => {
  const unlockedIds = computeBadgeUnlocks(state);
  const studentName = state.profile.name.trim();
  const teacherName = state.profile.teacher.trim() || 'Yeni Andriyani, S.Pd.';
  const principalName = state.profile.principal.trim();
  const completedAllMissions = state.completedMissions.length === 7;
  const readyForFullCertificate = completedAllMissions && state.postTest !== null;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Bagian Lencana Pencapaian Individual */}
      <section className="no-print space-y-4">
        <div className="ethno-wood-panel rounded-2xl p-4 md:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl md:text-2xl font-extrabold text-[#FCF7EB] flex items-center gap-2.5">
              <Award className="w-6 h-6 text-[#F3C45B]" />
              Lencana & Sertifikat ({unlockedIds.length}/{BADGES.length})
            </h1>
            <p className="text-xs text-[#E8DFC8]">
              Terbuka otomatis saat menyelesaikan asesmen dan misi petualangan.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <img
              src={OFFICIAL_ASSETS.bannerPencapaian}
              alt="Lencana Pencapaian ETHNO STEM LAB"
              className="h-12 md:h-14 w-auto object-contain shrink-0"
            />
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
        </div>

        <MascotHintBanner
          tone={unlockedIds.length === BADGES.length ? 'green' : 'gold'}
          title="Semangat Koleksi Lencana"
          message={
            unlockedIds.length === BADGES.length
              ? 'Semua 9 Lencana Pencapaian berhasil kamu buka! Kamu resmi menjadi Master Ethno-STEM!'
              : `Kamu sudah membuka ${unlockedIds.length} dari ${BADGES.length} lencana. Selesaikan misi lainnya untuk membuka semua lencana!`
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BADGES.map((badge) => {
            const unlocked = unlockedIds.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`ethno-card rounded-2xl p-4 flex items-center gap-3.5 transition-all ${
                  unlocked ? 'ring-2 ring-[#2E7D4F]' : 'opacity-80'
                }`}
              >
                <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                  <img
                    src={badge.imageUrl}
                    alt={badge.title}
                    className={`w-full h-full object-contain ${
                      unlocked ? 'drop-shadow-md' : 'grayscale opacity-50'
                    }`}
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-extrabold text-[#123823]">{badge.title}</p>
                  <p className="text-xs text-[#2E543D] leading-snug">{badge.description}</p>
                  <p
                    className={`inline-flex items-center gap-1 text-[11px] font-extrabold ${
                      unlocked ? 'text-[#1E6B42]' : 'text-[#8C5312]'
                    }`}
                  >
                    {unlocked ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Terbuka
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3" />
                        {badge.criteriaLabel}
                      </>
                    )}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* 7 Lencana Prestasi Per Misi */}
        <div className="ethno-card rounded-2xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base md:text-lg font-extrabold text-[#123823]">
              Lencana Prestasi Misi ({state.completedMissions.length}/7 Misi)
            </h2>
            <span className="text-xs font-semibold text-[#6E472B]">
              Terbuka sesuai misi yang selesai
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {MISSIONS.map((m) => {
              const unlocked = state.completedMissions.includes(m.id);
              return (
                <div
                  key={m.id}
                  className={`rounded-xl border p-2.5 text-center flex flex-col items-center gap-1.5 ${
                    unlocked
                      ? 'bg-[#E5F2E8] border-[#2E7D4F]/60'
                      : 'bg-white/60 border-[#C78C26]/30 opacity-65'
                  }`}
                >
                  <img
                    src={m.prestasiBadgeUrl}
                    alt={`Prestasi ${m.title}`}
                    className={`w-16 h-16 object-contain ${
                      unlocked ? 'drop-shadow' : 'grayscale opacity-55'
                    }`}
                  />
                  <span className="text-[11px] font-extrabold text-[#123823]">
                    {m.order}. {m.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bagian Sertifikat Asli Dinamis */}
      <section className="space-y-4">
        <div className="no-print ethno-card rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-[#123823]">
                Sertifikat Penghargaan ETHNO STEM LAB
              </h2>
              <p className="text-xs text-[#2E543D] mt-0.5">
                {readyForFullCertificate
                  ? 'Selamat! Seluruh 7 misi dan Asesmen Akhir telah selesai. Sertifikat siap dicetak atau disimpan sebagai PDF.'
                  : `Progres tercatat: ${state.completedMissions.length}/7 misi selesai. Isi nama siswa, guru pembimbing, dan kepala sekolah di bawah sebelum mencetak.`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onGoProfile}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#144229] hover:bg-[#1E5B3A] text-[#FCF7EB] text-xs font-bold cursor-pointer"
              >
                <UserPen className="w-3.5 h-3.5 text-[#F3C45B]" />
                Buka Profil
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D99B26] hover:bg-[#EBB33E] text-[#1D1206] text-sm font-extrabold cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Cetak / Simpan PDF
              </button>
            </div>
          </div>

          {/* Isian Cepat Dinamis Langsung untuk Sertifikat */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#C78C26]/35">
            <div>
              <label htmlFor="cert-student" className="block text-xs font-bold text-[#123823] mb-1">
                Nama Siswa pada Sertifikat
              </label>
              <input
                id="cert-student"
                type="text"
                value={state.profile.name}
                onChange={(e) => onUpdateProfile({ name: e.target.value })}
                placeholder="Ketik nama lengkap siswa..."
                className="w-full rounded-xl bg-white border-2 border-[#C78C26]/50 px-3 py-1.5 text-sm text-[#123823]"
              />
            </div>
            <div>
              <label htmlFor="cert-teacher" className="block text-xs font-bold text-[#123823] mb-1">
                Guru Pembimbing
              </label>
              <input
                id="cert-teacher"
                type="text"
                value={state.profile.teacher}
                onChange={(e) => onUpdateProfile({ teacher: e.target.value })}
                placeholder="Yeni Andriyani, S.Pd."
                className="w-full rounded-xl bg-white border-2 border-[#C78C26]/50 px-3 py-1.5 text-sm text-[#123823]"
              />
            </div>
            <div>
              <label htmlFor="cert-principal" className="block text-xs font-bold text-[#123823] mb-1">
                Kepala Sekolah
              </label>
              <input
                id="cert-principal"
                type="text"
                value={state.profile.principal}
                onChange={(e) => onUpdateProfile({ principal: e.target.value })}
                placeholder="Ketik nama Kepala Sekolah..."
                className="w-full rounded-xl bg-white border-2 border-[#C78C26]/50 px-3 py-1.5 text-sm text-[#123823]"
              />
            </div>
          </div>
        </div>

        {/* Template Sertifikat Asli (1536x1024) dengan Overlay Teks Dinamis di Slot Resminya */}
        <div
          className={`print-only-certificate relative w-full aspect-[1536/1024] rounded-2xl overflow-hidden shadow-2xl border-4 border-[#D99B26] select-none ${
            mode === 'certificate' ? 'ring-4 ring-[#F3C45B]/60' : ''
          }`}
        >
          <img
            src={OFFICIAL_ASSETS.certificateTemplate}
            alt="Sertifikat Penghargaan ETHNO STEM LAB Nusantara"
            className="w-full h-full object-contain block"
          />

          {/* Slot Nama Siswa pada pita putih "Diberikan kepada:" */}
          <div className="absolute top-[41.2%] left-[24%] right-[24%] h-[7.2%] flex items-center justify-center px-2">
            <p
              data-testid="certificate-student-name"
              className="text-center font-extrabold text-[#3B1F0A] truncate max-w-full"
              style={{ fontSize: 'clamp(14px, 2.7vw, 32px)' }}
            >
              {studentName || 'Nama Siswa'}
            </p>
          </div>

          {/* Slot Tanda Tangan Guru Pembimbing (garis titik kiri) */}
          <div className="absolute top-[85.5%] left-[24.5%] w-[21%] flex items-center justify-center">
            <p
              data-testid="certificate-teacher-name"
              className="text-center font-bold text-[#2F1908] truncate max-w-full"
              style={{ fontSize: 'clamp(9px, 1.3vw, 15px)' }}
            >
              {teacherName}
            </p>
          </div>

          {/* Slot Tanda Tangan Kepala Sekolah (garis titik kanan) */}
          <div className="absolute top-[85.5%] left-[54.5%] w-[22%] flex items-center justify-center">
            <p
              data-testid="certificate-principal-name"
              className="text-center font-bold text-[#2F1908] truncate max-w-full"
              style={{ fontSize: 'clamp(9px, 1.3vw, 15px)' }}
            >
              {principalName || 'Kepala Sekolah'}
            </p>
          </div>
        </div>

        {/* Ringkasan Progres Terverifikasi di Luar Template Asli */}
        <div className="no-print ethno-card rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
          <div className="rounded-xl bg-white/80 border border-[#C78C26]/40 p-2.5">
            <p className="text-[#5C3416] font-semibold">Misi Selesai</p>
            <p className="text-base font-extrabold font-mono tabular-nums text-[#123823]">
              {state.completedMissions.length}/7
            </p>
          </div>
          <div className="rounded-xl bg-white/80 border border-[#C78C26]/40 p-2.5">
            <p className="text-[#5C3416] font-semibold">Lencana Terbuka</p>
            <p className="text-base font-extrabold font-mono tabular-nums text-[#123823]">
              {unlockedIds.length}/{BADGES.length}
            </p>
          </div>
          <div className="rounded-xl bg-white/80 border border-[#C78C26]/40 p-2.5">
            <p className="text-[#5C3416] font-semibold">Asesmen Awal</p>
            <p className="text-base font-extrabold font-mono tabular-nums text-[#123823]">
              {state.preTest ? `${state.preTest.percentage}%` : 'Belum Diisi'}
            </p>
          </div>
          <div className="rounded-xl bg-white/80 border border-[#C78C26]/40 p-2.5">
            <p className="text-[#5C3416] font-semibold">Asesmen Akhir</p>
            <p className="text-base font-extrabold font-mono tabular-nums text-[#123823]">
              {state.postTest ? `${state.postTest.percentage}%` : 'Belum Diisi'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
