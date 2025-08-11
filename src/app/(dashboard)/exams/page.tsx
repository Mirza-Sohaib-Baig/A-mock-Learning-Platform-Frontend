import { Header, HeaderTitle } from "@/components/header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Brain, CircleCheck, CircleDot, Clock4 } from "lucide-react";
import React from "react";
import { ExamCard } from "./_components/exam-card";
import { ExamPastTable } from "./_components/exam-past-table";
import { ExamTips, ExamTipsItem } from "./_components/exam-tips";
import { TabContentWrapper } from "./_components/tab-content-wrapper";

export default function ExamsPage() {
  return (
    <React.Fragment>
      <Header>
        <HeaderTitle>Exams</HeaderTitle>
      </Header>

      <div className="grid grid-cols-6 px-8 gap-4 min-h-[calc(100vh-3.4rem)]">
        <div className="lg:col-span-4 col-span-6 pt-5 pb-3">
          <Tabs defaultValue="Upcoming">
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
              <TabContentWrapper tabName="Upcoming">
                <ExamCard
                  courseTitle="Database design principles"
                  examTitle="Entity relationship diagram"
                  date="May 15, 2024"
                  time="10:10 AM"
                  questions={50}
                  instructions={[
                    "Valid photo ID",
                    "Webcam",
                    "1 Monitor (Disconnect additional)",
                  ]}
                />
                <ExamCard
                  courseTitle="Database design principles"
                  examTitle="Entity relationship diagram"
                  date="May 15, 2024"
                  time="10:10 AM"
                  questions={50}
                  instructions={[
                    "Valid photo ID",
                    "Webcam",
                    "1 Monitor (Disconnect additional)",
                  ]}
                />
              </TabContentWrapper>
            </TabsContent>
            <TabsContent value="Past">
              <TabContentWrapper tabName="Past">
                <ExamPastTable />
              </TabContentWrapper>
            </TabsContent>
          </Tabs>
        </div>
        <div className="lg:col-span-2 col-span-6 lg:border-l border-input lg:px-4 pt-5">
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
