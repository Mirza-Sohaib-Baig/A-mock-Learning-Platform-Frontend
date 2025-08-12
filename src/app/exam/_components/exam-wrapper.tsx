"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useExamState } from "@/hooks/use-exam-state";
import { useTimer } from "@/hooks/use-timer";
import { Clock } from "lucide-react";
import { useSearchParams } from "next/navigation";
import React from "react";

export function ExamWrapper({ children }: { children: React.ReactNode }) {
  const searchParams = useSearchParams();
  const examId = searchParams.get("examId");
  const courseName = searchParams.get("course");
  const begin = searchParams.get("begin");
  const { formattedTime, nearEnd } = useTimer({
    time: 30,
    autoStart: true,
    onTimeEnd: () => {
      console.log("Time's up!");
    },
  });

  const { questions } = useExamState();
  const progress =
    (questions.filter((q) => q.isAnswered).length / questions.length) * 100;
  const answered = questions.filter((q) => q.isAnswered).length;
  const total = questions.length;

  return (
    <React.Fragment>
      <Header showThemeToggle={false} showProfile={false}>
        <div className="max-w-7xl w-full mx-auto my-1 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <HeaderTitle className="text-xl capitalize">
              {courseName || examId?.replace(/-/g, " ")}
            </HeaderTitle>
            {begin && (
              <div className="flex items-center gap-2">
                <Clock size={18} className="text-muted-foreground" />
                <p
                  className={`text-base font-mono ${
                    nearEnd ? "text-red-600" : ""
                  }`}
                >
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
            )}
          </div>
          {begin && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  Question {answered} of {total}
                </span>
                <span>{progress}% Complete</span>
              </div>
              <Progress value={progress} />
            </div>
          )}
        </div>
      </Header>
      <div className="max-w-5xl w-full mx-auto">{children}</div>
    </React.Fragment>
  );
}
