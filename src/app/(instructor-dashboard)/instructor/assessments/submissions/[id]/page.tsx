"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";
import {
  CheckCircle2,
  ClipboardList,
  Clock3,
  Plus,
  Target,
  RotateCcw,
  Save,
} from "lucide-react";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";

type SubmissionStatus = "Graded" | "Pending";

interface SubmissionDetail {
  id: string;
  learnerName: string;
  courseName: string;
  assessmentType: string;
  submittedAt: Date;
  status: SubmissionStatus;
  grade: string;
  durationLabel: string;
  maxMarks: number;
  passingScorePercent: number;
  attemptsLabel: string;
  totalQuestions: number;
  totalScore: string;
  overallPercentage: string;
  questions: Array<{
    number: number;
    prompt: string;
    answer: string;
  }>;
}

function buildQuestions(total: number) {
  const base = [
    {
      prompt: "I feel comfortable offering ideas to my team?",
      answer:
        "Yes, I feel comfortable offering ideas to my team because I like open communication and I believe sharing ideas helps improve the overall workflow and results.",
    },
    {
      prompt: "I feel safe speaking up, even when I disagree?",
      answer:
        "Yes, I feel safe speaking up, even when I disagree, because I believe honest communication leads to better decisions and a healthier team environment.",
    },
    {
      prompt: "I am encouraged to participate in group discussions?",
      answer:
        "Yes, I am encouraged to participate in group discussions because my team values everyone’s input and creates an open, collaborative environment.",
    },
  ];

  return Array.from({ length: total }, (_, idx) => {
    const i = idx % base.length;
    return {
      number: idx + 1,
      prompt: base[i].prompt,
      answer: base[i].answer,
    };
  });
}

const dummySubmissionDetails: Record<string, SubmissionDetail> = {
  "sub-1": {
    id: "sub-1",
    learnerName: "Noah Carter",
    courseName: "Intro to Python",
    assessmentType: "Practicm",
    submittedAt: new Date("2026-01-01T17:00:00"),
    status: "Graded",
    grade: "A+",
    durationLabel: "30 minutes",
    maxMarks: 15,
    passingScorePercent: 70,
    attemptsLabel: "Unlimited",
    totalQuestions: 15,
    totalScore: "100/60",
    overallPercentage: "75%",
    questions: buildQuestions(15),
  },
  "sub-2": {
    id: "sub-2",
    learnerName: "Charlie Kim",
    courseName: "System Design",
    assessmentType: "Proctored",
    submittedAt: new Date("2026-08-04T17:00:00"),
    status: "Pending",
    grade: "-",
    durationLabel: "30 minutes",
    maxMarks: 15,
    passingScorePercent: 70,
    attemptsLabel: "Unlimited",
    totalQuestions: 10,
    totalScore: "-",
    overallPercentage: "-",
    questions: [
      {
        number: 1,
        prompt: "Describe a scalable system design approach for a URL shortener.",
        answer:
          "I would start with clear requirements (QPS, latency, storage, analytics), then design APIs, choose storage (KV store), implement hashing/ID generation, caching, and horizontal scaling with consistent hashing and replication.",
      },
      {
        number: 2,
        prompt: "How would you handle hot keys and cache stampede?",
        answer:
          "Use request coalescing/locks, pre-warming, TTL jitter, and fallback strategies. For hot keys, use caching layers, sharding, and rate limiting.",
      },
    ],
  },
};

