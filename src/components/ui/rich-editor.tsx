"use client";

import { cn } from "@/lib/utils";
import { Editor, EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect } from "react";
import TextAlign from '@tiptap/extension-text-align';
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { AlignCenter, AlignLeft, AlignRight, Bold, Heading, Italic, List, ListOrdered, Strikethrough, Underline } from "lucide-react";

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
  const editor = useEditor({
    extensions: [StarterKit, TextAlign.configure({
      types: ["heading", "paragraph"],
      defaultAlignment: "initial",
    })],
    content: value || defaultValue,
    editable: !readonly,
    immediatelyRender: false,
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

  useEffect(() => {
    if (editor && (value !== undefined || defaultValue !== undefined)) {
      editor.commands.setContent(value || defaultValue || "");
    }
  }, [editor, value, defaultValue]);

  if (!editor) {
    return null;
  }

  return (
    <div className="flex flex-col h-full">
      <EditorContent editor={editor} />
      {!readonly && <RichEditorToolbar editor={editor} />}
    </div>
  );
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

export function RichEditorToolbar({ editor }: { editor: Editor }) {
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
  )
}