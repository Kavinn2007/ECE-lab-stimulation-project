import { create } from 'zustand';
import type { Experiment } from '../registry/experiments';
import { EXPERIMENTS } from '../registry/experiments';

interface LearningState {
  isLearningMode: boolean;
  toggleLearningMode: () => void;
  
  currentExperimentId: string | null;
  currentStepIndex: number;
  
  startExperiment: (id: string) => void;
  exitExperiment: () => void;
  nextStep: () => void;
  prevStep: () => void;
  
  getExperiment: () => Experiment | null;
}

export const useLearningStore = create<LearningState>((set, get) => ({
  isLearningMode: false,
  toggleLearningMode: () => set((state) => ({ isLearningMode: !state.isLearningMode })),
  
  currentExperimentId: null,
  currentStepIndex: 0,
  
  startExperiment: (id) => set({ 
    isLearningMode: true, 
    currentExperimentId: id, 
    currentStepIndex: 0 
  }),
  
  exitExperiment: () => set({ 
    currentExperimentId: null, 
    currentStepIndex: 0 
  }),
  
  nextStep: () => set((state) => {
    const exp = get().getExperiment();
    if (!exp) return {};
    if (state.currentStepIndex < exp.steps.length - 1) {
      return { currentStepIndex: state.currentStepIndex + 1 };
    }
    return {};
  }),
  
  prevStep: () => set((state) => ({
    currentStepIndex: Math.max(0, state.currentStepIndex - 1)
  })),

  getExperiment: () => {
    const id = get().currentExperimentId;
    return id ? EXPERIMENTS[id] : null;
  }
}));
