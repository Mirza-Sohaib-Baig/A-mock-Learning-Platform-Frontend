// Shared quiz types to avoid conflicts between components

export interface QuizQuestion {
  id: string;
  questionText: string;
  questionType: string;
  difficultyLevel?: string;
  category?: string;
  points: number;
  options?: { [key: string]: string };
  correctAnswer?: {
    answer: string;
    explanation?: string;
  };
  explanation?: string;
  isRequired: boolean;
}

export interface QuizSettings {
  dueDate?: string;
  timeLimit?: number;
  maxAttempts?: number;
  allowLateSubmission?: boolean;
  latePenalty?: number;
  shuffleQuestions?: boolean;
  showResults?: boolean;
  passingScore?: number;
}

export interface QuizData {
  content?: {
    type?: string;
    description?: string;
    instructions?: string;
    questions?: QuizQuestion[];
    settings?: QuizSettings;
  };
  questions?: QuizQuestion[];
  settings?: QuizSettings;
  type?: string;
  title?: string;
  description?: string;
} 