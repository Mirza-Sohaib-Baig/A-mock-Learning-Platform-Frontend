"use client";

import { RichEditor, RichEditorProvider, RichEditorToolbar } from "@/components/ui/rich-editor";
import React from "react";

interface EditorProps {
  defaultValue?: string;
  onSubmit?: (content: string) => void;
  isLoading?: boolean;
  editorRef?: React.RefObject<{ submit: () => void } | null>;
}

export function Editor({
  defaultValue,
  onSubmit,
  isLoading,
  editorRef,
}: EditorProps) {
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
    submit: handleSubmit,
  }));

  return (
    <div className="relative flex flex-col h-full">
      {isLoading && (
        <div className="absolute top-2 right-2 z-10 bg-blue-100 text-blue-800 px-3 py-1 rounded-md text-sm font-medium">
          Saving...
        </div>
      )}
      <RichEditorProvider immediatelyRender>
        <RichEditor
          className="min-h-[calc(100vh-250px)] editor"
          defaultValue={defaultValue}
          onChange={handleContentChange}
        />
        <RichEditorToolbar />
      </RichEditorProvider>
    </div>
  );
}
