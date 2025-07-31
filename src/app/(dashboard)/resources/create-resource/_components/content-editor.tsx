"use client";

import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/components/ui/color-picker";
import {
  EditorToolbar,
  RichEditor,
  RichEditorToolbar,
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
      <RichEditorToolbar />
    </div>
  );
}
