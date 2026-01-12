"use client";

import { CKEditorComponent } from '@/components/ui/ckeditor';
import { cn } from "@/lib/utils";

interface EditorProps {
  defaultValue?: string;
  onChange?: (html: string) => void;
  value?: string;
}

export function ContentEditor({ defaultValue, onChange, value }: EditorProps) {
  const handleChange = (html: string) => {
    if (onChange) {
      onChange(html);
    }
  };

  return (
    <div className={cn("border border-input rounded-lg", "rich-editor")}>
      <CKEditorComponent
        value={value || defaultValue || ""}
        onChange={handleChange}
        placeholder="Start typing your resource content..."
      />
    </div>
  );
}
