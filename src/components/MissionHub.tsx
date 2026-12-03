import React from 'react';
import {
  Award,
  BookMarked,
  BookText,
  CheckCircle2,
  ClipboardCheck,
  Play,
  Settings,
  User,
} from 'lucide-react';
import { MISSIONS, OFFICIAL_ASSETS } from '../data/curriculum';
import type { LabState, MissionId, ScreenId } from '../types/lab';
import { MascotHintBanner } from './EthnoArtwork';

interface MissionHubProps {
  state: LabState;
  onSelectMission: (missionId: MissionId) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const MissionHub: React.FC<MissionHubProps> = ({
  state,
  onSelectMission,
  onNavigate,
}) => {
  const completedCount = state.completedMissions.length;
  const studentDisplay = state.profile.name.trim() || 'Penjelajah Muda';
  const nextMission =
    MISSIONS.find((m) => !state.completedMissions.includes(m.id)) ?? MISSIONS[0];

  const mascotMessage =
    completedCount === 0
      ? 'Yuk mulai dari Misi 1: Kenali Calung!'
      : completedCount < 7
        ? `Progres ${completedCount}/7 misi selesai! Yuk lanjut ke Misi ${nextMission.order}: ${nextMission.mapTitle}.`
        : state.postTest === null
          ? 'Hebat, 7 misi selesai! Buka Asesmen Akhir untuk dapat Sertifikat.'
          : 'Semua misi & ujian tuntas! Lihat Sertifikatmu!';

  const supportMenu: { id: ScreenId; label: string; icon: React.ReactNode }[] = [
    { id: 'journal', label: 'Jurnal', icon: <BookText className="w-3.5 h-3.5 text-[#F3C45B]" /> },
    { id: 'badges', label: 'Lencana & Sertifikat', icon: <Award className="w-3.5 h-3.5 text-[#F3C45B]" /> },
    { id: 'cp_tp', label: 'CP & TP', icon: <BookMarked className="w-3.5 h-3.5 text-[#F3C45B]" /> },
    { id: 'pre_test', label: 'Asesmen Awal', icon: <ClipboardCheck className="w-3.5 h-3.5 text-[#F3C45B]" /> },
    { id: 'profile', label: 'Profil', icon: <User className="w-3.5 h-3.5 text-[#F3C45B]" /> },
    { id: 'settings', label: 'Pengaturan', icon: <Settings className="w-3.5 h-3.5 text-[#F3C45B]" /> },
  ];

  return (
    <div className="space-y-5">
      {/* Bar Atas Peta Petualangan: Sapaan Ringkas + Menu Pendukung */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src={
              state.profile.avatar === 'laras'
                ? OFFICIAL_ASSETS.charLaras
                : OFFICIAL_ASSETS.charBanyu
            }
            alt="Pendamping belajar"
            className="w-16 h-22 object-contain shrink-0 drop-shadow-[0_10px_14px_rgba(8,24,15,0.55)]"
          />
          <div className="rounded-2xl bg-[#0D2B1B]/82 border border-[#D99B26]/55 px-4 py-2 backdrop-blur-sm shadow-lg">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#F3C45B]">
              Peta Petualangan • {completedCount}/7 Misi
            </p>
            <h1 className="text-xl md:text-2xl font-extrabold text-[#FCF7EB] leading-tight">
              Halo, {studentDisplay}!
            </h1>
          </div>
        </div>

        <nav
          aria-label="Menu pendukung"
          className="ethno-wood-panel rounded-2xl p-2 flex flex-wrap items-center gap-1.5"
        >
          {supportMenu.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#194B2F] hover:bg-[#236540] text-[#FCF7EB] text-xs font-bold cursor-pointer transition-colors"
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Maskot Besar */}
      <MascotHintBanner
        message={mascotMessage}
        tone={completedCount === 7 ? 'green' : 'gold'}
      />

      {/* Jalur 7 Misi Petualangan */}
      <section
        aria-label="Daftar 7 Misi Petualangan"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {MISSIONS.map((m) => {
          const done = state.completedMissions.includes(m.id);
          const isNext = !done && m.id === nextMission.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectMission(m.id)}
              className={`group text-left rounded-2xl p-4 flex flex-col justify-between gap-3 transition-all cursor-pointer hover:-translate-y-1 shadow-lg border-2 backdrop-blur-sm ${
                done
                  ? 'bg-[#EAF5EC]/95 border-[#2E7D4F]'
                  : isNext
                    ? 'bg-[#FFF8E6]/96 border-[#D99B26] ring-2 ring-[#F3C45B]/70'
                    : 'bg-[#FCF7EB]/93 border-[#C78C26]/55 hover:border-[#D99B26]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <img
                  src={m.navIconUrl}
                  alt={m.mapTitle}
                  className="w-16 h-16 object-contain shrink-0 drop-shadow group-hover:scale-105 transition-transform"
                />
                <div className="flex flex-col items-end gap-1">
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#144229] text-[#F3C45B] text-xs font-extrabold">
                    Misi {m.order}
                  </span>
                  {done && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#1E6B42]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Selesai
                    </span>
                  )}
                </div>
              </div>

              <h2 className="text-base md:text-lg font-extrabold text-[#123823] leading-snug">
                {m.mapTitle}
              </h2>

              <div className="flex items-center justify-between pt-1">
                <img
                  src={m.prestasiBadgeUrl}
                  alt=""
                  className={`w-8 h-8 object-contain ${
                    done ? 'opacity-100' : 'opacity-45 grayscale-[45%]'
                  }`}
                />
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#D99B26] group-hover:bg-[#F3C45B] text-[#1D1206] text-xs font-extrabold">
                  <Play className="w-3 h-3 fill-current" />
                  {done ? 'Buka' : 'Mulai'}
                </span>
              </div>
            </button>
          );
        })}

        {/* Asesmen Akhir & Sertifikat */}
        <button
          type="button"
          onClick={() => onNavigate(state.postTest ? 'certificate' : 'post_test')}
          className="group text-left rounded-2xl p-4 flex flex-col justify-between gap-3 transition-all cursor-pointer hover:-translate-y-1 shadow-lg border-2 bg-[#144229]/94 border-[#F3C45B] text-[#FCF7EB]"
        >
          <div className="flex items-start justify-between gap-2">
            <img
              src={OFFICIAL_ASSETS.badges.masterEthnoStem}
              alt="Asesmen Akhir dan Sertifikat"
              className="w-16 h-16 object-contain shrink-0 drop-shadow group-hover:scale-105 transition-transform"
            />
            <span className="px-2.5 py-0.5 rounded-lg bg-[#D99B26] text-[#1D1206] text-xs font-extrabold">
              Puncak
            </span>
          </div>

          <h2 className="text-base md:text-lg font-extrabold text-[#F3C45B] leading-snug">
            Asesmen Akhir & Sertifikat
          </h2>

          <div className="flex items-center justify-between pt-1">
            <img
              src={OFFICIAL_ASSETS.medali.piala}
              alt=""
              className="w-8 h-8 object-contain"
            />
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#D99B26] group-hover:bg-[#F3C45B] text-[#1D1206] text-xs font-extrabold">
              {state.postTest ? 'Sertifikat' : 'Ujian Akhir'}
            </span>
          </div>
        </button>
      </section>
    </div>
  );
};
