import { ExamType } from "@/types/exam-type";
import { Header, HeaderTitle } from "../../_components/header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { examTabs } from "@/constants/exam-tabs";
import { DetailForm } from "./_components/detail-form";
import { EditorToolbar, RichEditor } from "@/components/ui/rich-editor";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Bold, ChevronUp, Heading, Italic, Strikethrough, Underline } from "lucide-react";
import { ColorPicker } from "@/components/ui/color-picker";

export default async function ExamsPage({
  params,
}: {
  params: Promise<{ type: ExamType }>;
}) {
  const { type } = await params;
  return (
    <>
      <Header>
        <HeaderTitle>Exam {type.replace("-", " ")}</HeaderTitle>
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
          <TabsContent value="exam-details">
            <DetailForm />
          </TabsContent>
          <TabsContent value="assessment" className="h-full">
            <div className="h-full space-y-2">
              <RichEditor
                className="min-h-[calc(100vh-300px)]"
                defaultValue="<h1>Assessment</h1>"
              />
              <div className="flex justify-center">
                <EditorToolbar>
                  <ColorPicker
                    color="#1f2937"
                  >
                    <Button variant='ghost' className="border rounded-lg h-9">
                      <span className="w-3 h-3 bg-slate-800 rounded" />
                      <ChevronUp />
                    </Button>
                  </ColorPicker>
                  <ToggleGroup type="multiple" className="border">
                    <ToggleGroupItem value="heading">
                      <Heading />
                    </ToggleGroupItem>
                    <ToggleGroupItem value="bold">
                      <Bold />
                    </ToggleGroupItem>
                    <ToggleGroupItem value="italic">
                      <Italic />
                    </ToggleGroupItem>
                    <ToggleGroupItem value="linethough">
                      <Strikethrough />
                    </ToggleGroupItem>
                    <ToggleGroupItem value="underline">
                      <Underline />
                    </ToggleGroupItem>
                  </ToggleGroup>
                </EditorToolbar>
              </div>
            </div>
          </TabsContent>
          <TabsContent value="questions">
            <div>Questions</div>
          </TabsContent>
          <TabsContent value="rubrics">
            <div>Rubrics</div>
          </TabsContent>
          <TabsContent value="preview-publish">
            <div>Preview & Publish</div>
          </TabsContent>
        </Tabs>
      </div>
      <footer className="flex justify-between px-6">
        <Button variant="outline" className="w-30">
          Back
        </Button>
        <Button variant="default" className="w-30">
          Next
        </Button>
      </footer>
    </>
  );
}
