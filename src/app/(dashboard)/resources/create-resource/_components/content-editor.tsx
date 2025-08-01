"use client";

import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/components/ui/color-picker";
import {
  EditorToolbar,
  RichEditor,
  RichEditorToolbar,
  RichEditorProvider,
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
  const handleChange = (html: string) => {
    if (onChange) {
      onChange(html);
    }
  };

  return (
    <RichEditorProvider immediatelyRender>
      <div className="relative flex flex-col h-full border border-input rounded-lg px-2 py-1 rich-editor">
        <RichEditor
          className="min-h-[400px] max-h-[600px] overflow-auto resize-none prose prose-sm max-w-none"
          defaultValue={defaultValue}
          onChange={handleChange}
          value={value}
        />
        <RichEditorToolbar />
      </div>
    </RichEditorProvider>
  );
}
