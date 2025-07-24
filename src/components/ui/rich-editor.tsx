"use client";

import { cn } from "@/lib/utils";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

interface RichEditorProps {
  defaultValue?: string;
  className?: string;
}

export function RichEditor({ defaultValue, className }: RichEditorProps) {
  const editor = useEditor({
    immediatelyRender: true,
    extensions: [StarterKit],
    content: defaultValue || "<p>Hello World</p>",
    editorProps: {
      attributes: {
        class: cn(
          "prose prose-sm sm:prose lg:prose-lg xl:prose-2xl focus:outline-none border-input min-h-50",
          className
        ),
      },
    },
  });

  return <EditorContent editor={editor} />;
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
