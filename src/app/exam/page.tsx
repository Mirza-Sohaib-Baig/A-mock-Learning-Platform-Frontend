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
import { BeginButton } from "./_components/begin-button";
import { OverviewCard } from "./_components/overview-card";

const instructions = [
  "Ensure you have a stable internet connection before starting.",
  "Read each question carefully before selecting your answer.",
  "You can navigate between questions using Previous/Next buttons.",
  "Your progress will be saved automatically.",
  "Submit your exam only when you are confident with all answers",
  "You can not retake the exam immediately after submission",
  "There is no negative marking & you need to score at least 70% to pass the exam.",
  "After completing the exam you will have a Performance Report",
];

export default function ExamPage() {
  return (
    <div className="flex flex-col gap-4 max-w-5xl mx-auto px-4 pb-4">
      <h1 className="text-lg font-medium mt-4">Assessment Overview</h1>
      <div className="grid lg:grid-cols-4 grid-cols-2 gap-4">
        <OverviewCard
          icon={<Clock4 size={28} className="text-muted-foreground" />}
          label="minutes"
          value="30"
        />
        <OverviewCard
          icon={<FileText size={28} className="text-muted-foreground" />}
          label="Questions"
          value="10"
        />
        <OverviewCard
          icon={<CircleDot size={28} className="text-orange-500" />}
          label="Max. Marks"
          value="30"
        />
        <OverviewCard
          icon={<Award size={28} className="text-indigo-500" />}
          label="Passing Score"
          value="70%"
        />
      </div>
      {/* no of attempts section */}
      <div className="flex flex-col gap-1 items-center justify-center border rounded-xl p-4">
        <RotateCcw size={30} className="text-blue-500" />
        <h5 className="text-xl font-semibold mt-3">Unlimited</h5>
        <small className="text-sm text-muted-foreground">No. of attempts</small>
      </div>
      {/* instructions section */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <h5 className="text-lg font-medium">Important Instructions</h5>
          <ul className="space-y-4">
            {instructions.map((instruction) => (
              <li key={instruction} className="flex items-start gap-2">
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
            <li className="flex items-start gap-2">
              <div className="mt-1 rounded-full bg-gradient-faded p-2 text-indigo-600">
                <Clock4 className="size-5 text-indigo-600" />
              </div>
              <div className="space-y-1">
                <p className="font-medium">Time management</p>
                <p className="text-xs text-muted-foreground">
                  Read each question carefully but don&apos;t spend too much
                  time on one question. You can always come back to it.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <div className="mt-1 rounded-full bg-gradient-faded p-2 text-indigo-600">
                <CircleDot className="size-5 text-indigo-600" />
              </div>
              <div className="space-y-1">
                <p className="font-medium">Process of Elimination</p>
                <p className="text-xs text-muted-foreground">
                  Eliminate obviously wrong answers first. This increases your
                  chances of getting the right answer.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <div className="mt-1 rounded-full bg-gradient-faded p-2 text-indigo-600">
                <Brain className="size-5 text-indigo-600" />
              </div>
              <div className="space-y-1">
                <p className="font-medium">Think Logically</p>
                <p className="text-xs text-muted-foreground">
                  Use your understanding of the concepts rather than trying to
                  memorize everything.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <div className="mt-1 rounded-full bg-gradient-faded p-2 text-indigo-600">
                <CircleCheckBig className="size-5 text-indigo-600" />
              </div>
              <div className="space-y-1">
                <p className="font-medium">Double Check</p>
                <p className="text-xs text-muted-foreground">
                  Before moving to the next question, review your answer to make
                  sure it makes sense.
                </p>
              </div>
            </li>
          </ul>
        </div>
      </div>
      {/* actions */}
      <Separator />
      <div className="flex items-center justify-between">
        <Button size="lg" variant="outline">
          Cancel
        </Button>
        <BeginButton courseName="Advanced React Course" />
      </div>
    </div>
  );
}
