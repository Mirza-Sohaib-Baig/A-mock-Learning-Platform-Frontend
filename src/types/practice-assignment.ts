export interface PracticeAssignmentQuestion {
  id: string;
  question: string;
  answers: PracticeAssignmentAnswer[];
}

export interface PracticeAssignmentAnswer {
  id: string;
  text: string;
  isCorrect: boolean;
  label: string; // A, B, C, D
}

export interface PracticeAssignmentData {
  id: string;
  title: string;
  description: string;
  duration: number; // in minutes
  totalQuestions: number;
  passingScore: number; // percentage
  questions: PracticeAssignmentQuestion[];
}

export interface ExamState {
  currentQuestionIndex: number;
  selectedAnswers: Record<string, string>; // questionId -> answerId
  markedForReview: Set<string>; // questionIds
  timeRemaining: number; // in seconds
  isCompleted: boolean;
  score?: number;
}

export interface ExamResult {
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unanswered: number;
  score: number; // percentage
  passed: boolean;
  timeSpent: number; // in seconds
  questionResults: {
    questionId: string;
    selectedAnswerId?: string;
    correctAnswerId: string;
    isCorrect: boolean;
  }[];
}
