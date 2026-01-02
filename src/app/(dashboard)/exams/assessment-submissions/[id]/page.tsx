"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useLearnerExamSubmissionDetail } from "@/hooks/use-learner-exam-submissions";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useMemo } from "react";

// Helper function to calculate grade from percentage
function calculateGrade(percentage: number): string {
  if (percentage >= 97) return "A+";
  if (percentage >= 93) return "A";
  if (percentage >= 90) return "A-";
  if (percentage >= 87) return "B+";
  if (percentage >= 83) return "B";
  if (percentage >= 80) return "B-";
  if (percentage >= 77) return "C+";
  if (percentage >= 73) return "C";
  if (percentage >= 70) return "C-";
  if (percentage >= 67) return "D+";
  if (percentage >= 63) return "D";
  if (percentage >= 60) return "D-";
  return "F";
}

// Helper function to strip HTML tags and decode HTML entities
function stripHtmlTags(html: string): string {
  if (!html || typeof html !== 'string') return '';
  
  // Create a temporary div element to parse HTML
  if (typeof document !== 'undefined') {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || '';
  }
  
  // Fallback for SSR: use regex to strip tags and decode common entities
  return html
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/&nbsp;/g, ' ') // Replace &nbsp; with space
    .replace(/&amp;/g, '&') // Decode &amp;
    .replace(/&lt;/g, '<') // Decode &lt;
    .replace(/&gt;/g, '>') // Decode &gt;
    .replace(/&quot;/g, '"') // Decode &quot;
    .replace(/&#39;/g, "'") // Decode &#39;
    .trim();
}

