"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Brain, CircleCheck, CircleDot, Clock4 } from "lucide-react";
import React, { useState } from "react";
import { ExamPastTable } from "./_components/exam-past-table";
import { ExamTips, ExamTipsItem } from "./_components/exam-tips";
import { TabContentWrapper } from "./_components/tab-content-wrapper";
import { UpcomingExams } from "./_components/upcomming-exams";

export default function ExamsPage() {
  const [activeTab, setActiveTab] = useState("Upcoming");

  return (
    <React.Fragment>
      <Header>
        <HeaderTitle>Exams</HeaderTitle>
      </Header>

      <div className="grid grid-cols-6 px-8 gap-4 min-h-[calc(100vh-3.4rem)]">
        <div
          className={cn("lg:col-span-4 col-span-6 pt-5 pb-3", {
            "lg:col-span-6": activeTab === "Past",
          })}
        >
          <Tabs defaultValue="Upcoming" onValueChange={setActiveTab}>
            <TabsList className="w-full h-11 rounded-sm justify-start">
              <TabsTrigger
                value="Upcoming"
                className="h-9 flex-initial rounded px-4 data-[state=active]:shadow-none"
              >
                Upcoming
              </TabsTrigger>
              <TabsTrigger
                value="Past"
                className="h-9 flex-initial rounded px-4 data-[state=active]:shadow-none"
              >
                Past
              </TabsTrigger>
            </TabsList>
            <TabsContent value="Upcoming">
              <UpcomingExams />
            </TabsContent>
            <TabsContent value="Past">
              <TabContentWrapper tabName="Past">
                <ExamPastTable />
              </TabContentWrapper>
            </TabsContent>
          </Tabs>
        </div>
        <div
          className={cn(
            "lg:col-span-2 col-span-6 lg:border-l border-input lg:px-4 pt-5",
            {
              hidden: activeTab === "Past",
            }
          )}
        >
          <h4 className="text-lg font-semibold mb-2">General Exam Tips</h4>
          <ExamTips>
            <ExamTipsItem
              title="Time management"
              description="Read each question carefully but don't spend too much time on one question. You can always come back to it."
              icon={<Clock4 className="size-5 text-indigo-600" />}
            />
            <ExamTipsItem
              title="Process of Elimination"
              description="Eliminate obviously wrong answers first. This increases your chances of getting the right answer."
              icon={<CircleDot className="size-5 text-indigo-600" />}
            />
            <ExamTipsItem
              title="Think Logically"
              description="Use your understanding of the concepts rather than trying to memorize everything."
              icon={<Brain className="size-5 text-indigo-600" />}
            />
            <ExamTipsItem
              title="Double Check"
              description="Before moving to the next question, review your answer to make sure it makes sense."
              icon={<CircleCheck className="size-5 text-indigo-600" />}
            />
          </ExamTips>
        </div>
      </div>
    </React.Fragment>
  );
}
