import { useCallback, useEffect, useState } from 'react';
import { INITIAL_LAB_STATE } from '../data/curriculum';
import type {
  AssessmentResult,
  DesignPlan,
  InvestigationTrial,
  JournalEntry,
  LabState,
  MicAnalysisTrial,
  MissionId,
  PreservationPlan,
  StudentProfile,
} from '../types/lab';
import {
  buildInvestigationJournalEntry,
  getValidVisitedExploreIds,
} from '../utils/labLogic';

const STORAGE_KEY = 'ethno_stem_lab_calung_v1';

function loadInitialState(): LabState {
  if (typeof window === 'undefined') return INITIAL_LAB_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_LAB_STATE;
    const parsed = JSON.parse(raw) as Partial<LabState>;
    return {
      ...INITIAL_LAB_STATE,
      ...parsed,
      profile: {
        ...INITIAL_LAB_STATE.profile,
        ...(parsed.profile ?? {}),
      },
      designPlan: {
        ...INITIAL_LAB_STATE.designPlan,
        ...(parsed.designPlan ?? {}),
      },
      preservationPlan: {
        ...INITIAL_LAB_STATE.preservationPlan,
        ...(parsed.preservationPlan ?? {}),
      },
      slats:
        Array.isArray(parsed.slats) && parsed.slats.length === 5
          ? parsed.slats
          : INITIAL_LAB_STATE.slats,
      workshopSlots:
        Array.isArray(parsed.workshopSlots) && parsed.workshopSlots.length === 5
          ? parsed.workshopSlots
          : INITIAL_LAB_STATE.workshopSlots,
      completedMissions: Array.isArray(parsed.completedMissions)
        ? parsed.completedMissions
        : [],
      investigationTrials: Array.isArray(parsed.investigationTrials)
        ? parsed.investigationTrials
        : [],
      micTrials: Array.isArray(parsed.micTrials) ? parsed.micTrials : [],
      journalEntries: Array.isArray(parsed.journalEntries)
        ? parsed.journalEntries
        : [],
      visitedExploreInstruments: Array.isArray(parsed.visitedExploreInstruments)
        ? (() => {
            const valid = getValidVisitedExploreIds(parsed.visitedExploreInstruments);
            return valid.length > 0 ? valid : INITIAL_LAB_STATE.visitedExploreInstruments;
          })()
        : INITIAL_LAB_STATE.visitedExploreInstruments,
    };
  } catch {
    return INITIAL_LAB_STATE;
  }
}

export function useLabState() {
  const [state, setState] = useState<LabState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [state]);

  const updateProfile = useCallback((patch: Partial<StudentProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const markMissionCompleted = useCallback((missionId: MissionId) => {
    setState((prev) => {
      if (prev.completedMissions.includes(missionId)) return prev;
      return {
        ...prev,
        completedMissions: [...prev.completedMissions, missionId],
      };
    });
  }, []);

  const updateSlatSpec = useCallback(
    (
      slatId: string,
      patch: Partial<{
        lengthCm: number;
        diameterCm: number;
        wallThicknessMm: number;
      }>,
    ) => {
      setState((prev) => ({
        ...prev,
        slats: prev.slats.map((s) => (s.id === slatId ? { ...s, ...patch } : s)),
      }));
    },
    [],
  );

  const resetSlatsToDefault = useCallback(() => {
    setState((prev) => ({
      ...prev,
      slats: INITIAL_LAB_STATE.slats,
    }));
  }, []);

  const assignWorkshopSlot = useCallback((slotIndex: number, slatId: string | null) => {
    setState((prev) => {
      const next = [...prev.workshopSlots];
      if (slatId) {
        // Lepas dari slot sebelumnya jika bilah sudah terpasang
        const existingIdx = next.indexOf(slatId);
        if (existingIdx !== -1) {
          next[existingIdx] = null;
        }
      }
      next[slotIndex] = slatId;
      return {
        ...prev,
        workshopSlots: next,
      };
    });
  }, []);

  const autoAssembleWorkshop = useCallback(() => {
    setState((prev) => ({
      ...prev,
      workshopSlots: ['bilah-1', 'bilah-2', 'bilah-3', 'bilah-4', 'bilah-5'],
    }));
  }, []);

  const clearWorkshopSlots = useCallback(() => {
    setState((prev) => ({
      ...prev,
      workshopSlots: [null, null, null, null, null],
    }));
  }, []);

  const setWorkshopSafetyChecked = useCallback((checked: boolean) => {
    setState((prev) => ({ ...prev, workshopSafetyChecked: checked }));
  }, []);

  const addInvestigationTrial = useCallback((trial: InvestigationTrial) => {
    setState((prev) => {
      const nextNum = trial.trialNumber ?? prev.investigationTrials.length + 1;
      const enriched: InvestigationTrial = {
        ...trial,
        trialNumber: nextNum,
      };
      const autoJournal = buildInvestigationJournalEntry(enriched);
      return {
        ...prev,
        investigationTrials: [...prev.investigationTrials, enriched],
        journalEntries: [autoJournal, ...prev.journalEntries],
      };
    });
  }, []);

  const clearInvestigationTrials = useCallback(() => {
    setState((prev) => ({
      ...prev,
      investigationTrials: [],
      journalEntries: prev.journalEntries.filter((e) => !e.id.startsWith('inv-jrn-')),
    }));
  }, []);

  const addMicTrial = useCallback((trial: MicAnalysisTrial) => {
    setState((prev) => ({
      ...prev,
      micTrials: [trial, ...prev.micTrials],
    }));
  }, []);

  const removeMicTrial = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      micTrials: prev.micTrials.filter((t) => t.id !== id),
    }));
  }, []);

  const addJournalEntry = useCallback((entry: JournalEntry) => {
    setState((prev) => ({
      ...prev,
      journalEntries: [entry, ...prev.journalEntries],
    }));
  }, []);

  const deleteJournalEntry = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.filter((e) => e.id !== id),
    }));
  }, []);

  const setPreTest = useCallback((result: AssessmentResult) => {
    setState((prev) => ({ ...prev, preTest: result }));
  }, []);

  const setPostTest = useCallback((result: AssessmentResult) => {
    setState((prev) => ({ ...prev, postTest: result }));
  }, []);

  const updateDesignPlan = useCallback((patch: Partial<DesignPlan>) => {
    setState((prev) => ({
      ...prev,
      designPlan: { ...prev.designPlan, ...patch },
    }));
  }, []);

  const updatePreservationPlan = useCallback((patch: Partial<PreservationPlan>) => {
    setState((prev) => ({
      ...prev,
      preservationPlan: { ...prev.preservationPlan, ...patch },
    }));
  }, []);

  const markExploreInstrumentVisited = useCallback((instrumentId: string) => {
    setState((prev) => {
      const validPrev = getValidVisitedExploreIds(prev.visitedExploreInstruments);
      if (validPrev.includes(instrumentId)) return prev;
      const next = getValidVisitedExploreIds([...validPrev, instrumentId]);
      return {
        ...prev,
        visitedExploreInstruments: next,
      };
    });
  }, []);

  const setDiscoverReflectionSaved = useCallback((saved: boolean) => {
    setState((prev) => ({ ...prev, discoverReflectionSaved: saved }));
  }, []);

  const setMusicEnabled = useCallback((enabled: boolean) => {
    setState((prev) => ({ ...prev, musicEnabled: enabled }));
  }, []);

  const resetAllProgress = useCallback(() => {
    setState(INITIAL_LAB_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return {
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
  };
}
