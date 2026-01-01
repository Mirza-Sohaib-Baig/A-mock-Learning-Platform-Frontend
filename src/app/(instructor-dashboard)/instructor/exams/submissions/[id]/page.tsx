"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import {
  CheckCircle2,
  ClipboardList,
  Clock3,
  Plus,
  Target,
  RotateCcw,
  Save,
  AlertCircle,
  CircleChevronLeft,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState, useEffect } from "react";
import { usePracticumSubmissionDetail, useGradeSubmission } from "@/hooks/use-exam-submissions";
import { QuestionGrade } from "@/services/exam-submissions-api";
import { toast } from "sonner";

export default function ExamSubmissionViewPage({
  params,
}: {
  params: Promise<{ id: string }> | { id: string };
}) {
  const router = useRouter();
  const routeParams = useParams<{ id?: string | string[] }>();
  const routeIdRaw = routeParams?.id;
  const routeId =
    typeof routeIdRaw === "string"
      ? routeIdRaw
      : Array.isArray(routeIdRaw)
        ? routeIdRaw[0]
        : undefined;

  // Handle both Promise and direct params
  const paramsId = params instanceof Promise ? undefined : params?.id;
  const instanceId = routeId ?? paramsId;

  // Fetch submission details
  const { data: submissionResponse, isLoading, error, refetch } = usePracticumSubmissionDetail(
    instanceId,
    !!instanceId
  );
  const submissionData = submissionResponse?.data?.data || submissionResponse?.data;

  // Grading mutation
  const gradeSubmissionMutation = useGradeSubmission();

  // State for grading
  const [activeQuestion, setActiveQuestion] = useState<number>(1);
  const [questionGrades, setQuestionGrades] = useState<Record<string, { marks: number; feedback: string }>>({});
  const [questionMarksInput, setQuestionMarksInput] = useState<Record<string, string>>({});
  const [overallFeedback, setOverallFeedback] = useState<string>("");

  // Initialize question grades from submission data
  useEffect(() => {
    if (submissionData?.questions) {
      const initialGrades: Record<string, { marks: number; feedback: string }> = {};
      const initialInputs: Record<string, string> = {};
      submissionData.questions.forEach((q) => {
        const marks = q.awardedMarks ?? 0;
        initialGrades[q.id] = {
          marks,
          feedback: q.grading?.feedback || "",
        };
        initialInputs[q.id] = marks > 0 ? marks.toString() : "";
      });
      setQuestionGrades(initialGrades);
      setQuestionMarksInput(initialInputs);
    }
    if (submissionData?.submission?.feedback) {
      setOverallFeedback(submissionData.submission.feedback || "");
    }
  }, [submissionData]);

  // Calculate total score from question grades
  const totalScore = useMemo(() => {
    return Object.values(questionGrades).reduce((sum, grade) => sum + (grade.marks || 0), 0);
  }, [questionGrades]);

  // Calculate percentage
  const percentage = useMemo(() => {
    if (!submissionData?.exam?.examScore) return 0;
    return (totalScore / submissionData.exam.examScore) * 100;
  }, [totalScore, submissionData?.exam?.examScore]);

  // Check if passed
  const passed = useMemo(() => {
    if (!submissionData?.exam?.passingScore) return null;
    return percentage >= submissionData.exam.passingScore;
  }, [percentage, submissionData?.exam?.passingScore]);

  // Handle question grade input change
  const handleQuestionGradeInputChange = (questionId: string, value: string) => {
    const question = submissionData?.questions.find((q) => q.id === questionId);
    if (!question) return;

    // Update input value (allow empty string)
    setQuestionMarksInput((prev) => ({
      ...prev,
      [questionId]: value,
    }));

    // Parse and validate marks
    const numValue = parseFloat(value);
    if (value === "" || isNaN(numValue)) {
      // If empty or invalid, set marks to 0 but keep input empty
      setQuestionGrades((prev) => ({
        ...prev,
        [questionId]: {
          ...prev[questionId],
          marks: 0,
        },
      }));
    } else {
      // Validate marks are within range
      const validMarks = Math.max(0, Math.min(numValue, question.maxMarks));
      
      setQuestionGrades((prev) => ({
        ...prev,
        [questionId]: {
          ...prev[questionId],
          marks: validMarks,
        },
      }));
      
      // Update input to show validated value if it was clamped
      if (validMarks !== numValue) {
        setQuestionMarksInput((prev) => ({
          ...prev,
          [questionId]: validMarks.toString(),
        }));
      }
    }
  };

  // Handle question feedback change
  const handleQuestionFeedbackChange = (questionId: string, feedback: string) => {
    setQuestionGrades((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        feedback,
      },
    }));
  };

  // Handle publish grade
  const handlePublishGrade = async () => {
    if (!instanceId || !submissionData) return;

    // Validate all required questions have marks assigned
    const requiredQuestions = submissionData.questions.filter((q) => q.required !== false);
    const missingMarks: string[] = [];
    
    for (const q of requiredQuestions) {
      const grade = questionGrades[q.id];
      if (!grade || grade.marks === undefined || grade.marks === null) {
        missingMarks.push(q.id);
      }
    }

    if (missingMarks.length > 0) {
      const questionNumbers = missingMarks.map((id) => {
        const q = submissionData.questions.find((q) => q.id === id);
        return submissionData.questions.indexOf(q!) + 1;
      });
      toast.error(`Please assign marks for required question(s): ${questionNumbers.join(", ")}`);
      return;
    }

    // Validate marks are within range (0 to maxMarks)
    const invalidMarks: string[] = [];
    for (const q of submissionData.questions) {
      const grade = questionGrades[q.id];
      if (grade && grade.marks !== undefined && grade.marks !== null) {
        if (grade.marks < 0 || grade.marks > q.maxMarks) {
          const questionNum = submissionData.questions.indexOf(q) + 1;
          invalidMarks.push(`Question ${questionNum} (must be between 0 and ${q.maxMarks})`);
        }
      }
    }

    if (invalidMarks.length > 0) {
      toast.error(`Invalid marks:\n${invalidMarks.join("\n")}`);
      return;
    }

    // Build question grades array - include ALL questions, not just required ones
    const questionGradesArray: QuestionGrade[] = submissionData.questions.map((q) => {
      const grade = questionGrades[q.id];
      return {
        questionId: q.id,
        awardedMarks: grade?.marks ?? 0,
        feedback: grade?.feedback?.trim() || undefined,
      };
    });

    try {
      await gradeSubmissionMutation.mutateAsync({
        instanceId,
        request: {
          questionGrades: questionGradesArray,
          overallFeedback: overallFeedback?.trim() || undefined,
        },
      });
      // Refetch to get updated data
      refetch();
    } catch (error) {
      // Error is handled by the mutation hook
      console.error("Failed to publish grade:", error);
    }
  };

  // Format max attempts
  const formatMaxAttempts = (maxAttempts: number) => {
    return maxAttempts === -1 ? "Unlimited" : maxAttempts.toString();
  };

  // Get rubric criteria - can be array or object
  const rubricCriteria = submissionData?.rubric?.criteria || null;
  const rubricCriteriaArray = Array.isArray(rubricCriteria) 
    ? rubricCriteria 
    : rubricCriteria 
      ? Object.entries(rubricCriteria).map(([key, value]: [string, any]) => ({
          id: key,
          ...value,
        }))
      : [];

  if (isLoading) {
    return (
      <>
        <Header showSupport={false}>
          <div className="flex items-center gap-4 w-full">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/instructor/exams")}
              className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100"
            >
              <CircleChevronLeft className="h-4 w-4" />
            </Button>
            <HeaderTitle>Submissions</HeaderTitle>
          </div>
        </Header>
        <div className="p-6">
          <div className="space-y-6">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-96 w-full" />
          </div>
        </div>
      </>
    );
  }

  if (error || !submissionData) {
    return (
      <>
        <Header showSupport={false}>
          <div className="flex items-center gap-4 w-full">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/instructor/exams")}
              className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100"
            >
              <CircleChevronLeft className="h-4 w-4" />
            </Button>
            <HeaderTitle>Submissions</HeaderTitle>
          </div>
        </Header>
        <div className="p-6">
          <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 shadow-none">
            <CardContent className="p-10 text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Failed to load submission
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-300 mb-4">
                {error?.message || "An error occurred while loading the submission"}
              </p>
              <Button onClick={() => refetch()}>Try Again</Button>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  const sortedQuestions = [...(submissionData.questions || [])].sort((a, b) => a.order - b.order);
  
  // Check if submission is already graded
  const isGraded = submissionData?.submission?.status?.toLowerCase() === "graded";

  return (
    <>
      <Header showSupport={false}>
        <div className="flex items-center gap-4 w-full">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/instructor/exams")}
            className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100"
          >
            <CircleChevronLeft className="h-4 w-4" />
          </Button>
          <HeaderTitle>Submissions</HeaderTitle>
        </div>
      </Header>

      {/* Responsive scrolling:
          - Mobile/Tablet: page scrolls
          - Desktop (lg+): fixed viewport, both left/right panels scroll internally */}
      <div className="p-6 min-h-[calc(100dvh-56px)] lg:h-[calc(100dvh-56px)] overflow-auto lg:overflow-hidden flex flex-col gap-6">
        {/* Summary */}
        <div>
          <div className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
            Summary
          </div>
          <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 shadow-none">
            <CardContent className="p-0">
              <div className="flex flex-col md:flex-row">
                <div className="flex items-center gap-3 p-5 flex-1">
                  <div className="h-10 w-10 rounded-full bg-[#E9EEFF] dark:bg-blue-950 flex items-center justify-center">
                    <Clock3 className="h-5 w-5 text-[#3658F5]" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                      {submissionData.summary.duration} minutes
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-300">
                      Duration
                    </div>
                  </div>
                </div>
                <div className="hidden md:block w-px bg-gray-200 dark:bg-gray-700 my-4" />

                <div className="flex items-center gap-3 p-5 flex-1">
                  <div className="h-10 w-10 rounded-full bg-[#E8FFF1] dark:bg-emerald-950 flex items-center justify-center">
                    <ClipboardList className="h-5 w-5 text-[#22C55E]" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                      {submissionData.summary.questionsCount}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-300">
                      Questions
                    </div>
                  </div>
                </div>
                <div className="hidden md:block w-px bg-gray-200 dark:bg-gray-700 my-4" />

                <div className="flex items-center gap-3 p-5 flex-1">
                  <div className="h-10 w-10 rounded-full bg-[#FFF0E3] dark:bg-orange-950 flex items-center justify-center">
                    <CheckCircle2 className="h-5 w-5 text-[#F97316]" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                      {submissionData.summary.maxMarks}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-300">
                      Max. Marks
                    </div>
                  </div>
                </div>
                <div className="hidden md:block w-px bg-gray-200 dark:bg-gray-700 my-4" />

                <div className="flex items-center gap-3 p-5 flex-1">
                  <div className="h-10 w-10 rounded-full bg-[#F1E9FF] dark:bg-violet-950 flex items-center justify-center">
                    <Target className="h-5 w-5 text-[#7C3AED]" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                      {submissionData.summary.passingScore}%
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-300">
                      Passing Score
                    </div>
                  </div>
                </div>
                <div className="hidden md:block w-px bg-gray-200 dark:bg-gray-700 my-4" />

                <div className="flex items-center gap-3 p-5 flex-1">
                  <div className="h-10 w-10 rounded-full bg-[#E6FFFB] dark:bg-teal-950 flex items-center justify-center">
                    <RotateCcw className="h-5 w-5 text-[#14B8A6]" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                      {submissionData.summary.maxAttempts}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-300">
                      No. of Attempts
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="flex-1 min-h-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 lg:grid-rows-1 gap-6 h-full min-h-0">
            {/* Left: Questions */}
            <Card className="lg:col-span-2 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 shadow-none h-full min-h-0">
              <CardContent className="p-0 h-full">
                <div className="h-full min-h-0 flex flex-col">
                  {/* Desktop: internal scroll */}
                  <div className="flex-1 min-h-0 overflow-y-auto p-6 pr-4">
                    <div className="space-y-10">
                      {sortedQuestions.map((q, index) => {
                        const questionNumber = index + 1;
                        const isActive = questionNumber === activeQuestion;
                        
                        // Extract answer from userAnswer object or use string directly
                        let answerContent = "";
                        if (typeof q.userAnswer === 'string') {
                          answerContent = q.userAnswer;
                        } else if (q.userAnswer && typeof q.userAnswer === 'object') {
                          // If it's an object, extract the 'answer' field
                          answerContent = (q.userAnswer as any)?.answer || "";
                        }
                        
                        return (
                          <div key={q.id} className="space-y-3">
                            <div className="text-sm font-semibold text-gray-900 dark:text-white">
                              {`Question ${String(questionNumber).padStart(2, "0")}`}
                            </div>

                            <button
                              type="button"
                              onClick={() => setActiveQuestion(questionNumber)}
                              className={[
                                "w-full text-left rounded-lg px-5 py-4 transition-colors",
                                isActive
                                  ? "bg-gradient-to-r from-[#155BE9] to-[#BD23EF] text-white"
                                  : "bg-[#F5F5F5] dark:bg-gray-800 text-gray-900 dark:text-white",
                              ].join(" ")}
                            >
                              <div dangerouslySetInnerHTML={{ __html: q.content }} />
                            </button>

                            <div
                              className={[
                                "rounded-lg px-5 py-4 bg-white dark:bg-gray-900",
                                isActive
                                  ? "border border-[#3B73FF]"
                                  : "border border-[#EAEAEA] dark:border-gray-700",
                              ].join(" ")}
                            >
                              {answerContent ? (
                                <div 
                                  className="text-gray-700 dark:text-gray-200"
                                  dangerouslySetInnerHTML={{ __html: answerContent }}
                                />
                              ) : (
                                <div className="text-gray-500 dark:text-gray-400 italic">
                                  No answer provided
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Right: Grading */}
            <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 shadow-none h-full min-h-0">
              <CardContent className="p-0 h-full">
                <div className="h-full min-h-0 flex flex-col">
                  <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                    <div className="text-lg font-semibold text-gray-900 dark:text-white">
                      {isGraded ? "Grading Details" : "Grading"}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-300">
                      {isGraded ? "View the graded submission details." : "Provide a score and feedback for the learner."}
                    </div>
                  </div>

                  {/* Desktop: internal scroll; actions stay pinned */}
                  <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6">
                    {/* Per-Question Grading - Only show for active question */}
                    {sortedQuestions.length > 0 && (() => {
                      const activeQuestionData = sortedQuestions[activeQuestion - 1];
                      if (!activeQuestionData) return null;
                      
                      const grade = questionGrades[activeQuestionData.id] || { marks: 0, feedback: "" };
                      const inputValue = questionMarksInput[activeQuestionData.id] ?? (grade.marks > 0 ? grade.marks.toString() : "");
                      
                      return (
                        <div className="space-y-4">
                          <div className="text-sm font-semibold text-gray-900 dark:text-white">
                            Question Marks
                          </div>
                          <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="text-sm font-medium text-gray-900 dark:text-white">
                                Question {String(activeQuestion).padStart(2, "0")}
                              </div>
                              <div className="text-xs text-gray-400">
                                  Max: {activeQuestionData.maxMarks}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Input
                                type="number"
                                min={0}
                                max={activeQuestionData.maxMarks}
                                value={inputValue}
                                onChange={(e) => !isGraded && handleQuestionGradeInputChange(activeQuestionData.id, e.target.value)}
                                readOnly={isGraded}
                                disabled={isGraded}
                                className="h-10 flex-1"
                                placeholder="Enter marks"
                              />
                              <div className="text-sm text-gray-500 dark:text-gray-300">
                                / {activeQuestionData.maxMarks}
                              </div>
                            </div>
                            <Textarea
                              value={grade.feedback}
                              onChange={(e) => !isGraded && handleQuestionFeedbackChange(activeQuestionData.id, e.target.value)}
                              readOnly={isGraded}
                              disabled={isGraded}
                              placeholder="Add feedback for this question..."
                              className="min-h-[60px] text-sm"
                            />
                          </div>
                        </div>
                      );
                    })()}

                    {/* Rubric Evaluation */}
                    {rubricCriteriaArray.length > 0 && (
                      <div>
                        <div className="text-sm font-semibold text-gray-900 dark:text-white mb-4">
                          Rubric Evaluation
                        </div>
                        <div className="space-y-4">
                          {rubricCriteriaArray.map((criterion: any, index: number) => (
                            <div
                              key={criterion.id || index}
                              className="border border-gray-200 dark:border-gray-700 rounded-xl p-4"
                            >
                              <div className="text-sm text-gray-900 dark:text-white">
                                {criterion.content ? (
                                  <div dangerouslySetInnerHTML={{ __html: criterion.content }} />
                                ) : (
                                  criterion.description || `Criterion ${index + 1}`
                                )}
                              </div>
                              {criterion.maxPoints && (
                                <div className="text-xs text-gray-400 mt-2">
                                  Max: {criterion.maxPoints} points
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Total Score Display */}
                    <div className="pt-2">
                      <div className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                        Total Score
                      </div>
                      <div className="flex items-center gap-3">
                        <Input
                          value={isGraded ? (submissionData.submission.score?.toFixed(2) || totalScore.toFixed(2)) : totalScore.toFixed(2)}
                          readOnly
                          className="h-12 border-[#3B73FF] focus-visible:ring-0 focus-visible:ring-offset-0 bg-gray-50 dark:bg-gray-800"
                        />
                        <div className="text-gray-500 dark:text-gray-300 font-medium">
                          / {submissionData.exam.examScore}
                        </div>
                      </div>
                      {isGraded && (
                        <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                          Percentage: {submissionData.submission.percentage?.toFixed(2) || percentage.toFixed(2)}%
                          {submissionData.submission.passed !== null && (
                            submissionData.submission.passed ? " ✓ Passed" : " ✗ Failed"
                          )}
                        </div>
                      )}
                    </div>

                    {/* Overall Feedback */}
                    <div>
                      <div className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                        Overall Feedback
                      </div>
                      <Textarea
                        value={overallFeedback}
                        onChange={(e) => !isGraded && setOverallFeedback(e.target.value)}
                        readOnly={isGraded}
                        disabled={isGraded}
                        placeholder="Add overall feedback for the learner..."
                        className="min-h-[100px]"
                      />
                    </div>
                  </div>

                  {/* Bottom actions - Only show if not graded */}
                  {!isGraded && (
                    <div className="p-6 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-3">
                      <Button
                        variant="outline"
                        onClick={() => router.push("/instructor/exams")}
                        className="w-full h-12 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200"
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handlePublishGrade}
                        disabled={gradeSubmissionMutation.isPending}
                        className="w-full h-12 bg-gradient-to-r from-[#155BE9] to-[#BD23EF] hover:from-[#155BE9]/90 hover:to-[#BD23EF]/90 text-white"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        {gradeSubmissionMutation.isPending ? "Publishing..." : "Save & Publish"}
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
