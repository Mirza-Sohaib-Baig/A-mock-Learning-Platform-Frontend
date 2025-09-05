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
    answer: string | string[];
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

export interface ScormSettings {
  sco_id?: string;
  completion_threshold?: number;
  max_attempts?: number;
  time_limit?: number;
}

export interface QuizData {
  content?: {
    type?: string;
    description?: string;
    instructions?: string;
    questions?: QuizQuestion[];
    settings?: QuizSettings;
    scorm?: ScormSettings;
  };
  questions?: QuizQuestion[];
  settings?: QuizSettings;
  scorm?: ScormSettings;
  type?: string;
  title?: string;
  description?: string;
} 