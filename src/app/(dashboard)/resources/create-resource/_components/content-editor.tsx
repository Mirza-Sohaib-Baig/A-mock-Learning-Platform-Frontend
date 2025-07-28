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
import { cn } from "@/lib/utils";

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
        isStrikethrough: ctx.editor.isActive("strike"),
        isUnderline: ctx.editor.isActive("underline"),
        isHeading: ctx.editor.isActive("heading"),
        isBulletList: ctx.editor.isActive("bulletList"),
        isOrderedList: ctx.editor.isActive("orderedList"),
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
            data-state={editorState.isHeading ? "on" : "off"}
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 1 }).run()
            }
          >
            <Heading />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="bold"
            data-state={editorState.isBold ? "on" : "off"}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <Bold />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="italic"
            data-state={editorState.isItalic ? "on" : "off"}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <Italic />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="linethough"
            data-state={editorState.isStrikethrough ? "on" : "off"}
            onClick={() => editor.chain().focus().toggleStrike().run()}
          >
            <Strikethrough />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="underline"
            data-state={editorState.isUnderline ? "on" : "off"}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          >
            <Underline />
          </ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup type="multiple" className="border">
          <ToggleGroupItem 
            value="left" 
            data-state={editor.isActive({ textAlign: 'left' }) ? "on" : "off"}
            onClick={() => editor.chain().focus().setTextAlign("left").run()}
          >
            <AlignLeft />
          </ToggleGroupItem>
          <ToggleGroupItem 
            value="center" 
            data-state={editor.isActive({ textAlign: 'center' }) ? "on" : "off"}
            onClick={() => editor.chain().focus().setTextAlign("center").run()}
          >
            <AlignCenter />
          </ToggleGroupItem>
          <ToggleGroupItem 
            value="right" 
            data-state={editor.isActive({ textAlign: 'right' }) ? "on" : "off"}
            onClick={() => editor.chain().focus().setTextAlign("right").run()}
          >
            <AlignRight />
          </ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup type="multiple" className="border">
          <ToggleGroupItem
            value="bulletList"
            data-state={editorState.isBulletList ? "on" : "off"}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <List />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="orderedList"
            data-state={editorState.isOrderedList ? "on" : "off"}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered />
          </ToggleGroupItem>
        </ToggleGroup>
      </EditorToolbar>
    </div>
  );
}
