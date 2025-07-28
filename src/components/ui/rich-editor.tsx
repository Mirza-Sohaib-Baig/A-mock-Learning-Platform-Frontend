"use client";

import { cn } from "@/lib/utils";
import { Editor, EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { createContext, useContext, useEffect } from "react";
import TextAlign from '@tiptap/extension-text-align';
import { boolean } from "zod";

interface RichEditorProps {
  defaultValue?: string;
  className?: string;
  readonly?: boolean;
  onChange?: (html: string) => void;
  value?: string;
}

export function RichEditor({
  defaultValue,
  className,
  readonly = false,
  onChange,
  value,
}: RichEditorProps) {
  const editor = useRichEditor();

  editor.setOptions({
    editable: !readonly,
    content: value || defaultValue,
    editorProps: {
      attributes: {
        class: cn(
          "editor",
          "prose prose-sm sm:prose lg:prose-lg xl:prose-2xl focus:outline-none border-input min-h-50",
          className
        ),
      },
    },
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },
  });
  return <EditorContent editor={editor} readOnly={readonly} />;
}

export function EditorToolbar({
  children,
  className,
}: Partial<{ children: React.ReactNode; className: string }>) {
  return (
    <div
      className={cn(
        "inline-flex gap-2 items-center border p-1 rounded-lg",
        className
      )}
    >
      {children}
    </div>
  );
}

const EditorContext = createContext<Editor | null>(null);

export function RichEditorProvider({
  children,
  immediatelyRender = false,
  
}: {
  children: React.ReactNode;
  immediatelyRender?: boolean;
  
}) {
  const editor = useEditor({
    immediatelyRender,
    extensions: [StarterKit, TextAlign.configure({
      types: ["heading", "paragraph"],
      defaultAlignment: "initial",
    })],
  });

  return (
    <EditorContext.Provider value={editor}>{children}</EditorContext.Provider>
  );
}

export function useRichEditor() {
  const editor = useContext(EditorContext);
  if (!editor) {
    throw new Error("Editor not found");
  }
  return editor;
}
