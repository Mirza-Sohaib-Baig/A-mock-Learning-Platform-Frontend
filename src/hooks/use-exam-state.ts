import { create } from "zustand";
import { devtools, subscribeWithSelector } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

// Question type definitions - matching backend enum
export type QuestionType =
  | "multiple_choice"
  | "true_false"
  | "essay"
  | "short_answer"
  | "numerical"
  | "matching"
  | "fill_in_the_blank"
  | "text"
  | "code"
  | "file_upload";

export interface BaseQuestion {
  id: string;
  question: string;
  type: QuestionType;
  marks: number;
  isAnswered: boolean;
  isFlagged?: boolean;
  isMarkedForReview?: boolean;
  timeSpent?: number;
}

export interface MultipleChoiceQuestion extends BaseQuestion {
  type: "multiple_choice";
  options: string[];
  optionsMap?: Record<string, string>; // Maps option value to option key (e.g., "43" -> "C")
  optionKeys?: string[]; // Array of option keys in order (e.g., ["A", "B", "C", "D"])
  answer?: string;
}

export interface TrueFalseQuestion extends BaseQuestion {
  type: "true_false";
  options: string[];
  answer?: string;
}

export interface ShortAnswerQuestion extends BaseQuestion {
  type: "short_answer";
  answer?: string;
  maxLength?: number;
  placeholder?: string;
}

export interface NumericalQuestion extends BaseQuestion {
  type: "numerical";
  answer?: string | number;
  placeholder?: string;
}

export interface MatchingQuestion extends BaseQuestion {
  type: "matching";
  options: {
    left: Array<{ id: string; text: string }>;
    right: Array<{ id: string; text: string }>;
  };
  answer?: Record<string, string>;
}

export interface FillInTheBlankQuestion extends BaseQuestion {
  type: "fill_in_the_blank";
  answer?: string[];
  blanks?: number;
}

export interface TextQuestion extends BaseQuestion {
  type: "text";
  answer?: string;
  maxLength?: number;
  placeholder?: string;
}

export interface EssayQuestion extends BaseQuestion {
  type: "essay";
  answer?: string;
  maxLength?: number;
  placeholder?: string;
}

export interface CodeQuestion extends BaseQuestion {
  type: "code";
  answer?: string;
  language?: string;
  maxLength?: number;
}

export interface FileUploadQuestion extends BaseQuestion {
  type: "file_upload";
  answer?: File[];
  allowedTypes?: string[];
  maxSize?: number;
}

// Union type for all question types
export type Question =
  | MultipleChoiceQuestion
  | TrueFalseQuestion
  | ShortAnswerQuestion
  | NumericalQuestion
  | MatchingQuestion
  | FillInTheBlankQuestion
  | TextQuestion
  | EssayQuestion
  | CodeQuestion
  | FileUploadQuestion;

export interface ExamState {
  examId: string;
  courseName: string;
  questions: Question[];
  currentQuestionIndex: number;
  examStarted: boolean;
  examCompleted: boolean;
  startTime?: Date;
  endTime?: Date;
  isReviewMode?: boolean;
  // Actions
  setExamId: (examId: string) => void;
  setCourseName: (courseName: string) => void;
  setQuestions: (questions: Question[]) => void;
  setCurrentQuestion: (index: number) => void;
  answerQuestion: (questionId: string, answer: string | File[]) => void;
  flagQuestion: (questionId: string) => void;
  markQuestionForReview: (questionId: string) => void;
  startExam: () => void;
  completeExam: () => void;
  resetExam: () => void;
  setReviewMode: (isReviewMode: boolean) => void;
  // Computed values
  getAnsweredCount: () => number;
  getProgress: () => number;
  getCurrentQuestion: () => Question | null;
  getQuestionById: (id: string) => Question | null;
  getMarkedForReviewCount: () => number;
}

