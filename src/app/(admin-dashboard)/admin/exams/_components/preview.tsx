import { ExamSummary } from "./exam-summary";
import { AssessmentSummary } from "./assessment-summary";
import { ProblemPreview } from "./problem-preview";

interface PreviewProps {
  exam?: {
    title?: string;
    examCategory?: string;
    status?: string;
    instructions?: string;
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
      questions: number;
      maxMarks: number;
      passingScore: number;
      attempts: string;
    };
    validation: {
      hasQuestions: boolean;
      allQuestionsHaveDifficulty: boolean;
      isComplete: boolean;
      missingFields: string[];
    };
  };
  questions?: Array<{
    questionId: string;
    examId: string;
    questionLibraryId: string;
    order: number;
    points: number;
    questionLibrary: {
      questionId: string;
      questionText: string;
      questionType: string;
      difficultyLevel: string;
      category: string;
      points: number;
      options?: { [key: string]: string };
      correctAnswer: { answer: string | string[]; explanation?: string };
      explanation?: string;
      isRequired: boolean;
      isActive: boolean;
      createdBy?: string;
      createdAt: string;
      updatedAt: string;
    };
  }>;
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
      title?: string;
      description?: string;
      functionalRequirements?: string[];
      inputFormat?: string;
      outputFormat?: string;
      testCases?: any[];
      questions?: Array<{ id?: string; content: string; required: boolean; order?: number }>;
    } | null;
    rubric: {
      title?: string;
      criteria?: Array<{ id?: string; content: string; order?: number }> | Record<string, { maxPoints: number; criteria: string }>;
      totalPoints?: number;
      instructions?: string;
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

export default function Preview({
  exam,
  preview,
  questions,
  completeExam,
}: PreviewProps) {
  // For proctored exams, use exam and questions data
  if (exam && questions) {
    // Check if this is a pre/post assessment
    const isAssessment =
      exam.examCategory === "pre_assessment" ||
      exam.examCategory === "post_assessment";

    // For assessments, show simpler preview
    if (isAssessment) {
      const questionCount = Array.isArray(questions) ? questions.length : 0;
      const estimatedTime = exam.duration || 0;

      return (
        <div className="flex flex-col gap-6 w-full">
          {/* Simple Summary Section for Assessments */}
          <AssessmentSummary
            totalQuestions={questionCount}
            estimatedTime={estimatedTime}
          />

          {/* Questions Section */}
          <div className="bg-white dark:bg-card p-6 rounded-lg border dark:border-border">
            <h3 className="text-lg font-semibold mb-4">
              Questions ({questionCount})
            </h3>
            {questionCount === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No questions added yet. Please add questions in the Questions tab.
              </div>
            ) : (
              <div className="space-y-4">
                {questions.map((question, index) => (
                  <div
                    key={question.questionId}
                    className="border rounded-lg p-4"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-medium text-gray-600">
                        Question {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="px-2 py-1 text-xs bg-gray-100 rounded-full">
                        {question.questionLibrary?.questionType?.toUpperCase() ||
                          "N/A"}
                      </span>
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          question.questionLibrary?.difficultyLevel === "easy"
                            ? "bg-green-100 text-green-800"
                            : question.questionLibrary?.difficultyLevel ===
                              "medium"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {question.questionLibrary?.difficultyLevel || "N/A"}
                      </span>
                    </div>
                    <div className="text-sm font-medium mb-2">
                      {question.questionLibrary?.questionText || "N/A"}
                    </div>

                    {/* Options for multiple choice */}
                    {question.questionLibrary?.options &&
                      Object.keys(question.questionLibrary.options).length >
                        0 && (
                        <div className="space-y-1 mb-2">
                          {Object.entries(
                            question.questionLibrary.options
                          ).map(([key, value]) => (
                            <div key={key} className="text-sm text-gray-600">
                              <span className="font-medium">{key}.</span>{" "}
                              {typeof value === "object"
                                ? JSON.stringify(value)
                                : String(value)}
                            </div>
                          ))}
                        </div>
                      )}

                    <div className="text-sm text-gray-500">
                      <span className="font-medium">Correct Answer:</span>{" "}
                      {(() => {
                        const answer =
                          question.questionLibrary?.correctAnswer?.answer;
                        if (!answer) return "N/A";

                        // Handle different answer types
                        if (typeof answer === "string") {
                          return answer;
                        } else if (Array.isArray(answer)) {
                          return answer.join(", ");
                        } else if (typeof answer === "object") {
                          // Handle rating scale or other object types
                          if (
                            answer.min !== undefined &&
                            answer.max !== undefined
                          ) {
                            return `Scale: ${answer.min} - ${answer.max}`;
                          }
                          return JSON.stringify(answer);
                        }
                        return String(answer);
                      })()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    // For regular exams, show full preview
    const duration = `${exam.duration || 0} minutes`;
    const questionCount = questions.length;
    const questionsText = questionCount.toString();
    const maxMarks = exam.examScore?.toString() || "0";
    const passingScore = `${exam.passingScore || 0}%`;
    const attempts =
      exam.maxAttempts === -1
        ? "Unlimited"
        : exam.maxAttempts?.toString() || "1";

    return (
      <div className="flex flex-col gap-6 w-full">
        {/* Summary Section */}
        <ExamSummary
          duration={duration}
          problems={questionsText}
          maxMarks={maxMarks}
          passingScore={passingScore}
          attempts={attempts}
        />

        {/* Exam Details Section */}
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-lg font-semibold mb-4">Exam Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-gray-500">Title</div>
              <div className="font-medium">{exam.title || "Untitled Exam"}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Category</div>
              <div className="font-medium">
                {exam.examCategory || "Not specified"}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Duration</div>
              <div className="font-medium">{exam.duration || 0} minutes</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Max Attempts</div>
              <div className="font-medium">
                {exam.maxAttempts === -1 ? "Unlimited" : exam.maxAttempts}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Passing Score</div>
              <div className="font-medium">{exam.passingScore || 0}%</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Status</div>
              <div className="font-medium">{exam.status || "Draft"}</div>
            </div>
          </div>
          {exam.instructions && (
            <div className="mt-4">
              <div className="text-sm text-gray-500">Instructions</div>
              <div className="font-medium">{exam.instructions}</div>
            </div>
          )}
        </div>

        {/* Questions Section */}
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-lg font-semibold mb-4">
            Questions ({Array.isArray(questions) ? questions.length : 0})
          </h3>
          {!Array.isArray(questions) || questions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No questions added yet. Please add questions in the Questions tab.
            </div>
          ) : (
            <div className="space-y-4">
              {questions.map((question, index) => (
                <div
                  key={question.questionId}
                  className="border rounded-lg p-4"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium text-gray-600">
                      Q{index + 1}.
                    </span>
                    <span className="px-2 py-1 text-xs bg-gray-100 rounded-full">
                      {question.questionLibrary?.questionType?.toUpperCase() ||
                        "N/A"}
                    </span>
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        question.questionLibrary?.difficultyLevel === "easy"
                          ? "bg-green-100 text-green-800"
                          : question.questionLibrary?.difficultyLevel ===
                            "medium"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {question.questionLibrary?.difficultyLevel || "N/A"}
                    </span>
                  </div>
                  <div className="text-sm font-medium mb-2">
                    {question.questionLibrary?.questionText || "N/A"}
                  </div>

                  {/* Options for multiple choice */}
                  {question.questionLibrary?.options &&
                    Object.keys(question.questionLibrary.options).length >
                      0 && (
                      <div className="space-y-1 mb-2">
                        {Object.entries(question.questionLibrary.options).map(
                          ([key, value]) => (
                            <div key={key} className="text-sm text-gray-600">
                              <span className="font-medium">{key}.</span>{" "}
                              {typeof value === "object"
                                ? JSON.stringify(value)
                                : String(value)}
                            </div>
                          )
                        )}
                      </div>
                    )}

                  <div className="text-sm text-gray-500">
                    <span className="font-medium">Correct Answer:</span>{" "}
                    {(() => {
                      const answer =
                        question.questionLibrary?.correctAnswer?.answer;
                      if (!answer) return "N/A";

                      // Handle different answer types
                      if (typeof answer === "string") {
                        return answer;
                      } else if (Array.isArray(answer)) {
                        return answer.join(", ");
                      } else if (typeof answer === "object") {
                        // Handle rating scale or other object types
                        if (
                          answer.min !== undefined &&
                          answer.max !== undefined
                        ) {
                          return `Scale: ${answer.min} - ${answer.max}`;
                        }
                        return JSON.stringify(answer);
                      }
                      return String(answer);
                    })()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // For practicum exams, use completeExam data (existing logic)
  if (completeExam && completeExam.examId) {
    console.log("Complete exam data:", completeExam);
    console.log("Duration:", completeExam.duration);
    console.log("Exam Score:", completeExam.examScore);
    console.log("Passing Score:", completeExam.passingScore);
    console.log("Max Attempts:", completeExam.maxAttempts);

    // Use actual data from API response with null checks
    const duration = `${completeExam.duration || 0} minutes`;
    // Count questions if available, otherwise show 1 if problem exists, 0 if not
    const problemCount = completeExam.problem?.questions 
      ? completeExam.problem.questions.length 
      : completeExam.problem 
      ? 1 
      : 0;
    const problems = problemCount.toString();
    const maxMarks = completeExam.examScore || "0";
    const passingScore = `${completeExam.passingScore || 0}%`;
    const attempts =
      completeExam.maxAttempts === -1
        ? "Unlimited"
        : completeExam.maxAttempts?.toString() || "1";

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
  const duration = preview?.summary?.duration
    ? `${preview.summary.duration} minutes`
    : exam?.duration
    ? `${exam.duration} minutes`
    : "30 minutes";
  const problems =
    preview?.summary?.questions?.toString() || (exam?.problem ? "01" : "00");
  const maxMarks =
    preview?.summary?.maxMarks?.toString() ||
    exam?.examScore?.toString() ||
    "20";
  const passingScore = preview?.summary?.passingScore
    ? `${preview.summary.passingScore}%`
    : exam?.passingScore
    ? `${exam.passingScore}%`
    : "70%";
  const attempts =
    preview?.summary?.attempts ||
    (exam?.maxAttempts === -1
      ? "Unlimited"
      : exam?.maxAttempts?.toString() || "1");

  // Use exam problem if available, otherwise use default
  const problemData = exam?.problem || {
    title: "Assessment Problem",
    description: "No problem description available",
    functionalRequirements: [],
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
      <ProblemPreview problem={problemData} rubric={exam?.rubric} />
    </div>
  );
}