export default function AssessmentSubmissionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const instanceId = typeof params.id === "string" ? params.id : undefined;

  const {
    data: submissionResponse,
    isLoading,
    error,
  } = useLearnerExamSubmissionDetail(instanceId, !!instanceId);

  const submissionData = submissionResponse?.data || submissionResponse?.data?.data;

  // Sort questions by order
  const sortedQuestions = useMemo(() => {
    if (!submissionData?.questions) return [];
    return [...submissionData.questions].sort((a, b) => a.order - b.order);
  }, [submissionData?.questions]);

  // Calculate summary values
  const summary = useMemo(() => {
    if (!submissionData) return null;

    const totalQuestions = submissionData.summary?.questionsCount || sortedQuestions.length;
    const totalScore = submissionData.submission?.score || 0;
    const maxMarks = submissionData.summary?.maxMarks || 0;
    const percentage = submissionData.submission?.percentage || 0;
    const grade = calculateGrade(percentage);

    return {
      totalQuestions,
      totalScore,
      maxMarks,
      percentage,
      grade,
    };
  }, [submissionData, sortedQuestions.length]);

  if (isLoading) {
    return (
      <>
        <Header>
          <div className="flex items-center gap-4 w-full">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/exams")}
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <HeaderTitle>Assessment Submission</HeaderTitle>
          </div>
        </Header>
        <div className="p-6">
          <div className="max-w-4xl mx-auto">
            <Skeleton className="h-8 w-64 mb-6" />
            <div className="space-y-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="p-6">
                  <Skeleton className="h-6 w-32 mb-4" />
                  <Skeleton className="h-24 w-full mb-4" />
                  <Skeleton className="h-24 w-full" />
                </Card>
              ))}
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    const errorMessage =
      error.message || "An error occurred while loading the submission.";
    const isNotPracticum = errorMessage.includes("not a practicum") || 
                          errorMessage.includes("400");
    const isNotFound = errorMessage.includes("404") || errorMessage.includes("not found");
    const isForbidden = errorMessage.includes("403") || errorMessage.includes("not own");

    return (
      <>
        <Header>
          <div className="flex items-center gap-4 w-full">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/exams")}
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <HeaderTitle>Assessment Submission</HeaderTitle>
          </div>
        </Header>
        <div className="p-6">
          <div className="max-w-4xl mx-auto">
            <Card className="p-6">
              <div className="flex flex-col items-center justify-center py-12">
                <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {isNotPracticum
                    ? "Submission Type Not Supported"
                    : isNotFound
                    ? "Submission Not Found"
                    : isForbidden
                    ? "Access Denied"
                    : "Failed to Load Submission"}
                </h3>
                <p className="text-sm text-gray-500 mb-4 text-center max-w-sm">
                  {isNotPracticum
                    ? "This endpoint is currently only available for practicum exam submissions."
                    : isNotFound
                    ? "The submission you're looking for doesn't exist."
                    : isForbidden
                    ? "You don't have permission to view this submission."
                    : errorMessage}
                </p>
                <Button onClick={() => router.back()}>Go Back</Button>
              </div>
            </Card>
          </div>
        </div>
      </>
    );
  }

  if (!submissionData) {
    return (
      <>
        <Header>
          <div className="flex items-center gap-4 w-full">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/exams")}
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <HeaderTitle>Assessment Submission</HeaderTitle>
          </div>
        </Header>
        <div className="p-6">
          <div className="max-w-4xl mx-auto">
            <Card className="p-6">
              <div className="flex flex-col items-center justify-center py-12">
                <p className="text-sm text-gray-500">No submission data available.</p>
              </div>
            </Card>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header>
        <div className="flex items-center gap-4 w-full">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/exams")}
            className="text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <HeaderTitle>All Assessments</HeaderTitle>
        </div>
      </Header>
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          {/* Questions and Answers */}
          <Card className="border border-gray-200 rounded-xl bg-white shadow-none mb-6">
            <CardContent className="p-6">
              <div className="space-y-10">
                {sortedQuestions.map((question, index) => {
                  const questionNumber = String(index + 1).padStart(2, "0");
                  const grading = question.grading || submissionData.submission?.grading?.[question.id];

                  return (
                    <div key={question.id} className="space-y-3">
                      <div className="text-sm font-semibold text-gray-900">
                        Question {questionNumber}
                      </div>

                      {/* Question Content */}
                      <div className="rounded-lg px-5 py-4 bg-[#F5F5F5] border border-[#EAEAEA]">
                        <div className="text-gray-700">
                          {question.content 
                            ? stripHtmlTags(String(question.content))
                            : "No question content"}
                        </div>
                      </div>

                      {/* User Answer */}
                      <div className="rounded-lg px-5 py-4 bg-[#F5F5F5] border border-[#EAEAEA]">
                        <div className="text-gray-700">
                          {(() => {
                            let answerText = "";
                            if (typeof question.userAnswer === 'string') {
                              answerText = question.userAnswer;
                            } else if (typeof question.userAnswer === 'object' && question.userAnswer !== null) {
                              answerText = question.userAnswer.answer || "";
                            }
                            
                            return answerText ? stripHtmlTags(answerText) : "No answer provided";
                          })()}
                        </div>
                      </div>

                      {/* Grading Info (if graded) */}
                      {grading && (
                        <div className="rounded-lg px-5 py-4 bg-blue-50 border border-blue-200">
                          <div className="text-sm text-gray-700">
                            <div className="font-medium mb-1">
                              Marks: {grading.awardedMarks} / {grading.maxMarks}
                            </div>
                            {grading.feedback && (
                              <div className="text-gray-600 mt-2">
                                <span className="font-medium">Feedback: </span>
                                {grading.feedback}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Summary Table */}
          {summary && (
            <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-4">
                <div className="grid grid-cols-4 gap-4 text-white">
                  <div>
                    <div className="text-xs font-medium opacity-90 mb-1">Total Question</div>
                    <div className="text-lg font-semibold">{summary.totalQuestions}</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium opacity-90 mb-1">Total Score</div>
                    <div className="text-lg font-semibold">
                      {summary.totalScore}/{summary.maxMarks}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-medium opacity-90 mb-1">Overall Percentage</div>
                    <div className="text-lg font-semibold">{summary.percentage.toFixed(0)}%</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium opacity-90 mb-1">Grade</div>
                    <div className="text-lg font-semibold">{summary.grade}</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

