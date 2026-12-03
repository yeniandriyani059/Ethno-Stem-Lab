import type { MissionId, ScreenId } from '../types/lab';
import {
  BACKSOUND_FADE_MS,
  BACKSOUND_URL,
  clampUnitVolume,
  DEFAULT_BACKSOUND_VOLUME,
  evaluateBacksoundPolicy,
  MIC_SETTLING_DELAY_MS,
  type BacksoundDecision,
} from './audioPolicy';

export interface CulturalPlaybackSnapshot {
  slotId: string | null;
  mode: 'authentic';
  status: 'idle' | 'playing' | 'paused';
  currentTime: number;
  duration: number;
  volume: number;
  fileName: string | null;
  error: string | null;
}

export interface AudioSnapshot {
  musicEnabled: boolean;
  userInteracted: boolean;
  screen: ScreenId;
  activeMission: MissionId;
  micActive: boolean;
  backsound: BacksoundDecision;
  cultural: CulturalPlaybackSnapshot;
}

interface ActiveOscHandle {
  stop: () => void;
}

class SmartAudioManager {
  private ctx: AudioContext | null = null;
  private backsoundEl: HTMLAudioElement | null = null;
  private backsoundFadeRaf: number | null = null;

  private culturalEl: HTMLAudioElement | null = null;
  private culturalUrlLoaded: string | null = null;
  private trackDurations = new Map<string, number>();

  private activeOscillators = new Set<ActiveOscHandle>();
  private listeners = new Set<() => void>();

  private state: {
    musicEnabled: boolean;
    userInteracted: boolean;
    screen: ScreenId;
    activeMission: MissionId;
    micActive: boolean;
    cultural: CulturalPlaybackSnapshot;
  } = {
    musicEnabled: true,
    userInteracted: false,
    screen: 'title',
    activeMission: 'discover',
    micActive: false,
    cultural: {
      slotId: null,
      mode: 'authentic',
      status: 'idle',
      currentTime: 0,
      duration: 0,
      volume: 0.85,
      fileName: null,
      error: null,
    },
  };

  private cachedSnapshot: AudioSnapshot | null = null;

  public subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private emit(): void {
    this.cachedSnapshot = null;
    this.listeners.forEach((fn) => fn());
  }

