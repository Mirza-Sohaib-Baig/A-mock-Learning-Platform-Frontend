import { ExamSummary } from "./exam-summary";
import { ProblemPreview } from "./problem-preview";

interface PreviewProps {
  exam?: {
    duration?: number;
    examScore?: number;
    passingScore?: number;
    maxAttempts?: number;
    problem?: {
      title?: string;
      description?: string;
      functionalRequirements?: string[];
    };
    rubric?: {
      title?: string;
      instructions?: string;
      criteria?: Record<string, { maxPoints: number; criteria: string }>;
      totalPoints?: number;
    };
  };
  preview?: {
    examId: string;
    summary: {
      duration: number;
      problems: number;
      maxMarks: number;
      passingScore: number;
      attempts: string;
    };
    problemDetails: {
      title: string;
      description: string;
      functionalRequirements: string[];
    };
    validation: {
      hasProblem: boolean;
      hasRubric: boolean;
      isComplete: boolean;
      missingFields: string[];
    };
  };
  completeExam?: {
    examId: string;
    title: string;
    description: string;
    courseId: string;
    duration: number;
    examType: string;
    examScore: string;
    passingScore: string;
    examDate: string;
    maxAttempts: number;
    instructions: string;
    status: string;
    publishedAt: string | null;
    scheduledFor: string | null;
    isActive: boolean;
    instructorId: string;
    createdAt: string;
    updatedAt: string;
    problem: {
      title: string;
      description: string;
      functionalRequirements: string[];
      inputFormat: string;
      outputFormat: string;
      testCases: any[];
    } | null;
    rubric: {
      title: string;
      criteria: Record<string, { maxPoints: number; criteria: string }>;
      totalPoints: number;
      instructions: string;
    } | null;
    preview: {
      examId: string;
      summary: {
        duration: number;
        problems: number;
        maxMarks: number;
        passingScore: string;
        attempts: string;
      };
      problemDetails: any;
      validation: {
        hasProblem: boolean;
        hasRubric: boolean;
        isComplete: boolean;
        missingFields: string[];
      };
    };
    metadata: {
      isComplete: boolean;
      missingFields: string[];
      canPublish: boolean;
      lastUpdated: string;
    };
  };
}

export default function Preview({ exam, preview, completeExam }: PreviewProps) {
  // If completeExam is available, use it (preferred for review tab)
  if (completeExam && completeExam.examId) {
    console.log("Complete exam data:", completeExam);
    console.log("Duration:", completeExam.duration);
    console.log("Exam Score:", completeExam.examScore);
    console.log("Passing Score:", completeExam.passingScore);
    console.log("Max Attempts:", completeExam.maxAttempts);
    
    // Use actual data from API response with null checks
    const duration = `${completeExam.duration || 0} minutes`;
    // Show 1 if problem exists, 0 if not
    const problemCount = completeExam.problem ? 1 : 0;
    const problems = problemCount.toString();
    const maxMarks = completeExam.examScore || "0";
    const passingScore = `${completeExam.passingScore || 0}%`;
    const attempts = completeExam.maxAttempts === -1 ? "Unlimited" : (completeExam.maxAttempts?.toString() || "1");

    return (
      <div className="flex flex-col gap-4 md:gap-6 w-full">
        {/* Summary Section */}
        <ExamSummary
          duration={duration}
          problems={problems}
          maxMarks={maxMarks}
          passingScore={passingScore}
          attempts={attempts}
        />

        {/* Problem Preview Section */}
        <ProblemPreview 
          problem={completeExam.problem || undefined}
          rubric={completeExam.rubric || undefined}
        />
      </div>
    );
  }

  // Fallback to old logic for backward compatibility
  const duration = preview?.summary?.duration ? `${preview.summary.duration} minutes` : (exam?.duration ? `${exam.duration} minutes` : "30 minutes");
  const problems = preview?.summary?.problems?.toString() || (exam?.problem ? "01" : "00");
  const maxMarks = preview?.summary?.maxMarks?.toString() || exam?.examScore?.toString() || "20";
  const passingScore = preview?.summary?.passingScore ? `${preview.summary.passingScore}%` : (exam?.passingScore ? `${exam.passingScore}%` : "70%");
  const attempts = preview?.summary?.attempts || (exam?.maxAttempts === -1 ? "Unlimited" : (exam?.maxAttempts?.toString() || "1"));

  // Use preview problem details if available, ensure it's always defined
  const problemData = preview?.problemDetails || exam?.problem || {
    title: "Assessment Problem",
    description: "No problem description available",
    functionalRequirements: []
  };

  return (
    <div className="flex flex-col gap-4 md:gap-6 w-full">
      {/* Summary Section */}
      <ExamSummary
        duration={duration}
        problems={problems}
        maxMarks={maxMarks}
        passingScore={passingScore}
        attempts={attempts}
      />

      {/* Problem Preview Section */}
      <ProblemPreview 
        problem={problemData}
        rubric={exam?.rubric}
      />
    </div>
  );
}
