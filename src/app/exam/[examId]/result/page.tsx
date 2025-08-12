"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { useExamState } from "@/hooks/use-exam-state";
import { CircleCheckBig, Home, MessageSquare, RefreshCw } from "lucide-react";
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

    // For now, we'll use mock scoring since we don't have backend validation
    // In production, this would come from the backend
    const correctAnswers = answeredQuestions.filter((q) => {
      if (q.type === "multiple-choice") {
        // Mock correct answers for multiple choice
        const correctAnswersMap: Record<string, string> = {
          a1: "list = [1, 2, 3]",
          a3: "8",
        };
        return q.answer === correctAnswersMap[q.id];
      } else if (q.type === "text" || q.type === "essay" || q.type === "code") {
        // For text-based questions, consider them correct if they have content
        // In production, this would be evaluated by teachers or AI
        return q.answer && q.answer.toString().length > 10;
      }
      return false;
    });

    const totalMarks = questions.reduce((sum, q) => sum + q.marks, 0);
    const earnedMarks = correctAnswers.reduce((sum, q) => sum + q.marks, 0);
    const score = totalMarks > 0 ? (earnedMarks / totalMarks) * 100 : 0;
    const isPassed = score >= 70;

    return {
      totalQuestions,
      answeredQuestions: answeredQuestions.length,
      correctAnswers: correctAnswers.length,
      totalMarks,
      earnedMarks,
      score: Math.round(score),
      isPassed,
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
      {/* result card */}
      <Card className="shadow-none bg-green-50 border-green-100">
        <CardContent className="flex flex-col items-center justify-center gap-4">
          <CircleCheckBig size={50} className="text-green-500" />
          <h4 className="text-2xl font-semibold">
            You have Successfully Passed!
          </h4>
          <div className="flex justify-between items-center max-w-sm w-full">
            <div className="flex flex-col items-center justify-center">
              <p className="text-xs text-muted-foreground">Submitted</p>
              <h5 className="text-xs font-medium">Jun 12, 10:55 AM PDT</h5>
            </div>
            <div className="flex flex-col items-center justify-center">
              <p className="text-xs text-muted-foreground">Attempts</p>
              <h5 className="text-xs font-medium">Unlimited</h5>
            </div>
          </div>
          <h3 className="text-5xl font-semibold text-green-600">
            {results.score}%
          </h3>
          <p className="text-sm text-muted-foreground text-center">
            To pass you need at least 70%. We keep your highest score.
          </p>
          <div className="flex lg:flex-row flex-col gap-3">
            <Button onClick={handleRetakeExam} variant="outline">
              <RefreshCw className="w-4 h-4" />
              Retake
            </Button>
            <Button variant="outline">
              <MessageSquare className="w-4 h-4" />
              View feedback
            </Button>
            <Button>Share Achievement</Button>
          </div>
        </CardContent>
      </Card>
      {/* Summary Card */}
      <Card className="shadow-none">
        <CardContent className="space-y-4">
          <h4 className="text-2xl font-semibold">Exam Summary</h4>
          <div className="grid grid-cols-4 border-b gap-4 pb-4">
            {/* first row */}
            <p className="text-sm text-muted-foreground">Total Questions:</p>
            <p className="text-sm font-medium">{results.totalQuestions}</p>
            <p className="text-sm text-muted-foreground">Percentage:</p>
            <p className="text-sm font-medium text-right">{results.score}%</p>
            {/* second row */}
            <p className="text-sm text-muted-foreground">Correct Answers:</p>
            <p className="text-sm font-medium">{results.correctAnswers}</p>
            <p className="text-sm text-muted-foreground">Result:</p>
            <p className="text-sm font-medium text-right">
              <Badge className="bg-green-500 text-white rounded-full">
                Passed
              </Badge>
            </p>
            {/* third row */}
            <p className="text-sm text-muted-foreground">Total Marks:</p>
            <p className="text-sm font-medium">{results.totalMarks}</p>
            <p className="text-sm text-muted-foreground">Passing Score:</p>
            <p className="text-sm font-medium text-right">70%</p>
            {/* fourth row */}
            <p className="text-sm text-muted-foreground">Obtained Marks:</p>
            <p className="text-sm font-medium">{results.earnedMarks}</p>
            <p className="text-sm text-muted-foreground">Attempts left:</p>
            <p className="text-sm font-medium text-right">Unlimited</p>
          </div>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button size="lg" variant="outline" onClick={handleGoHome}>
            <Home />
            Go to Dashboard
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
