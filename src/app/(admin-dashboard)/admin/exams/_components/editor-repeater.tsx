"use client";

import { CKEditorComponent } from "@/components/ui/ckeditor";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Trash2, Plus } from "lucide-react";
import React from "react";

interface EditorItem {
  id: string;
  content: string;
  isRequired?: boolean; // Only for assessment tab
}

interface EditorRepeaterProps {
  items: EditorItem[];
  onChange: (items: EditorItem[]) => void;
  showRequiredToggle?: boolean; // Show "Required" toggle for assessment tab
  isLoading?: boolean;
  editorRef?: React.RefObject<{ submit: () => void } | null>;
}

export function EditorRepeater({
  items,
  onChange,
  showRequiredToggle = false,
  isLoading = false,
  editorRef,
}: EditorRepeaterProps) {
  const handleAdd = () => {
    const newItem: EditorItem = {
      id: `editor-${Date.now()}-${Math.random()}`,
      content: "",
      isRequired: false,
    };
    onChange([...items, newItem]);
  };

  const handleDelete = (id: string) => {
    // Don't allow deleting if it's the last item
    if (items.length <= 1) {
      return;
    }
    onChange(items.filter((item) => item.id !== id));
  };

  const handleContentChange = (id: string, content: string) => {
    onChange(
      items.map((item) => (item.id === id ? { ...item, content } : item))
    );
  };

  const handleRequiredChange = (id: string, isRequired: boolean) => {
    onChange(
      items.map((item) => (item.id === id ? { ...item, isRequired } : item))
    );
  };

  const handleSubmit = () => {
    // This will be called by the parent component via ref
    // The parent can access items via the onChange callback
    // For now, we'll just trigger a re-render
    onChange([...items]);
  };

  // Expose submit method via ref
  React.useImperativeHandle(editorRef, () => ({
    submit: handleSubmit,
  }));

  return (
    <div className="flex flex-col gap-6 h-full">
      {items.map((item, index) => (
        <div key={item.id} className="relative flex flex-col gap-2">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-700">
                {showRequiredToggle ? `Question ${String(index + 1).padStart(2, "0")}` : `Criteria ${String(index + 1).padStart(2, "0")}`}
              </span>
              {showRequiredToggle && (
                <>
                  <div className="h-4 w-px bg-gray-300" />
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">Required</span>
                    <Switch
                      checked={item.isRequired || false}
                      onCheckedChange={(checked) =>
                        handleRequiredChange(item.id, checked)
                      }
                    />
                  </div>
                </>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDelete(item.id)}
              disabled={items.length <= 1}
              className="text-gray-600 hover:text-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
                  <div className="relative flex flex-col border border-input rounded-lg bg-white">
                    <CKEditorComponent
                      value={item.content}
                      onChange={(content) => handleContentChange(item.id, content)}
                      placeholder="Start typing..."
                    />
                  </div>
        </div>
      ))}
      <div className="flex justify-start">
        <Button
          variant="outline"
          size="sm"
          onClick={handleAdd}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </div>
      {isLoading && (
        <div className="absolute top-2 right-2 z-10 bg-blue-100 text-blue-800 px-3 py-1 rounded-md text-sm font-medium">
          Saving...
        </div>
      )}
    </div>
  );
}

