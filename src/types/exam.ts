export interface Exam {
  id: string;
  title: string;
  course: {
    id: string;
    name: string;
    code: string;
  };
  instructor: {
    id: string;
    name: string;
  };
  totalMarks: number;
  passingMarks: number;
  questions: number;
  type: 'Written' | 'MCQ' | 'Practical' | 'Mixed';
  duration: number; // in minutes
  scheduledAt: Date;
  submissions: {
    submitted: number;
    total: number;
  };
  status: 'Draft' | 'Published' | 'Active' | 'Completed' | 'Cancelled';
  createdAt: Date;
  updatedAt: Date;
}

export interface ExamFormData {
  title: string;
  courseId: string;
  instructorId: string;
  totalMarks: number;
  passingMarks: number;
  questions: number;
  type: Exam['type'];
  duration: number;
  scheduledAt: Date;
}