export default function LearnerSubmissionViewPage({
  params,
}: {
  params: { id: string };
}) {
  const routeParams = useParams<{ id?: string | string[] }>();
  const routeIdRaw = routeParams?.id;
  const routeId =
    typeof routeIdRaw === "string"
      ? routeIdRaw
      : Array.isArray(routeIdRaw)
        ? routeIdRaw[0]
        : undefined;

  const id = routeId ?? params?.id ?? "sub-1";
  const submission =
    dummySubmissionDetails[id] ?? dummySubmissionDetails["sub-1"] ?? undefined;

  const [activeQuestion, setActiveQuestion] = useState<number>(1);
  const [rubricScores, setRubricScores] = useState<Record<string, number>>({
    understanding: 1,
    implementation: 0,
    standards: 0,
  });
  const [totalScore, setTotalScore] = useState<string>("8");

  const activeQ = useMemo(
    () => submission?.questions.find((q) => q.number === activeQuestion),
    [submission, activeQuestion]
  );

  return (
    <>
      <Header showSupport={false}>
        <div className="flex items-center justify-between w-full">
          <HeaderTitle>
            Submissions
          </HeaderTitle>
        </div>
      </Header>

      {/* Responsive scrolling:
          - Mobile/Tablet: page scrolls
          - Desktop (lg+): fixed viewport, both left/right panels scroll internally */}
      <div className="p-6 min-h-[calc(100dvh-56px)] lg:h-[calc(100dvh-56px)] overflow-auto lg:overflow-hidden flex flex-col gap-6">
        {submission ? (
          <>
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
                          {submission.durationLabel}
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
                          {submission.totalQuestions}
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
                          {submission.maxMarks}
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
                          {submission.passingScorePercent}%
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
                          {submission.attemptsLabel}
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
                        {submission.questions.map((q) => {
                          const isActive = q.number === activeQuestion;
                          return (
                            <div key={q.number} className="space-y-3">
                              <div className="text-sm font-semibold text-gray-900 dark:text-white">
                                {`Question ${String(q.number).padStart(2, "0")}`}
                              </div>

                              <button
                                type="button"
                                onClick={() => setActiveQuestion(q.number)}
                                className={[
                                  "w-full text-left rounded-lg px-5 py-4 transition-colors",
                                  isActive
                                    ? "bg-gradient-to-r from-[#155BE9] to-[#BD23EF] text-white"
                                    : "bg-[#F5F5F5] dark:bg-gray-800 text-gray-900 dark:text-white",
                                ].join(" ")}
                              >
                                {q.prompt}
                              </button>

                              <div
                                className={[
                                  "rounded-lg px-5 py-4 bg-white dark:bg-gray-900",
                                  isActive
                                    ? "border border-[#3B73FF]"
                                    : "border border-[#EAEAEA] dark:border-gray-700",
                                ].join(" ")}
                              >
                                <div className="text-gray-700 dark:text-gray-200">
                                  {q.answer}
                                </div>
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
                        Grading
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-300">
                        Provide a score and feedback for the learner.
                      </div>
                    </div>

                    {/* Desktop: internal scroll; actions stay pinned */}
                    <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6">
                      <div className="text-sm font-semibold text-gray-900 dark:text-white">
                        Rubric Evaluation
                      </div>

                      <div className="space-y-4">
                        {/* Rubric row helper */}
                        {[
                          { key: "understanding", title: "Understanding of Core Concepts", weight: 40 },
                          { key: "implementation", title: "Implementation Quality", weight: 40 },
                          { key: "standards", title: "Code Standards", weight: 20 },
                        ].map((r) => (
                          <div
                            key={r.key}
                            className="border border-gray-200 dark:border-gray-700 rounded-xl p-4"
                          >
                            <div className="flex items-center justify-between mb-3">
                              <div className="text-sm text-gray-900 dark:text-white">
                                {r.title}
                              </div>
                              <div className="text-xs text-gray-400">
                                Weight: {r.weight}%
                              </div>
                            </div>
                            <div className="grid grid-cols-5 gap-2">
                              {[1, 2, 3, 4, 5].map((n) => {
                                const selected = rubricScores[r.key] === n;
                                return (
                                  <button
                                    key={n}
                                    type="button"
                                    onClick={() =>
                                      setRubricScores((prev) => ({ ...prev, [r.key]: n }))
                                    }
                                    className={[
                                      "h-10 rounded-md text-sm border transition-colors",
                                      selected
                                        ? "bg-gradient-to-r from-[#155BE9] to-[#BD23EF] text-white border-transparent"
                                        : "bg-[#F7F7F7] dark:bg-gray-800 text-gray-600 dark:text-gray-200 border-transparent",
                                    ].join(" ")}
                                  >
                                    {n}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2">
                        <div className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                          Total Score
                        </div>
                        <div className="flex items-center gap-3">
                          <Input
                            value={totalScore}
                            onChange={(e) => setTotalScore(e.target.value)}
                            className="h-12 border-[#3B73FF] focus-visible:ring-0 focus-visible:ring-offset-0"
                          />
                          <div className="text-gray-500 dark:text-gray-300 font-medium">
                            / 100
                          </div>
                        </div>
                      </div>

                      <Button
                        className="h-11 w-fit bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Feedback
                      </Button>
                    </div>

                    {/* Bottom actions (matches screenshot) */}
                    <div className="p-6 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-3">
                      <Button className="w-full h-12 bg-gradient-to-r from-[#155BE9] to-[#BD23EF] hover:from-[#155BE9]/90 hover:to-[#BD23EF]/90 text-white">
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Publish Grade
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full h-12 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        Save Draft
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
              </div>
            </div>

            {/* (No footer here — screenshot doesn't show it) */}
          </>
        ) : (
          <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 shadow-none">
            <CardContent className="p-10 text-center text-gray-600 dark:text-gray-300">
              No submission found for id:{" "}
              <span className="font-medium text-gray-900 dark:text-white">
                {id || "(missing)"}
              </span>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}