const initialState = {
  examId: "",
  courseName: "",
  questions: [],
  currentQuestionIndex: 0,
  examStarted: false,
  examCompleted: false,
  startTime: undefined,
  endTime: undefined,
  isReviewMode: false,
};

export const useExamState = create<ExamState>()(
  devtools(
    subscribeWithSelector(
      immer((set, get) => ({
        ...initialState,

        setExamId: (examId: string) =>
          set((state) => {
            state.examId = examId;
          }),

        setCourseName: (courseName: string) =>
          set((state) => {
            state.courseName = courseName;
          }),

        setQuestions: (questions: Question[]) =>
          set((state) => {
            state.questions = questions.map((q) => ({
              ...q,
              isAnswered: false,
              answer: undefined,
              isFlagged: false,
              isMarkedForReview: false,
              timeSpent: 0,
            }));
          }),

        setCurrentQuestion: (index: number) =>
          set((state) => {
            if (index >= 0 && index < state.questions.length) {
              state.currentQuestionIndex = index;
            }
          }),

        answerQuestion: (questionId: string, answer: string | File[]) =>
          set((state) => {
            const question = state.questions.find(
              (q: Question) => q.id === questionId
            );
            if (question) {
              question.answer = answer;
              question.isAnswered = true;
            }
          }),

        flagQuestion: (questionId: string) =>
          set((state) => {
            const question = state.questions.find(
              (q: Question) => q.id === questionId
            );
            if (question) {
              question.isFlagged = !question.isFlagged;
            }
          }),

        markQuestionForReview: (questionId: string) =>
          set((state) => {
            const question = state.questions.find(
              (q: Question) => q.id === questionId
            );
            if (question) {
              question.isMarkedForReview = !question.isMarkedForReview;
            }
          }),

        startExam: () =>
          set((state) => {
            state.examStarted = true;
            state.startTime = new Date();
          }),

        completeExam: () =>
          set((state) => {
            state.examCompleted = true;
            state.endTime = new Date();
          }),

        resetExam: () =>
          set((state) => {
            Object.assign(state, initialState);
          }),

        setReviewMode: (isReviewMode: boolean) =>
          set((state) => {
            state.isReviewMode = isReviewMode;
          }),

        // Computed values
        getAnsweredCount: () => {
          const state = get();
          return state.questions.filter((q: Question) => q.isAnswered).length;
        },

        getProgress: () => {
          const state = get();
          if (state.questions.length === 0) return 0;
          return (state.getAnsweredCount() / state.questions.length) * 100;
        },

        getCurrentQuestion: () => {
          const state = get();
          return state.questions[state.currentQuestionIndex] || null;
        },

        getQuestionById: (id: string) => {
          const state = get();
          return state.questions.find((q) => q.id === id) || null;
        },

        getMarkedForReviewCount: () => {
          const state = get();
          return state.questions.filter((q: Question) => q.isMarkedForReview).length;
        },
      }))
    ),
    {
      name: "exam-state",
    }
  )
);

// Selector hooks for better performance
export const useExamId = () => useExamState((state) => state.examId);
export const useCourseName = () => useExamState((state) => state.courseName);
export const useQuestions = () => useExamState((state) => state.questions);
export const useCurrentQuestionIndex = () =>
  useExamState((state) => state.currentQuestionIndex);
export const useExamStarted = () => useExamState((state) => state.examStarted);
export const useExamCompleted = () =>
  useExamState((state) => state.examCompleted);
export const useAnsweredCount = () =>
  useExamState((state) => state.getAnsweredCount());
export const useProgress = () => useExamState((state) => state.getProgress());
export const useCurrentQuestion = () =>
  useExamState((state) => state.getCurrentQuestion());
export const useIsReviewMode = () => useExamState((state) => state.isReviewMode);
export const useMarkedForReviewCount = () =>
  useExamState((state) => state.getMarkedForReviewCount());

// Note: This hook name is kept for compatibility, but it returns all questions
// Filtering for marked questions should be done in components using useMemo
export const useMarkedForReviewQuestions = () => useQuestions();
