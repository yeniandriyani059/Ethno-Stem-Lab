import React, { useEffect, useState } from 'react';
import { ArrowLeft, Music, Pause, VolumeX } from 'lucide-react';
import {
  LAB_IDENTITY,
  MISSIONS,
  OFFICIAL_ASSETS,
  POST_TEST_QUESTIONS,
  PRE_TEST_QUESTIONS,
} from './data/curriculum';
import { useAudioSnapshot } from './contexts/AudioContext';
import { useLabState } from './hooks/useLabState';
import type { MissionId, ScreenId } from './types/lab';
import { audioManager } from './utils/audioManager';
import { EthnoStemLogo } from './components/EthnoArtwork';
import { TitleScreen } from './components/TitleScreen';
import { InfoView, SettingsView } from './components/InfoAndSettingsView';
import {
  OnboardingIdentityView,
  OnboardingTpView,
} from './components/OnboardingFlowView';
import { MissionHub } from './components/MissionHub';
import { CpTpView } from './components/CpTpView';
import { AssessmentsView } from './components/AssessmentsView';
import { JournalView } from './components/JournalView';
import { ProfileExportView } from './components/ProfileExportView';
import { BadgesCertificateView } from './components/BadgesCertificateView';
import { DiscoverMission } from './components/missions/DiscoverMission';
import { ExploreMission } from './components/missions/ExploreMission';
import { InvestigateMission } from './components/missions/InvestigateMission';
import { DesignMission } from './components/missions/DesignMission';
import { CreateMission } from './components/missions/CreateMission';
import { AnalyzeMission } from './components/missions/AnalyzeMission';
import { PreserveMission } from './components/missions/PreserveMission';

function resolveSceneBackground(screen: ScreenId, activeMission: MissionId): string {
  if (
    screen === 'hub' ||
    screen === 'cp_tp' ||
    screen === 'title' ||
    screen === 'info' ||
    screen === 'settings' ||
    screen === 'onboarding_identity' ||
    screen === 'onboarding_tp'
  ) {
    return OFFICIAL_ASSETS.bgPendhapa;
  }
  if (screen === 'journal') {
    return OFFICIAL_ASSETS.bgGaleriNusantara;
  }
  if (
    screen === 'badges' ||
    screen === 'certificate' ||
    screen === 'profile' ||
    screen === 'pre_test' ||
    screen === 'post_test'
  ) {
    return OFFICIAL_ASSETS.bgPanggungFestival;
  }
  switch (activeMission) {
    case 'discover':
      return OFFICIAL_ASSETS.bgWorkshopTrad;
    case 'explore':
      return OFFICIAL_ASSETS.bgGaleriNusantara;
    case 'investigate':
    case 'analyze':
      return OFFICIAL_ASSETS.bgLabAkustik;
    case 'design':
    case 'create':
      return OFFICIAL_ASSETS.bgWorkshopTropis;
    case 'preserve':
      return OFFICIAL_ASSETS.bgPanggungFestival;
    default:
      return OFFICIAL_ASSETS.bgPendhapa;
  }
}

