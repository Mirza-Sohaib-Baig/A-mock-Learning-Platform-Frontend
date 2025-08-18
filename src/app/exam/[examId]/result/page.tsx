"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useExamResults } from "@/hooks/use-exam-attempt";
import {
  AlertCircle,
  Award,
  CheckCircle,
  Clock,
  Target,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface ExamResultPageProps {
  params: Promise<{ examId: string }>;
}

export default function ExamResultPage({ params }: ExamResultPageProps) {
  const router = useRouter();
  const [instanceId, setInstanceId] = useState<string>("");

  // Resolve params
  useEffect(() => {
    params.then((resolvedParams) => {
      setInstanceId(resolvedParams.examId); // This is actually the instance ID
    });
  }, [params]);

  const {
    data: examResults,
    isLoading,
    error,
    refetch,
  } = useExamResults(instanceId);

  if (!instanceId) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Loading results...</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="text-center space-y-4">
          <Skeleton className="h-12 w-64 mx-auto" />
          <Skeleton className="h-6 w-48 mx-auto" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex justify-between">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !examResults) {
    return (
      <div className="flex flex-col items-center justify-center h-64 max-w-md mx-auto text-center">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Failed to load results
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          {error?.message || "Unable to load the exam results"}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push("/exams")}>
            Back to Exams
          </Button>
          <Button onClick={() => refetch()}>Try Again</Button>
        </div>
      </div>
    );
  }

  const {
    instanceId: resultInstanceId,
    exam,
    result,
    nextActions,
  } = examResults;

  const {
    score,
    percentage,
    passed,
    totalQuestions,
    correctAnswers,
    timeSpent,
    submittedAt,
    feedback,
  } = result;

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const getPassStatus = () => {
    if (passed) {
      return {
        icon: <CheckCircle className="h-8 w-8 text-green-600" />,
        title: "Congratulations! You Passed",
        subtitle: "Well done on completing your exam successfully",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
        textColor: "text-green-800",
      };
    } else {
      return {
        icon: <XCircle className="h-8 w-8 text-red-600" />,
        title: "Exam Not Passed",
        subtitle: "Don't worry, you can try again when available",
        bgColor: "bg-red-50",
        borderColor: "border-red-200",
        textColor: "text-red-800",
      };
    }
  };

  const status = getPassStatus();

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div
        className={`text-center p-6 rounded-lg border ${status.bgColor} ${status.borderColor}`}
      >
        <div className="flex justify-center mb-4">{status.icon}</div>
        <h1 className={`text-2xl font-bold mb-2 ${status.textColor}`}>
          {status.title}
        </h1>
        <p className="text-gray-600">{status.subtitle}</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Final Score</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{percentage.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              {score} out of {totalQuestions} points
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Questions Correct
            </CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{correctAnswers}</div>
            <p className="text-xs text-muted-foreground">
              out of {totalQuestions} questions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Time Spent</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatTime(timeSpent)}</div>
            <p className="text-xs text-muted-foreground">
              Submitted on {new Date(submittedAt).toLocaleDateString()}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Feedback Section */}
      {feedback && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Feedback
              <Badge variant={passed ? "default" : "destructive"}>
                {passed ? "Passed" : "Failed"}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700">{feedback}</p>
          </CardContent>
        </Card>
      )}

      {/* Next Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Next Steps</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span>Can View Answers:</span>
            <Badge
              variant={nextActions.canViewAnswers ? "default" : "secondary"}
            >
              {nextActions.canViewAnswers ? "Yes" : "No"}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span>Can Retake:</span>
            <Badge variant={nextActions.canRetake ? "default" : "secondary"}>
              {nextActions.canRetake ? "Yes" : "No"}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span>Remaining Attempts:</span>
            <Badge variant="outline">{nextActions.remainingAttempts}</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-center gap-4">
        <Button variant="outline" onClick={() => router.push("/exams")}>
          Back to Exams
        </Button>
        <Button onClick={() => window.print()}>Print Results</Button>
      </div>
    </div>
  );
}
