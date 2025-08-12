"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { CircleCheckBig, Home, MessageSquare, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ResultPage() {
  const router = useRouter();

  const handleRetakeExam = () => {
    // Redirect back to exam
    router.push(`/exam?examId=advanced-python`);
  };

  const handleGoHome = () => {
    // Reset exam state when going home
    router.push("/home");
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
          <h3 className="text-5xl font-semibold text-green-600">87.5%</h3>
          <p className="text-sm text-muted-foreground text-center">
            To pass you need at least 80%. We keep your highest score.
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
            <p className="text-sm font-medium">10</p>
            <p className="text-sm text-muted-foreground">Percentage:</p>
            <p className="text-sm font-medium text-right">87.5%</p>
            {/* second row */}
            <p className="text-sm text-muted-foreground">Correct Answers:</p>
            <p className="text-sm font-medium">13</p>
            <p className="text-sm text-muted-foreground">Result:</p>
            <p className="text-sm font-medium text-right">
              <Badge className="bg-green-500 text-white rounded-full">
                Passed
              </Badge>
            </p>
            {/* third row */}
            <p className="text-sm text-muted-foreground">Total Marks:</p>
            <p className="text-sm font-medium">15</p>
            <p className="text-sm text-muted-foreground">Passing Score:</p>
            <p className="text-sm font-medium text-right">80%</p>
            {/* fourth row */}
            <p className="text-sm text-muted-foreground">Obtained Marks:</p>
            <p className="text-sm font-medium">13</p>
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
