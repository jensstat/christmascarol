import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProgressState {
  /** Valgt svar per stave og spørsmål: quiz[stave][spørsmål] = svarindeks */
  quiz: Record<number, Record<number, number>>;
  answer: (stave: number, question: number, choice: number) => void;
  resetQuiz: (stave: number) => void;
}

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      quiz: {},
      answer: (stave, question, choice) =>
        set((s) => ({ quiz: { ...s.quiz, [stave]: { ...s.quiz[stave], [question]: choice } } })),
      resetQuiz: (stave) =>
        set((s) => {
          const quiz = { ...s.quiz };
          delete quiz[stave];
          return { quiz };
        }),
    }),
    { name: 'carol-progress', version: 1 },
  ),
);
