export type MissionId =
  | 'discover'
  | 'explore'
  | 'investigate'
  | 'design'
  | 'create'
  | 'analyze'
  | 'preserve';

export type ScreenId =
  | 'title'
  | 'info'
  | 'settings'
  | 'onboarding_identity'
  | 'onboarding_tp'
  | 'hub'
  | 'cp_tp'
  | 'pre_test'
  | 'mission'
  | 'post_test'
  | 'journal'
  | 'profile'
  | 'badges'
  | 'certificate';

export interface BambooSlatSpec {
  id: string;
  label: string;
  slotIndex: number; // Ideal target slot 0 (longest/lowest) to 4 (shortest/highest)
  lengthCm: number;
  diameterCm: number;
  wallThicknessMm: number;
  woodTone: string;
  traditionalRoleNote: string;
}

export type PitchChangeOption = 'lebih_tinggi' | 'lebih_rendah' | 'tetap_sama';

export interface InvestigationTrial {
  id: string;
  timestamp: string;
  trialNumber?: number;
  slatId: string;
  slatNumber?: number;
  slatLabel: string;
  initialLengthCm?: number;
  lengthCm: number;
  diameterCm: number;
  wallThicknessMm: number;
  initialHz?: number;
  illustrativeHz: number;
  prediction?: PitchChangeOption;
  observation?: PitchChangeOption;
  note: string;
}

export interface MicAnalysisTrial {
  id: string;
  timestamp: string;
  source: 'mikrofon' | 'manual';
  peakSpectrumHz: number;
  estimatedFundamentalHz: number;
  signalDb: number;
  isWeakSignal: boolean;
  note: string;
  sampleId?: string;
  sampleLabel?: string;
  lengthCm?: number | null;
  diameterCm?: number | null;
  wallThicknessMm?: number | null;
  dominantHz?: number;
  fundamentalReliable?: boolean;
  testCondition?: string;
  trialNumber?: number;
}

export interface JournalEntry {
  id: string;
  missionId: MissionId | 'umum';
  title: string;
  content: string;
  createdAt: string;
}

export interface StudentProfile {
  name: string;
  groupName?: string;
  className: string;
  school: string;
  teacher: string;
  principal: string;
  avatar: 'banyu' | 'laras';
}

export interface AssessmentQuestion {
  id: string;
  topic: 'kearifan_lokal' | 'kebhinnekaan' | 'pelestarian' | 'pendukung_stem';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AssessmentResult {
  answers: Record<string, number>;
  score: number;
  total: number;
  percentage: number;
  completedAt: string;
  feedbackSummary: string;
}

export interface DesignPlan {
  prototypeName: string;
  bambooType: string;
  targetLengthsCm: [number, number, number, number, number];
  frameMaterial: string;
  safetyAdultChecked: boolean;
  educationalDisclaimerChecked: boolean;
  hypothesis: string;
}

export interface PreservationPlan {
  pledgeTitle: string;
  targetAudience: string;
  actionSteps: string;
  culturalMessage: string;
  committedAt?: string;
}

export interface LabState {
  profile: StudentProfile;
  completedMissions: MissionId[];
  slats: BambooSlatSpec[];
  workshopSlots: (string | null)[]; // 5 slots in Bengkel 3D
  workshopSafetyChecked: boolean;
  investigationTrials: InvestigationTrial[];
  micTrials: MicAnalysisTrial[];
  journalEntries: JournalEntry[];
  preTest: AssessmentResult | null;
  postTest: AssessmentResult | null;
  designPlan: DesignPlan;
  preservationPlan: PreservationPlan;
  visitedExploreInstruments: string[];
  discoverReflectionSaved: boolean;
  musicEnabled: boolean;
}

export interface MissionMeta {
  id: MissionId;
  order: number;
  title: string;
  mapTitle: string;
  indonesianTitle: string;
  guide: 'banyu' | 'laras';
  backdropTheme:
    | 'forest'
    | 'pavilion'
    | 'acoustic'
    | 'blueprint'
    | 'workshop'
    | 'stage';
  shortSummary: string;
  objective: string;
  navIconUrl: string;
  prestasiBadgeUrl: string;
  medallionUrl: string;
}

export interface BadgeMeta {
  id: string;
  title: string;
  description: string;
  criteriaLabel: string;
  accentColor: string;
  imageUrl: string;
}
