"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Award,
  Brain,
  CircleCheckBig,
  CircleDot,
  Clock4,
  FileText,
  RotateCcw,
} from "lucide-react";
import { memo, Suspense, useMemo } from "react";
import { BeginButton } from "./_components/begin-button";
import { OverviewCard } from "./_components/overview-card";

const ExamOverview = memo(() => {
  // Memoized static data to prevent recreation on each render
  const instructions = useMemo(
    () => [
      "Ensure you have a stable internet connection before starting.",
      "Read each question carefully before selecting your answer.",
      "You can navigate between questions using Previous/Next buttons.",
      "Your progress will be saved automatically.",
      "Submit your exam only when you are confident with all answers",
      "You can not retake the exam immediately after submission",
      "There is no negative marking & you need to score at least 70% to pass the exam.",
      "After completing the exam you will have a Performance Report",
    ],
    []
  );

  const examTips = useMemo(
    () => [
      {
        icon: <Clock4 className="size-5 text-indigo-600" />,
        title: "Time management",
        description:
          "Read each question carefully but don't spend too much time on one question. You can always come back to it.",
      },
      {
        icon: <CircleDot className="size-5 text-indigo-600" />,
        title: "Process of Elimination",
        description:
          "Eliminate obviously wrong answers first. This increases your chances of getting the right answer.",
      },
      {
        icon: <Brain className="size-5 text-indigo-600" />,
        title: "Think Logically",
        description:
          "Use your understanding of the concepts rather than trying to memorize everything.",
      },
      {
        icon: <CircleCheckBig className="size-5 text-indigo-600" />,
        title: "Double Check",
        description:
          "Before moving to the next question, review your answer to make sure it makes sense.",
      },
    ],
    []
  );

  const overviewCards = useMemo(
    () => [
      {
        icon: <Clock4 size={28} className="text-muted-foreground" />,
        label: "minutes",
        value: "30",
      },
      {
        icon: <FileText size={28} className="text-muted-foreground" />,
        label: "Questions",
        value: "10",
      },
      {
        icon: <CircleDot size={28} className="text-orange-500" />,
        label: "Max. Marks",
        value: "30",
      },
      {
        icon: <Award size={28} className="text-indigo-500" />,
        label: "Passing Score",
        value: "70%",
      },
    ],
    []
  );

  return (
    <div className="flex flex-col gap-4 px-4 pb-4">
      <h1 className="text-lg font-medium mt-4">Assessment Overview</h1>

      {/* Overview Cards */}
      <div className="grid lg:grid-cols-4 grid-cols-2 gap-4">
        {overviewCards.map((card, index) => (
          <OverviewCard
            key={index}
            icon={card.icon}
            label={card.label}
            value={card.value}
          />
        ))}
      </div>

      {/* Attempts Section */}
      <div className="flex flex-col gap-1 items-center justify-center border rounded-xl p-4">
        <RotateCcw size={30} className="text-blue-500" />
        <h5 className="text-xl font-semibold mt-3">Unlimited</h5>
        <small className="text-sm text-muted-foreground">No. of attempts</small>
      </div>

      {/* Instructions and Tips Section */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <h5 className="text-lg font-medium">Important Instructions</h5>
          <ul className="space-y-4">
            {instructions.map((instruction, index) => (
              <li key={index} className="flex items-start gap-2">
                <div className="w-4 h-4">
                  <CircleCheckBig className="text-green-500 mt-0.5 w-4 h-4" />
                </div>
                <span className="text-muted-foreground">{instruction}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <h5 className="text-lg font-medium">General Exam Tips</h5>
          <ul className="space-y-5">
            {examTips.map((tip, index) => (
              <li key={index} className="flex items-start gap-2">
                <div className="mt-1 rounded-full bg-gradient-faded p-2 text-indigo-600">
                  {tip.icon}
                </div>
                <div className="space-y-1">
                  <p className="font-medium">{tip.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {tip.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Actions */}
      <Separator />
      <div className="flex items-center justify-between">
        <Button size="lg" variant="outline">
          Cancel
        </Button>
        <Suspense fallback={<Button size="lg" disabled>Loading...</Button>}>
          <BeginButton courseName="Advanced React Course" />
        </Suspense>
      </div>
    </div>
  );
});

ExamOverview.displayName = "ExamOverview";

export default ExamOverview;
