"use client";

import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/components/ui/color-picker";
import {
  EditorToolbar,
  RichEditor,
  useRichEditor,
} from "@/components/ui/rich-editor";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  ChevronDown,
  ChevronUp,
  Heading,
  Italic,
  List,
  ListOrdered,
  Strikethrough,
  Underline,
} from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { useEditorState } from "@tiptap/react";

interface EditorProps {
  defaultValue?: string;
  onChange?: (html: string) => void;
  value?: string;
}

const alignments = [
  {
    label: "Left",
    value: "left",
    icon: <AlignLeft />,
  },
  {
    label: "Center",
    value: "center",
    icon: <AlignCenter />,
  },

  {
    label: "Right",
    value: "right",
    icon: <AlignRight />,
  },
] as const;

export function ContentEditor({ defaultValue, onChange, value }: EditorProps) {
  const [alignment, setAlignment] = useState<string>("left");
  const [color, setColor] = useState<string>("#1f2937");
  const editor = useRichEditor();
  const editorState = useEditorState({
    editor,
    selector: (ctx) => {
      return {
        isBold: ctx.editor.isActive("bold"),
        isItalic: ctx.editor.isActive("italic"),
        isStrikethrough: ctx.editor.isActive("strikethrough"),
        isUnderline: ctx.editor.isActive("underline"),
        isHeading: ctx.editor.isActive("heading"),
        isList: ctx.editor.isActive("list"),
        isListOrdered: ctx.editor.isActive("listOrdered"),
        isListUnordered: ctx.editor.isActive("listUnordered"),
      };
    },
  });

  return (
    <div className="relative flex flex-col h-full border border-input rounded-lg px-2 py-1">
      <RichEditor
        className="min-h-[calc(100vh-250px)]"
        defaultValue={defaultValue}
        onChange={onChange}
        value={value}
      />
      <EditorToolbar className="self-center sticky bottom-5 mb-2">
        <ToggleGroup type="multiple" className="border">
          <ToggleGroupItem
            value="heading"
            
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 1 }).run()
            }
          >
            <Heading />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="bold"
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <Bold />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="italic"
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <Italic />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="linethough"
            onClick={() => editor.chain().focus().toggleStrike().run()}
          >
            <Strikethrough />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="underline"
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          >
            <Underline />
          </ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup type="multiple" className="border">
          <ToggleGroupItem value="left" onClick={() => editor.chain().focus().setTextAlign("left").run()}>
            <AlignLeft />
          </ToggleGroupItem>
          <ToggleGroupItem value="center" onClick={() => editor.chain().focus().setTextAlign("center").run()}>
            <AlignCenter />
          </ToggleGroupItem>
          <ToggleGroupItem value="right" onClick={() => editor.chain().focus().setTextAlign("right").run()}>
            <AlignRight />
          </ToggleGroupItem>
        </ToggleGroup>
        {/* <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="border rounded-lg h-9">
              {alignments.find((a) => a.value === alignment)?.icon}
              <ChevronUp />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {alignments.map((a) => (
              <DropdownMenuItem
                key={a.value}
                onClick={() => {
                  setAlignment(a.value);
                  editor.chain().focus().setTextAlign(a.value).run()
                }}
              >
                {a.icon}
                {a.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu> */}
        <ToggleGroup type="multiple" className="border">
          <ToggleGroupItem
            value="heading"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <List />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="bold"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered />
          </ToggleGroupItem>
        </ToggleGroup>
      </EditorToolbar>
    </div>
  );
}