export default function App() {
  const {
    state,
    updateProfile,
    markMissionCompleted,
    updateSlatSpec,
    resetSlatsToDefault,
    assignWorkshopSlot,
    autoAssembleWorkshop,
    clearWorkshopSlots,
    setWorkshopSafetyChecked,
    addInvestigationTrial,
    clearInvestigationTrials,
    addMicTrial,
    removeMicTrial,
    addJournalEntry,
    deleteJournalEntry,
    setPreTest,
    setPostTest,
    updateDesignPlan,
    updatePreservationPlan,
    markExploreInstrumentVisited,
    setDiscoverReflectionSaved,
    setMusicEnabled,
    resetAllProgress,
  } = useLabState();

  const [screen, setScreen] = useState<ScreenId>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'hub';
    }
    return 'title';
  });
  const [activeMission, setActiveMission] = useState<MissionId>('discover');
  const [returnScreen, setReturnScreen] = useState<'title' | 'hub'>('hub');
  const [preTestFromOnboarding, setPreTestFromOnboarding] = useState(false);
  const [confirmNewAdventure, setConfirmNewAdventure] = useState(false);
  const audioSnapshot = useAudioSnapshot();

  const hasProgress =
    state.profile.name.trim().length > 0 ||
    state.completedMissions.length > 0 ||
    state.preTest !== null ||
    state.postTest !== null ||
    state.journalEntries.length > 0 ||
    state.investigationTrials.length > 0 ||
    state.micTrials.length > 0;

  useEffect(() => {
    document.body.dataset.state = screen === 'title' ? 'title' : 'playing';
  }, [screen]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen, activeMission]);

  // Sinkronkan kebijakan musik terpusat berdasarkan preferensi, rute, dan aktivitas
  useEffect(() => {
    audioManager.syncPolicyState({
      musicEnabled: state.musicEnabled,
      screen,
      activeMission,
    });
  }, [screen, activeMission, state.musicEnabled]);

  useEffect(() => {
    return () => audioManager.stopAll();
  }, []);

  const openMission = (id: MissionId) => {
    setActiveMission(id);
    setScreen('mission');
  };

  if (screen === 'title') {
    return (
      <>
        <TitleScreen
          studentName={state.profile.name}
          hasProgress={hasProgress}
          musicEnabled={state.musicEnabled}
          onToggleMusic={() => setMusicEnabled(!state.musicEnabled)}
          onStartFresh={() => {
            if (hasProgress) {
              setConfirmNewAdventure(true);
            } else {
              setScreen('onboarding_identity');
            }
          }}
          onContinue={() => setScreen('hub')}
          onOpenInfo={() => {
            setReturnScreen('title');
            setScreen('info');
          }}
          onOpenSettings={() => {
            setReturnScreen('title');
            setScreen('settings');
          }}
        />

        {confirmNewAdventure && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-new-adv-title"
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="ethno-card rounded-2xl max-w-md w-full p-5 sm:p-6 space-y-4">
              <h2
                id="confirm-new-adv-title"
                className="text-lg font-extrabold text-[#123823]"
              >
                Mulai Petualangan Baru?
              </h2>
              <p className="text-sm text-[#2D4F3B] leading-relaxed">
                Progres sebelumnya
                {state.profile.name.trim()
                  ? ` milik ${state.profile.name.trim()}`
                  : ''}{' '}
                akan diganti dengan petualangan baru dari awal. Lanjutkan?
              </p>
              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmNewAdventure(false)}
                  className="px-4 py-2 rounded-xl bg-[#194B2F] hover:bg-[#236540] text-[#FCF7EB] text-xs font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetAllProgress();
                    setConfirmNewAdventure(false);
                    setScreen('onboarding_identity');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#D99B26] hover:bg-[#F3C45B] text-[#1D1206] text-xs font-extrabold cursor-pointer"
                >
                  Ya, Mulai Baru
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  const currentMissionMeta = MISSIONS.find((m) => m.id === activeMission);
  const bgUrl = resolveSceneBackground(screen, activeMission);

  const isPausedByActivity =
    state.musicEnabled && audioSnapshot.backsound.status === 'paused_by_activity';

  const renderSoundToggle = () => (
    <button
      type="button"
      onClick={() => setMusicEnabled(!state.musicEnabled)}
      title={
        isPausedByActivity && audioSnapshot.backsound.pauseReason
          ? `Musik Dijeda (${audioSnapshot.backsound.pauseReason}). Klik untuk mematikan musik.`
          : state.musicEnabled
            ? 'Matikan musik latar'
            : 'Nyalakan musik latar'
      }
      aria-label={
        isPausedByActivity
          ? 'Musik dijeda otomatis saat aktivitas ini'
          : state.musicEnabled
            ? 'Matikan musik latar'
            : 'Nyalakan musik latar'
      }
      className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
        isPausedByActivity
          ? 'bg-[#0C2618] border-[#D99B26]/65 text-[#F3C45B] hover:bg-[#143925]'
          : state.musicEnabled
            ? 'bg-[#D99B26] border-[#F3C45B] text-[#1D1206]'
            : 'bg-[#194B2F] border-[#D99B26]/55 text-[#FCF7EB] hover:bg-[#21603D]'
      }`}
    >
      {!state.musicEnabled ? (
        <VolumeX className="w-3.5 h-3.5 shrink-0" />
      ) : isPausedByActivity ? (
        <Pause className="w-3.5 h-3.5 shrink-0" />
      ) : (
        <Music className="w-3.5 h-3.5 shrink-0" />
      )}
      {!state.musicEnabled ? (
        <span>Musik OFF</span>
      ) : isPausedByActivity ? (
        <>
          <span className="hidden sm:inline">Musik Dijeda</span>
          <span className="sm:hidden">Dijeda</span>
        </>
      ) : (
        <span>Musik ON</span>
      )}
    </button>
  );

  return (
    <div className="relative min-h-screen flex flex-col text-[#163321]">
      {/* Latar Belakang Sesuai Halaman/Misi dengan Black Overlay Murni & Vignette */}
      <div className="no-print fixed inset-0 z-0 pointer-events-none">
        <img
          src={bgUrl}
          alt=""
          className="w-full h-full object-cover object-center transition-opacity duration-300"
        />
        <div
          className="absolute inset-0 bg-black/72 pointer-events-none"
          aria-hidden="true"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.62)_100%)]"
        />
      </div>

      {/* Header Tunggal: Logo & Nama ETHNO STEM LAB kiri atas membawa kembali ke halaman pembuka */}
      {screen === 'mission' && currentMissionMeta ? (
        <header className="no-print sticky top-0 z-30 bg-[#103420]/95 border-b-2 border-[#D99B26]/70 shadow-md">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 h-14 flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setScreen('hub')}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#194B2F] hover:bg-[#236540] border border-[#D99B26]/55 text-[11px] sm:text-xs font-extrabold text-[#F3C45B] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span className="sm:hidden">Peta</span>
                <span className="hidden sm:inline">Kembali ke Peta Misi</span>
              </button>
            </div>

            <p className="text-xs sm:text-sm md:text-base font-extrabold text-[#FCF7EB] text-center truncate">
              Misi {currentMissionMeta.order}/7{' '}
              <span className="hidden sm:inline text-[#F3C45B]">
                • {currentMissionMeta.mapTitle}
              </span>
            </p>

            {renderSoundToggle()}
          </div>
        </header>
      ) : (
        <header className="no-print sticky top-0 z-30 bg-[#103420]/95 border-b-2 border-[#D99B26]/70 shadow-md">
          <div className="max-w-6xl mx-auto px-3 sm:px-4 md:px-6 h-14 flex items-center justify-between gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setScreen('title')}
              className="flex items-center gap-1.5 sm:gap-2 text-left whitespace-nowrap shrink-0 cursor-pointer group"
              title="Kembali ke Halaman Pembuka"
            >
              <EthnoStemLogo className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 group-hover:scale-105 transition-transform" />
              <span className="text-xs sm:text-sm md:text-base font-extrabold tracking-tight text-[#FCF7EB] group-hover:text-[#F3C45B] transition-colors">
                {LAB_IDENTITY.appName}
              </span>
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {renderSoundToggle()}
            </div>
          </div>
        </header>
      )}

      {/* Konten Utama (Satu Fokus per Halaman) */}
      <main
        className={`relative z-10 flex-1 w-full mx-auto px-4 md:px-6 py-4 md:py-5 ${
          screen === 'mission' ? 'max-w-7xl' : 'max-w-6xl'
        }`}
      >
        {screen === 'info' && (
          <InfoView onBack={() => setScreen(returnScreen)} />
        )}

        {screen === 'settings' && (
          <SettingsView
            state={state}
            onToggleMusic={setMusicEnabled}
            onOpenProfile={() => setScreen('profile')}
            onBack={() => setScreen(returnScreen)}
          />
        )}

        {screen === 'onboarding_identity' && (
          <OnboardingIdentityView
            profile={state.profile}
            onUpdateProfile={updateProfile}
            onBack={() => setScreen('title')}
            onNext={() => setScreen('onboarding_tp')}
          />
        )}

        {screen === 'onboarding_tp' && (
          <OnboardingTpView
            studentName={state.profile.name}
            onBack={() => setScreen('onboarding_identity')}
            onNextPreTest={() => {
              setPreTestFromOnboarding(true);
              setScreen('pre_test');
            }}
          />
        )}

        {screen === 'hub' && (
          <MissionHub
            state={state}
            onSelectMission={openMission}
            onNavigate={(s) => {
              if (s === 'pre_test') setPreTestFromOnboarding(false);
              if (s === 'settings' || s === 'info') setReturnScreen('hub');
              setScreen(s);
            }}
          />
        )}

        {screen === 'cp_tp' && <CpTpView onBack={() => setScreen('hub')} />}

        {screen === 'pre_test' && (
          <AssessmentsView
            mode="pre"
            isOnboarding={preTestFromOnboarding}
            questions={PRE_TEST_QUESTIONS}
            existingResult={state.preTest}
            preTestComparison={null}
            onSubmitResult={(res) => setPreTest(res)}
            onBack={() =>
              setScreen(preTestFromOnboarding ? 'onboarding_tp' : 'hub')
            }
            onNextDestination={() => {
              setPreTestFromOnboarding(false);
              setScreen('hub');
            }}
          />
        )}

        {screen === 'post_test' && (
          <AssessmentsView
            mode="post"
            questions={POST_TEST_QUESTIONS}
            existingResult={state.postTest}
            preTestComparison={state.preTest}
            onSubmitResult={(res) => setPostTest(res)}
            onBack={() => setScreen('hub')}
            onNextDestination={() => setScreen('certificate')}
          />
        )}

        {screen === 'journal' && (
          <JournalView
            entries={state.journalEntries}
            onAddEntry={addJournalEntry}
            onDeleteEntry={deleteJournalEntry}
            onBack={() => setScreen('hub')}
          />
        )}

        {screen === 'profile' && (
          <ProfileExportView
            state={state}
            onUpdateProfile={updateProfile}
            onBack={() => setScreen('hub')}
          />
        )}

        {(screen === 'badges' || screen === 'certificate') && (
          <BadgesCertificateView
            mode={screen === 'certificate' ? 'certificate' : 'badges'}
            state={state}
            onUpdateProfile={updateProfile}
            onGoProfile={() => setScreen('profile')}
            onBack={() => setScreen('hub')}
          />
        )}

        {screen === 'mission' && currentMissionMeta && (
          <>
            {activeMission === 'discover' && (
              <DiscoverMission
                completed={state.completedMissions.includes('discover')}
                reflectionSaved={state.discoverReflectionSaved}
                onSaveReflection={(title, content) => {
                  addJournalEntry({
                    id: `disc-${Date.now()}`,
                    missionId: 'discover',
                    title,
                    content,
                    createdAt: new Date().toLocaleString('id-ID'),
                  });
                  setDiscoverReflectionSaved(true);
                }}
                onComplete={() => markMissionCompleted('discover')}
                onBackToMap={() => setScreen('hub')}
                onGoNext={() => openMission('explore')}
              />
            )}

            {activeMission === 'explore' && (
              <ExploreMission
                visitedIds={state.visitedExploreInstruments}
                completed={state.completedMissions.includes('explore')}
                onVisitInstrument={markExploreInstrumentVisited}
                onComplete={() => markMissionCompleted('explore')}
                onBackToMap={() => setScreen('hub')}
                onGoNext={() => openMission('investigate')}
              />
            )}

            {activeMission === 'investigate' && (
              <InvestigateMission
                slats={state.slats}
                trials={state.investigationTrials}
                completed={state.completedMissions.includes('investigate')}
                onUpdateSlat={updateSlatSpec}
                onResetSlats={resetSlatsToDefault}
                onAddTrial={addInvestigationTrial}
                onClearTrials={clearInvestigationTrials}
                onComplete={() => markMissionCompleted('investigate')}
                onBackToMap={() => setScreen('hub')}
                onGoNext={() => openMission('design')}
              />
            )}

            {activeMission === 'design' && (
              <DesignMission
                plan={state.designPlan}
                completed={state.completedMissions.includes('design')}
                onUpdatePlan={updateDesignPlan}
                onComplete={() => markMissionCompleted('design')}
                onBackToMap={() => setScreen('hub')}
                onGoNext={() => openMission('create')}
              />
            )}

            {activeMission === 'create' && (
              <CreateMission
                slats={state.slats}
                workshopSlots={state.workshopSlots}
                safetyChecked={state.workshopSafetyChecked}
                completed={state.completedMissions.includes('create')}
                onAssignSlot={assignWorkshopSlot}
                onAutoAssemble={autoAssembleWorkshop}
                onClearSlots={clearWorkshopSlots}
                onSafetyChange={setWorkshopSafetyChecked}
                onComplete={() => markMissionCompleted('create')}
                onBackToMap={() => setScreen('hub')}
                onGoNext={() => openMission('analyze')}
              />
            )}

            {activeMission === 'analyze' && (
              <AnalyzeMission
                slats={state.slats}
                trials={state.micTrials}
                completed={state.completedMissions.includes('analyze')}
                onAddTrial={addMicTrial}
                onRemoveTrial={removeMicTrial}
                onSaveJournalNote={(title, content) =>
                  addJournalEntry({
                    id: `ana-${Date.now()}`,
                    missionId: 'analyze',
                    title,
                    content,
                    createdAt: new Date().toLocaleString('id-ID'),
                  })
                }
                onComplete={() => markMissionCompleted('analyze')}
                onBackToMap={() => setScreen('hub')}
                onGoNext={() => openMission('preserve')}
              />
            )}

            {activeMission === 'preserve' && (
              <PreserveMission
                plan={state.preservationPlan}
                completed={state.completedMissions.includes('preserve')}
                onUpdatePlan={updatePreservationPlan}
                onSaveJournal={(title, content) =>
                  addJournalEntry({
                    id: `prs-${Date.now()}`,
                    missionId: 'preserve',
                    title,
                    content,
                    createdAt: new Date().toLocaleString('id-ID'),
                  })
                }
                onComplete={() => markMissionCompleted('preserve')}
                onBackToMap={() => setScreen('hub')}
                onGoPostTest={() => setScreen('post_test')}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
