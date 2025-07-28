"use client";

import {
  RichEditor,
  RichEditorToolbar
} from "@/components/ui/rich-editor";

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
      <RichEditorToolbar />
    </div>
  );
}
