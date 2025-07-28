import React from "react";
import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/components/ui/color-picker";
import { EditorToolbar, RichEditor } from "@/components/ui/rich-editor";
import { Bold, ChevronUp, Heading, Italic, Strikethrough, Underline } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface EditorProps {
  defaultValue?: string;
  onSubmit?: (content: string) => void;
  isLoading?: boolean;
  editorRef?: React.RefObject<{ submit: () => void } | null>;
}

export function Editor({ defaultValue, onSubmit, isLoading, editorRef }: EditorProps) {
  const [content, setContent] = React.useState(defaultValue || "");

  const handleContentChange = (newContent: string) => {
    setContent(newContent);
  };

  const handleSubmit = () => {
    console.log("Editor handleSubmit called with content:", content);
    if (onSubmit) {
      onSubmit(content || defaultValue || "");
    }
  };

  // Expose submit method via ref
  React.useImperativeHandle(editorRef, () => ({
    submit: handleSubmit
  }));

  return (
    <div className="relative flex flex-col h-full">
      {isLoading && (
        <div className="absolute top-2 right-2 z-10 bg-blue-100 text-blue-800 px-3 py-1 rounded-md text-sm font-medium">
          Saving...
        </div>
      )}
      <RichEditor
        className="min-h-[calc(100vh-250px)]"
        defaultValue={defaultValue}
        onChange={handleContentChange}
      />
      <EditorToolbar className="self-center sticky bottom-5">
        <ColorPicker color="#1f2937">
          <Button variant="ghost" className="border rounded-lg h-9">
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
  );
}
