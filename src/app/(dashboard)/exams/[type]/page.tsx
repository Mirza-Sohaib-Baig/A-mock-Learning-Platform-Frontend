"use client";

import { ExamType } from "@/types/exam-type";
import { Header, HeaderTitle } from "../../_components/header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { examTabs } from "@/constants/exam-tabs";
import { DetailForm } from "./_components/detail-form";
import { Button } from "@/components/ui/button";
import { Editor } from "./_components/editor";
import Preview from "./_components/preview";

export default async function ExamsPage({
  params,
}: {
  params: Promise<{ type: ExamType }>;
}) {
  const { type } = await params;
  return (
    <>
      <Header>
        <HeaderTitle>Exam</HeaderTitle>
      </Header>
      <div className="px-6 py-4 max-w-5xl">
        <Tabs defaultValue={examTabs[type][0].value}>
          <TabsList className="h-10">
            {examTabs[type].map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="text-xs rounded h-8 min-w-30 px-6"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="exam-details" className="h-full">
            <DetailForm />
          </TabsContent>
          <TabsContent value="assessment" className="h-full">
            <Editor defaultValue="<h1>Assessment</h1>" />
          </TabsContent>
          <TabsContent value="questions" className="h-full">
            <div>Questions</div>
          </TabsContent>
          <TabsContent value="rubrics" className="h-full">
            <Editor defaultValue="<h1>Rubrics</h1>" />
          </TabsContent>
          <TabsContent value="preview-publish" className="h-full">
            <Preview />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
