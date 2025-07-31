'use client'

import { cn } from "@/lib/utils";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

interface TextEditorProps {
  className?: string;
  defaultValue?: string;
}

export function TextEditor({ className, defaultValue }: TextEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit],
    content: defaultValue || "<p>Hello World</p>",
    editorProps: {
      attributes: {
        class: cn("prose prose-sm sm:prose lg:prose-lg xl:prose-2xl focus:outline-none border-input min-h-50", className),
      },
    },
  });

  return <EditorContent editor={editor} className="border border-input rounded-lg px-3 py-2" />;
}