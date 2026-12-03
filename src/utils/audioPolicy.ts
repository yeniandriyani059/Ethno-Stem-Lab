import type { MissionId, ScreenId } from '../types/lab';

export const BACKSOUND_URL = '/assets/audio/backsound_calung.mp3';
export const DEFAULT_BACKSOUND_VOLUME = 0.22; // 22% (rentang aman 20–25%)
export const BACKSOUND_FADE_MS = 380;
export const MIC_SETTLING_DELAY_MS = 200;

export type BacksoundStatus =
  | 'playing'
  | 'paused_by_activity'
  | 'waiting_interaction'
  | 'off';

export interface AudioPolicyInputs {
  musicEnabled: boolean;
  userInteracted: boolean;
  screen: ScreenId;
  activeMission: MissionId;
  culturalPlaying: boolean;
  micActive: boolean;
}

export interface BacksoundDecision {
  shouldPlay: boolean;
  status: BacksoundStatus;
  pauseReason: string | null;
}

/**
 * Menentukan apakah halaman / modul saat ini mengizinkan pemutaran musik latar.
 * Musik latar dijeda otomatis pada:
 * - Asesmen awal (pre_test) & Asesmen akhir (post_test)
 * - Laboratorium Bunyi (investigate)
 * - Bengkel Calung Virtual (create)
 * - Bamboo Sound Analyzer (analyze)
 */
export function isRouteMusicAllowed(
  screen: ScreenId,
  activeMission: MissionId,
): boolean {
  if (screen === 'pre_test' || screen === 'post_test') {
    return false;
  }
  if (
    screen === 'mission' &&
    (activeMission === 'investigate' ||
      activeMission === 'create' ||
      activeMission === 'analyze')
  ) {
    return false;
  }
  return true;
}

/**
 * Mengevaluasi kebijakan musik latar secara terpusat berdasarkan:
 * preferensi pengguna, interaksi awal, rute aktif, audio materi, dan mikrofon.
 */
export function evaluateBacksoundPolicy(
  inputs: AudioPolicyInputs,
): BacksoundDecision {
  if (!inputs.musicEnabled) {
    return {
      shouldPlay: false,
      status: 'off',
      pauseReason: null,
    };
  }

  if (inputs.micActive) {
    return {
      shouldPlay: false,
      status: 'paused_by_activity',
      pauseReason: 'Mikrofon sedang aktif',
    };
  }

  if (inputs.culturalPlaying) {
    return {
      shouldPlay: false,
      status: 'paused_by_activity',
      pauseReason: 'Audio materi sedang diputar',
    };
  }

  if (!isRouteMusicAllowed(inputs.screen, inputs.activeMission)) {
    return {
      shouldPlay: false,
      status: 'paused_by_activity',
      pauseReason: 'Fokus aktivitas belajar',
    };
  }

  if (!inputs.userInteracted) {
    return {
      shouldPlay: false,
      status: 'waiting_interaction',
      pauseReason: null,
    };
  }

  return {
    shouldPlay: true,
    status: 'playing',
    pauseReason: null,
  };
}

export function clampUnitVolume(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const totalSec = Math.floor(seconds);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
