import { Button } from "@/components/ui/button";
import { TextEditor } from "./text-editor";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { FileText, Upload, VideoIcon } from "lucide-react";

export function LessonEditor() {
  return             <form className="space-y-4 my-4 pl-2">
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
        className="w-full col-span-2 text-center justify-center h-14 shadow-none rounded-lg"
        size="lg"
      >
        <Upload />
        <span>File Upload</span>
      </Button>
    </div>
    <div className="space-y-3">
      <Label>Lesson Content</Label>
      <TextEditor defaultValue="<p>Python is a versatile programming language that is widely used for data analysis, machine learning, and web development.</p>" />
    </div>
  </div>
</form>;
}