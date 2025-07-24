import { Header } from "@/app/(dashboard)/_components/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  FileText,
  MessageSquareMore,
  Share2,
  Upload,
  VideoIcon,
} from "lucide-react";
import { TextEditor } from "../_components/text-editor";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function CourseContentPage() {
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
        <Tabs className="col-span-3" defaultValue="lesson">
          <TabsList className="rounded">
            <TabsTrigger className="text-xs h-8 w-30 rounded" value="lesson">
              Lesson Editor
            </TabsTrigger>
            <TabsTrigger
              className="text-xs h-8 w-30 rounded"
              value="assignments"
            >
              Assignments
            </TabsTrigger>
            <TabsTrigger className="text-xs h-8 w-30 rounded" value="exam">
              Exam
            </TabsTrigger>
          </TabsList>
          <TabsContent value="lesson">
            <form className="space-y-4 my-4 pl-2">
              <div className="space-y-3">
                <Label>Lesson Title</Label>
                <Input placeholder="Why Python?" className="max-w-sm" />
              </div>
              <div className="space-y-3">
                <Label>Upload Content</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full text-left justify-start h-14 shadow-none rounded-lg"
                    size="lg"
                  >
                    <VideoIcon />
                    <span>Video</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full text-left justify-start h-14 shadow-none rounded-lg"
                    size="lg"
                  >
                    <FileText />
                    <span>Text/Markdown</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full text-left justify-start h-14 shadow-none rounded-lg"
                    size="lg"
                  >
                    <Upload />
                    <span>File Upload</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full text-left justify-start h-14 shadow-none rounded-lg"
                    size="lg"
                  >
                    <MessageSquareMore />
                    <span>Interactive</span>
                  </Button>
                </div>
                <div className="space-y-3">
                  <Label>Lesson Content</Label>
                  <TextEditor defaultValue="<p>Python is a versatile programming language that is widely used for data analysis, machine learning, and web development.</p>" />
                </div>
              </div>
            </form>
          </TabsContent>
          <TabsContent value="assignments">Assignments tab</TabsContent>
          <TabsContent value="exam">Exam tab</TabsContent>
        </Tabs>
        <div className="col-span-2 flex gap-3 justify-end">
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
        <Button variant="outline" className="w-30">
          Back
        </Button>
        <Button className="w-30">Next</Button>
      </div>
    </div>
  );
}
