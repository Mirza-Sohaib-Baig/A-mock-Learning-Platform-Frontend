"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useExamState } from "@/hooks/use-exam-state";
import { BarChart3, CheckCircle, Home, RefreshCw, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo } from "react";

export default function ResultPage() {
  const router = useRouter();
  const {
    questions,
    courseName,
    examId,
    startTime,
    endTime,
    examCompleted,
    resetExam,
  } = useExamState();

  // Calculate results
  const results = useMemo(() => {
    if (!questions.length) return null;

    const totalQuestions = questions.length;
    const answeredQuestions = questions.filter((q) => q.isAnswered);
    const correctAnswers = answeredQuestions.filter((q) => {
      // Mock correct answers - in production this would come from the backend
      const correctAnswersMap: Record<string, string> = {
        a1: "list = [1, 2, 3]",
        a2: "def",
        a3: "8",
        a4: "append()",
      };
      return q.answer === correctAnswersMap[q.id];
    });

    const totalMarks = questions.reduce((sum, q) => sum + q.marks, 0);
    const earnedMarks = correctAnswers.reduce((sum, q) => sum + q.marks, 0);
    const score = totalMarks > 0 ? (earnedMarks / totalMarks) * 100 : 0;
    const isPassed = score >= 70;

    // Calculate time taken
    const timeTaken =
      startTime && endTime
        ? Math.round((endTime.getTime() - startTime.getTime()) / 1000 / 60)
        : 0;

    return {
      totalQuestions,
      answeredQuestions: answeredQuestions.length,
      correctAnswers: correctAnswers.length,
      totalMarks,
      earnedMarks,
      score: Math.round(score),
      isPassed,
      timeTaken,
      accuracy:
        totalQuestions > 0
          ? Math.round((correctAnswers.length / totalQuestions) * 100)
          : 0,
    };
  }, [questions, startTime, endTime]);

  // Redirect if exam is not completed
  if (!examCompleted) {
    router.push("/exam");
    return null;
  }

  if (!results) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Loading results...</p>
      </div>
    );
  }

  const handleRetakeExam = () => {
    // Reset exam state
    resetExam();

    // Redirect back to exam
    router.push(`/exam/${examId}`);
  };

  const handleGoHome = () => {
    // Reset exam state when going home
    resetExam();
    router.push("/dashboard");
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Exam Results</h1>
        <p className="text-muted-foreground">
          {courseName || "Course"} - {examId}
        </p>
      </div>

      {/* Result Summary Card */}
      <Card className="border-2">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            {results.isPassed ? (
              <CheckCircle className="w-16 h-16 text-green-500" />
            ) : (
              <XCircle className="w-16 h-16 text-red-500" />
            )}
          </div>
          <CardTitle className="text-2xl">
            {results.isPassed ? "Congratulations! You Passed!" : "Exam Failed"}
          </CardTitle>
          <div className="flex justify-center mt-2">
            <Badge
              variant={results.isPassed ? "default" : "destructive"}
              className="text-lg px-4 py-2"
            >
              Score: {results.score}%
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Score Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Overall Score</span>
              <span>{results.score}%</span>
            </div>
            <Progress value={results.score} className="h-3" />
            <div className="text-center text-sm text-muted-foreground">
              Passing Score: 70%
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {results.totalQuestions}
              </div>
              <div className="text-sm text-muted-foreground">
                Total Questions
              </div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {results.correctAnswers}
              </div>
              <div className="text-sm text-muted-foreground">
                Correct Answers
              </div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {results.accuracy}%
              </div>
              <div className="text-sm text-muted-foreground">Accuracy</div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {results.timeTaken}m
              </div>
              <div className="text-sm text-muted-foreground">Time Taken</div>
            </div>
          </div>

          {/* Marks Breakdown */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Marks Earned</span>
              <span>
                {results.earnedMarks} / {results.totalMarks}
              </span>
            </div>
            <Progress
              value={(results.earnedMarks / results.totalMarks) * 100}
              className="h-2"
            />
          </div>
        </CardContent>
      </Card>

      {/* Detailed Results */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Question Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {questions.map((question, index) => {
              const isCorrect =
                question.answer ===
                (() => {
                  const correctAnswersMap: Record<string, string> = {
                    a1: "list = [1, 2, 3]",
                    a2: "def",
                    a3: "8",
                    a4: "append()",
                  };
                  return correctAnswersMap[question.id];
                })();

              return (
                <div
                  key={question.id}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    isCorrect
                      ? "bg-green-50 border-green-200"
                      : "bg-red-50 border-red-200"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center ${
                        isCorrect
                          ? "bg-green-500 text-white"
                          : "bg-red-500 text-white"
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : (
                        <XCircle className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <div className="font-medium">Question {index + 1}</div>
                      <div className="text-sm text-muted-foreground">
                        {question.question}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">
                      {isCorrect ? question.marks : 0} / {question.marks}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {question.marks} mark{question.marks !== 1 ? "s" : ""}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button
          onClick={handleRetakeExam}
          variant="outline"
          className="flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Retake Exam
        </Button>
        <Button onClick={handleGoHome} className="flex items-center gap-2">
          <Home className="w-4 h-4" />
          Go to Dashboard
        </Button>
      </div>
    </div>
  );
}
