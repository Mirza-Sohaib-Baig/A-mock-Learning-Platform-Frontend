import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/components/ui/color-picker";
import { EditorToolbar, RichEditor } from "@/components/ui/rich-editor";
import { Bold, ChevronUp, Heading, Italic, Strikethrough, Underline } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface EditorProps {
  defaultValue?: string;
}

export function Editor({ defaultValue }: EditorProps) {
  return (
    <div className="relative flex flex-col h-full">
      <RichEditor
        className="min-h-[calc(100vh-250px)]"
        defaultValue={defaultValue}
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
