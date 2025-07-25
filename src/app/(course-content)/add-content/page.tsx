"use client";

import { Header } from "@/app/(dashboard)/_components/header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Share2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LessonEditor } from "../_components/lesson-editor";
import { ExamContent } from "../_components/exam-content";
import { useRouter } from "next/navigation";

export default function CourseContentPage() {
  const router = useRouter();

  return (
    <div className="h-full">
      <Header>
        <div>
          <h5 className="font-semibold text-base text-black">
            Python Data Analysis
          </h5>
        </div>
      </Header>
      <div className="grid grid-cols-5 px-4 py-6 h-[calc(100vh-120px)]">
        <Tabs className="col-span-4" defaultValue="lesson">
          <TabsList className="rounded">
            <TabsTrigger className="text-xs h-8 w-30 rounded" value="lesson">
              Lesson Editor
            </TabsTrigger>
            <TabsTrigger className="text-xs h-8 w-30 rounded" value="exam">
              Exam
            </TabsTrigger>
          </TabsList>
          <TabsContent value="lesson">
            <LessonEditor />
          </TabsContent>
          <TabsContent value="assignments">Assignments tab</TabsContent>
          <TabsContent value="exam">
            <ExamContent />
          </TabsContent>
        </Tabs>
        <div className="flex gap-3 justify-end">
          <Select defaultValue="self-paced">
            <SelectTrigger size="sm">
              <SelectValue placeholder="Self-paced" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="self-paced">Self-paced</SelectItem>
              <SelectItem value="instructor-led">Instructor-led</SelectItem>
              <SelectItem value="cohort">Cohort</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">Save Draft</Button>
          <Button variant="secondary">
            <Share2 /> Share
          </Button>
        </div>
      </div>
      <div className="flex justify-between px-6 py-2 sticky bottom-0 bg-white">
        <Button variant="outline" className="w-30" onClick={() => router.back()}>
          Back
        </Button>
        <Button className="w-30">Next</Button>
      </div>
    </div>
  );
}
