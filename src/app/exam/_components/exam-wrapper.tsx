"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  useAnsweredCount,
  useExamState,
  useProgress,
} from "@/hooks/use-exam-state";
import { useTimer } from "@/hooks/use-timer";
import { Clock } from "lucide-react";
import { useSearchParams } from "next/navigation";
import React, { memo, useMemo } from "react";
import { useExamTitle } from "./exam-title-context";

interface ExamHeaderProps {
  courseName: string | null;
  examId: string | null;
  begin: string | null;
  answered: number;
  total: number;
  progress: number;
  formattedTime: string;
  nearEnd: boolean;
  examTitle?: string; // Added exam title prop
}

const ExamHeader = memo<ExamHeaderProps>(
  ({
    courseName,
    examId,
    begin,
    answered,
    total,
    formattedTime,
    nearEnd,
    examTitle,
  }) => {
    const displayName = useMemo(() => {
      // Prioritize examTitle, then courseName, then fallback to examId or "Exam"
      return examTitle || courseName || examId?.replace(/-/g, " ") || "Exam";
    }, [examTitle, courseName, examId]);

    if (!begin) {
      return (
        <HeaderTitle className="text-xl capitalize">{displayName}</HeaderTitle>
      );
    }

    return (
      <>
        <HeaderTitle className="text-xl capitalize">{displayName}</HeaderTitle>
        <div className="flex items-center gap-2">
          <Clock size={18} className="text-muted-foreground" />
          <p className={`text-base font-mono ${nearEnd ? "text-red-600" : ""}`}>
            {formattedTime}
          </p>
          {nearEnd && (
            <Badge variant="destructive" className="rounded-full">
              Time Running Low!
            </Badge>
          )}
          <Badge variant="outline" className="rounded-full">
            {answered}/{total} Answered
          </Badge>
        </div>
      </>
    );
  }
);

ExamHeader.displayName = "ExamHeader";

interface ExamProgressProps {
  answered: number;
  total: number;
  progress: number;
}

const ExamProgress = memo<ExamProgressProps>(
  ({ answered, total, progress }) => (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Question {answered} of {total}
        </span>
        <span>{progress.toFixed(1)}% Complete</span>
      </div>
      <Progress value={progress} />
    </div>
  )
);

ExamProgress.displayName = "ExamProgress";

export const ExamWrapper = memo<{ children: React.ReactNode }>(
  ({ children }) => {
    const searchParams = useSearchParams();
    const examId = searchParams.get("examId");
    const courseName = searchParams.get("course");
    const begin = searchParams.get("begin");
    const { examTitle } = useExamTitle();

    // Memoize timer configuration to prevent unnecessary re-renders
    const timerConfig = useMemo(
      () => ({
        time: 30,
        autoStart: true,
        onTimeEnd: () => {
          console.log("Time's up!");
        },
        updateInterval: 1000, // Update every second for better performance
      }),
      []
    );

    const { formattedTime, nearEnd } = useTimer(timerConfig);

    const answered = useAnsweredCount();
    const progress = useProgress();
    const { questions } = useExamState();
    const total = questions.length;

    return (
      <React.Fragment>
        <Header showThemeToggle={false} showProfile={false}>
          <div className="max-w-7xl w-full mx-auto my-1 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <ExamHeader
                courseName={courseName}
                examId={examId}
                begin={begin}
                answered={answered}
                total={total}
                progress={progress}
                formattedTime={formattedTime}
                nearEnd={nearEnd}
                examTitle={examTitle || undefined}
              />
            </div>
            {begin && (
              <ExamProgress
                answered={answered}
                total={total}
                progress={progress}
              />
            )}
          </div>
        </Header>
        <div className="container mx-auto">{children}</div>
      </React.Fragment>
    );
  }
);

ExamWrapper.displayName = "ExamWrapper";
