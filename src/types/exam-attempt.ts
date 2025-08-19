// Types for the exam attempt flow
export interface ExamInstance {
  id: string;
  examId: string;
  bookingId: string;
  userId: string;
  status: "IN_PROGRESS" | "SUBMITTED" | "COMPLETED" | "EXPIRED";
  startTime: string;
  endTime?: string;
  currentQuestionIndex: number;
  timeRemaining: number; // in seconds
  totalQuestions: number;
  answers: Record<string, any>;
  score?: number;
  percentage?: number;
  passed?: boolean;
  submittedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExamQuestion {
  id: string;
  questionText: string;
  type: "multiple_choice" | "text" | "file_upload" | "code";
  points: number;
  options?: {
    id: string;
    text: string;
  }[];
  correctAnswer?: any;
  userAnswer?: any;
  language?: string; // for code questions
}

export interface ExamSession {
  instance: ExamInstance;
  currentQuestion: ExamQuestion;
  allQuestions: ExamQuestion[];
}

export interface ExamAttemptRequest {
  bookingId: string;
  examId: string;
}

export interface AnswerSubmissionRequest {
  questionId: string;
  answer: any;
  questionIndex: number;
  timeSpent: number; // in seconds
}

export interface NavigationRequest {
  direction: "next" | "previous" | "goto";
  questionIndex?: number;
}

export interface ExamSubmissionRequest {
  confirmed: boolean;
}

export interface ExamResults {
  instance: ExamInstance;
  questions: ExamQuestion[];
  score: number;
  percentage: number;
  passed: boolean;
  totalQuestions: number;
  correctAnswers: number;
  timeSpent: number; // in seconds
  submittedAt: string;
}

export interface ExamStatus {
  status: "IN_PROGRESS" | "SUBMITTED" | "COMPLETED" | "EXPIRED";
  timeRemaining: number; // in seconds
}