  public getSnapshot = (): AudioSnapshot => {
    if (!this.cachedSnapshot) {
      const culturalPlaying = this.state.cultural.status === 'playing';
      this.cachedSnapshot = {
        musicEnabled: this.state.musicEnabled,
        userInteracted: this.state.userInteracted,
        screen: this.state.screen,
        activeMission: this.state.activeMission,
        micActive: this.state.micActive,
        backsound: evaluateBacksoundPolicy({
          musicEnabled: this.state.musicEnabled,
          userInteracted: this.state.userInteracted,
          screen: this.state.screen,
          activeMission: this.state.activeMission,
          culturalPlaying,
          micActive: this.state.micActive,
        }),
        cultural: { ...this.state.cultural },
      };
    }
    return this.cachedSnapshot;
  };

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private ensureBacksoundElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      return null;
    }
    if (!this.backsoundEl) {
      const el = new Audio(BACKSOUND_URL);
      el.loop = true;
      el.preload = 'auto';
      el.volume = 0;
      this.backsoundEl = el;
    }
    return this.backsoundEl;
  }

  private ensureCulturalElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      return null;
    }
    if (!this.culturalEl) {
      const el = new Audio();
      el.loop = false;
      el.preload = 'metadata';
      el.addEventListener('loadedmetadata', () => {
        if (Number.isFinite(el.duration) && el.duration > 0) {
          if (this.culturalUrlLoaded) {
            this.trackDurations.set(this.culturalUrlLoaded, el.duration);
          }
          this.state.cultural.duration = el.duration;
          this.emit();
        }
      });
      el.addEventListener('timeupdate', () => {
        this.state.cultural.currentTime = el.currentTime || 0;
        if (Number.isFinite(el.duration) && el.duration > 0) {
          this.state.cultural.duration = el.duration;
        }
        this.emit();
      });
      el.addEventListener('ended', () => {
        try {
          el.currentTime = 0;
        } catch {
          // Ignore
        }
        this.state.cultural.status = 'idle';
        this.state.cultural.currentTime = 0;
        this.applyBacksoundPolicy();
        this.emit();
      });
      el.addEventListener('error', () => {
        this.state.cultural.status = 'idle';
        this.state.cultural.error = 'Berkas audio alat musik gagal dimuat.';
        this.applyBacksoundPolicy();
        this.emit();
      });
      this.culturalEl = el;
    }
    return this.culturalEl;
  }

  private cancelBacksoundFade(): void {
    if (this.backsoundFadeRaf !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.backsoundFadeRaf);
      this.backsoundFadeRaf = null;
    }
  }

  private fadeBacksoundTo(
    targetVolume: number,
    durationMs: number,
    onDone?: () => void,
  ): void {
    const el = this.backsoundEl;
    if (!el || typeof window === 'undefined') {
      onDone?.();
      return;
    }
    this.cancelBacksoundFade();
    const startVolume = el.volume;
    const clampedTarget = clampUnitVolume(targetVolume);
    if (durationMs <= 0 || Math.abs(startVolume - clampedTarget) < 0.005) {
      el.volume = clampedTarget;
      onDone?.();
      return;
    }

    const startTime = performance.now();
    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      el.volume = clampUnitVolume(
        startVolume + (clampedTarget - startVolume) * progress,
      );
      if (progress < 1) {
        this.backsoundFadeRaf = window.requestAnimationFrame(step);
      } else {
        this.backsoundFadeRaf = null;
        onDone?.();
      }
    };
    this.backsoundFadeRaf = window.requestAnimationFrame(step);
  }

  private applyBacksoundPolicy(immediateStop = false): void {
    const decision = evaluateBacksoundPolicy({
      musicEnabled: this.state.musicEnabled,
      userInteracted: this.state.userInteracted,
      screen: this.state.screen,
      activeMission: this.state.activeMission,
      culturalPlaying: this.state.cultural.status === 'playing',
      micActive: this.state.micActive,
    });

    const el = this.ensureBacksoundElement();
    if (!el) return;

    if (decision.shouldPlay) {
      this.cancelBacksoundFade();
      if (el.paused) {
        if (el.volume > 0.01) {
          el.volume = 0;
        }
        const playPromise = el.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => undefined);
        }
      }
      this.fadeBacksoundTo(DEFAULT_BACKSOUND_VOLUME, BACKSOUND_FADE_MS);
    } else {
      if (el.paused) {
        this.cancelBacksoundFade();
        el.volume = 0;
        return;
      }
      if (immediateStop) {
        this.cancelBacksoundFade();
        el.volume = 0;
        el.pause(); // Mempertahankan el.currentTime
      } else {
        this.fadeBacksoundTo(0, BACKSOUND_FADE_MS, () => {
          const latest = evaluateBacksoundPolicy({
            musicEnabled: this.state.musicEnabled,
            userInteracted: this.state.userInteracted,
            screen: this.state.screen,
            activeMission: this.state.activeMission,
            culturalPlaying: this.state.cultural.status === 'playing',
            micActive: this.state.micActive,
          });
          if (!latest.shouldPlay && !el.paused) {
            el.pause(); // Mempertahankan posisi playback (currentTime)
          }
        });
      }
    }
  }

  public markUserInteraction(): void {
    if (this.state.userInteracted) return;
    this.state.userInteracted = true;
    this.applyBacksoundPolicy();
    this.emit();
  }

  public syncPolicyState(params: {
    musicEnabled: boolean;
    screen: ScreenId;
    activeMission: MissionId;
  }): void {
    const changed =
      this.state.musicEnabled !== params.musicEnabled ||
      this.state.screen !== params.screen ||
      this.state.activeMission !== params.activeMission;

    this.state.musicEnabled = params.musicEnabled;
    this.state.screen = params.screen;
    this.state.activeMission = params.activeMission;

    if (changed) {
      this.applyBacksoundPolicy();
      this.emit();
    }
  }

  // ==================== SIMULASI BAMBU (Misi 3 & 5) ====================

  public playSimulationStrike(
    hz: number,
    resonanceMs = 680,
    volume = 0.36,
  ): void {
    if (this.state.micActive) return;

    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const safeHz = Math.max(80, Math.min(2000, hz));
    const decaySec = Math.max(0.25, resonanceMs / 1000);
    const safeVol = clampUnitVolume(volume);
    if (safeVol <= 0.001) return;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.exponentialRampToValueAtTime(safeVol, now + 0.008);
    masterGain.gain.exponentialRampToValueAtTime(0.0008, now + decaySec);
    masterGain.connect(ctx.destination);

    const fundOsc = ctx.createOscillator();
    fundOsc.type = 'triangle';
    fundOsc.frequency.setValueAtTime(safeHz, now);
    const fundGain = ctx.createGain();
    fundGain.gain.setValueAtTime(0.85, now);
    fundOsc.connect(fundGain);
    fundGain.connect(masterGain);

    const overOsc = ctx.createOscillator();
    overOsc.type = 'sine';
    overOsc.frequency.setValueAtTime(safeHz * 2.756, now);
    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.22, now);
    overGain.gain.exponentialRampToValueAtTime(0.001, now + decaySec * 0.35);
    overOsc.connect(overGain);
    overGain.connect(masterGain);

    const knockOsc = ctx.createOscillator();
    knockOsc.type = 'sine';
    knockOsc.frequency.setValueAtTime(safeHz * 1.45, now);
    knockOsc.frequency.exponentialRampToValueAtTime(safeHz * 0.85, now + 0.035);
    const knockGain = ctx.createGain();
    knockGain.gain.setValueAtTime(0.32, now);
    knockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    knockOsc.connect(knockGain);
    knockGain.connect(masterGain);

    let stopped = false;
    const handle: ActiveOscHandle = {
      stop: () => {
        if (stopped) return;
        stopped = true;
        try {
          const t = ctx.currentTime;
          masterGain.gain.cancelScheduledValues(t);
          masterGain.gain.setValueAtTime(0.0001, t);
          fundOsc.stop(t);
          overOsc.stop(t);
          knockOsc.stop(t);
          masterGain.disconnect();
        } catch {
          // Node sudah berhenti
        }
        this.activeOscillators.delete(handle);
      },
    };
    this.activeOscillators.add(handle);

    fundOsc.onended = () => {
      this.activeOscillators.delete(handle);
    };

    fundOsc.start(now);
    overOsc.start(now);
    knockOsc.start(now);

    fundOsc.stop(now + decaySec + 0.03);
    overOsc.stop(now + decaySec * 0.4 + 0.03);
    knockOsc.stop(now + 0.06);
  }

  public stopSimulationAudio(): void {
    this.activeOscillators.forEach((h) => h.stop());
    this.activeOscillators.clear();
  }

  public playSfx(hz = 523.25, durationMs = 180): void {
    if (this.state.micActive) return;
    this.playSimulationStrike(hz, durationMs, 0.14);
  }

  // ==================== AUDIO ALAT MUSIK NUSANTARA (MP3 LOKAL) ====================

  public selectCulturalTrack(slotId: string, audioUrl: string): void {
    const isDifferentSlot =
      this.state.cultural.slotId !== slotId || this.culturalUrlLoaded !== audioUrl;

    if (isDifferentSlot) {
      this.stopCulturalAudio();
    }

    const el = this.ensureCulturalElement();
    if (el && this.culturalUrlLoaded !== audioUrl) {
      el.pause();
      el.src = audioUrl;
      el.loop = false;
      el.preload = 'metadata';
      this.culturalUrlLoaded = audioUrl;
      try {
        el.currentTime = 0;
      } catch {
        // Ignore
      }
      el.load();
    }

    const cachedDuration =
      this.trackDurations.get(audioUrl) ??
      (el && Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 0);

    this.state.cultural = {
      ...this.state.cultural,
      slotId,
      mode: 'authentic',
      status: 'idle',
      currentTime: 0,
      duration: cachedDuration,
      fileName: audioUrl.split('/').pop() ?? null,
      error: null,
    };
    this.emit();
  }

  public playCulturalAudio(
    slotId: string,
    audioUrl: string,
    fromStart = false,
  ): void {
    if (this.state.micActive) return;

    this.markUserInteraction();

    const el = this.ensureCulturalElement();
    if (!el) return;

    const isSameSlot =
      this.state.cultural.slotId === slotId && this.culturalUrlLoaded === audioUrl;

    if (!isSameSlot) {
      if (!el.paused) {
        el.pause();
      }
      el.src = audioUrl;
      el.loop = false;
      this.culturalUrlLoaded = audioUrl;
      try {
        el.currentTime = 0;
      } catch {
        // Ignore
      }
    } else if (fromStart || this.state.cultural.status === 'idle') {
      try {
        el.currentTime = 0;
      } catch {
        // Ignore
      }
    }

    el.loop = false;
    el.volume = clampUnitVolume(this.state.cultural.volume);

    const knownDuration =
      (Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 0) ||
      this.trackDurations.get(audioUrl) ||
      this.state.cultural.duration ||
      0;

    this.state.cultural = {
      ...this.state.cultural,
      slotId,
      mode: 'authentic',
      status: 'playing',
      currentTime: fromStart ? 0 : el.currentTime || 0,
      duration: knownDuration,
      fileName: audioUrl.split('/').pop() ?? null,
      error: null,
    };

    this.applyBacksoundPolicy();
    this.emit();

    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        this.state.cultural.status = 'idle';
        this.state.cultural.error = 'Audio belum dapat diputar. Silakan tekan Putar lagi.';
        this.applyBacksoundPolicy();
        this.emit();
      });
    }
  }

  public pauseCulturalAudio(): void {
    if (this.state.cultural.status !== 'playing') return;

    if (this.culturalEl && !this.culturalEl.paused) {
      this.culturalEl.pause();
      this.state.cultural.currentTime = this.culturalEl.currentTime || 0;
    }

    this.state.cultural.status = 'paused';
    this.applyBacksoundPolicy();
    this.emit();
  }

  public stopCulturalAudio(): void {
    const hadActivity =
      this.state.cultural.status !== 'idle' || this.state.cultural.currentTime > 0;

    if (this.culturalEl) {
      if (!this.culturalEl.paused) {
        this.culturalEl.pause();
      }
      try {
        this.culturalEl.currentTime = 0;
      } catch {
        // Ignore if metadata not loaded
      }
    }

    this.state.cultural.status = 'idle';
    this.state.cultural.currentTime = 0;
    this.state.cultural.error = null;

    if (hadActivity) {
      this.applyBacksoundPolicy();
      this.emit();
    }
  }

  public repeatCulturalAudio(slotId: string, audioUrl: string): void {
    this.playCulturalAudio(slotId, audioUrl, true);
  }

  public seekCulturalAudio(seconds: number): void {
    const dur = this.state.cultural.duration || 0;
    const clamped = Math.max(0, Math.min(dur, seconds));

    if (this.culturalEl) {
      try {
        this.culturalEl.currentTime = clamped;
      } catch {
        // Ignore
      }
    }
    this.state.cultural.currentTime = clamped;
    this.emit();
  }

  public setCulturalVolume(volume: number): void {
    const clamped = clampUnitVolume(volume);
    this.state.cultural.volume = clamped;
    if (this.culturalEl) {
      this.culturalEl.volume = clamped;
    }
    this.emit();
  }

  // ==================== KOORDINASI MIKROFON ====================

  public async prepareMicrophoneCapture(): Promise<void> {
    this.state.micActive = true;
    this.stopCulturalAudio();
    this.stopSimulationAudio();
    this.applyBacksoundPolicy(true);
    this.emit();

    await new Promise<void>((resolve) => {
      if (typeof window === 'undefined') {
        resolve();
        return;
      }
      window.setTimeout(resolve, MIC_SETTLING_DELAY_MS);
    });
  }

  public releaseMicrophoneCapture(): void {
    if (!this.state.micActive) return;
    this.state.micActive = false;
    this.applyBacksoundPolicy();
    this.emit();
  }

  public stopAll(): void {
    this.stopCulturalAudio();
    this.stopSimulationAudio();
    this.applyBacksoundPolicy(true);
    this.emit();
  }

  public disposeAll(): void {
    this.stopAll();
    this.trackDurations.clear();
  }
}

export const audioManager = new SmartAudioManager();
