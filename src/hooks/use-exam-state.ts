import { create } from "zustand";

export interface Question {
  id: string;
  question: string;
  options: string[];
  isAnswered: boolean;
  answer?: string;
  marks: number;
  isFlagged?: boolean;
}

export interface ExamState {
  examId: string;
  courseName: string;
  setExamId: (examId: string) => void;
  setCourseName: (courseName: string) => void;
  questions: Question[];
  setQuestions: (questions: Question[]) => void;
}

export const useExamState = create<ExamState>((set) => ({
  examId: "",
  courseName: "",
  questions: [],
  setExamId: (examId: string) => set({ examId }),
  setCourseName: (courseName: string) => set({ courseName }),
  setQuestions: (questions: Question[]) => set({ questions }),
}));