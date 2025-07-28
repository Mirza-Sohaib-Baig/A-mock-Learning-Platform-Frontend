'use client';

import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/components/ui/color-picker";
import { EditorToolbar, RichEditor } from "@/components/ui/rich-editor";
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

interface EditorProps {
  defaultValue?: string;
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
];

export function Editor({ defaultValue }: EditorProps) {
  const [alignment, setAlignment] = useState<string>("left");
  const [color, setColor] = useState<string>("#1f2937");

  return (
    <div className="relative flex flex-col h-full">
      <RichEditor
        className="min-h-[calc(100vh-250px)]"
        defaultValue={defaultValue}
      />
      <EditorToolbar className="self-center sticky bottom-5">
        <ColorPicker color={color} onColorChange={setColor}>
          <Button variant="ghost" className="border rounded-lg h-9">
            <span className="w-3 h-3 rounded" style={{ backgroundColor: color }} />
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
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="border rounded-lg h-9">
              {alignments.find((a) => a.value === alignment)?.icon}
              <ChevronUp />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {alignments.map((a) => (
              <DropdownMenuItem
                key={a.value}
                onClick={() => setAlignment(a.value)}
              >
                {a.icon}
                {a.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <ToggleGroup type="multiple" className="border">
          <ToggleGroupItem value="heading">
            <List />
          </ToggleGroupItem>
          <ToggleGroupItem value="bold">
            <ListOrdered />
          </ToggleGroupItem>
        </ToggleGroup>
      </EditorToolbar>
    </div>
  );
}
