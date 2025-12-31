"use client";

import { CKEditorComponent } from "@/components/ui/ckeditor";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Trash2, Plus } from "lucide-react";
import React from "react";
import { toast } from "sonner";

interface EditorItem {
  id: string;
  content: string;
  isRequired?: boolean; // Only for assessment tab
  marks?: number; // Marks for the question
}

interface EditorRepeaterProps {
  items: EditorItem[];
  onChange: (items: EditorItem[]) => void;
  showRequiredToggle?: boolean; // Show "Required" toggle for assessment tab
  isLoading?: boolean;
  editorRef?: React.RefObject<{ submit: () => void } | null>;
  examScore?: number; // Total exam score for validation
  onValidationChange?: (isValid: boolean) => void; // Callback for validation state
}

export function EditorRepeater({
  items,
  onChange,
  showRequiredToggle = false,
  isLoading = false,
  editorRef,
  examScore,
  onValidationChange,
}: EditorRepeaterProps) {
  const handleAdd = () => {
    const newItem: EditorItem = {
      id: `editor-${Date.now()}-${Math.random()}`,
      content: "",
      isRequired: false,
      marks: undefined,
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

  const handleMarksChange = (id: string, value: string) => {
    const numValue = value === "" ? undefined : parseFloat(value);
    
    // Validate marks
    if (value !== "" && (isNaN(numValue!) || numValue! < 0)) {
      toast.error("Marks must be a number greater than or equal to 0");
      return;
    }

    // Calculate current total marks (excluding the item being edited)
    const currentTotal = items.reduce((sum, item) => {
      if (item.id === id) return sum; // Exclude the item being edited
      return sum + (item.marks !== undefined ? item.marks : 0);
    }, 0);

    // Calculate max allowed value for this question
    if (examScore !== undefined && numValue !== undefined) {
      const maxAllowed = examScore - currentTotal;
      if (numValue > maxAllowed) {
        toast.error(`Marks cannot exceed ${maxAllowed.toFixed(2)} (remaining from total of ${examScore})`);
        return;
      }
    }

    const updatedItems = items.map((item) =>
      item.id === id ? { ...item, marks: numValue } : item
    );

    onChange(updatedItems);
  };

  const handleSubmit = () => {
    // Validate that all questions have marks when showRequiredToggle is true
    if (showRequiredToggle) {
      const invalidItems = items.filter(
        (item) => item.marks === undefined || item.marks === null || isNaN(item.marks) || item.marks < 0
      );
      
      if (invalidItems.length > 0) {
        toast.error("All questions must have valid marks (number >= 0)");
        return;
      }

      // Validate sum of marks exactly matches examScore
      if (examScore !== undefined) {
        const totalMarks = items.reduce((sum, item) => {
          return sum + (item.marks !== undefined ? item.marks : 0);
        }, 0);
        
        // Use a small epsilon for floating point comparison
        const epsilon = 0.01;
        if (Math.abs(totalMarks - examScore) > epsilon) {
          toast.error(`Total marks (${totalMarks.toFixed(2)}) must exactly match exam score (${examScore})`);
          return;
        }
      }
    }

    // This will be called by the parent component via ref
    // The parent can access items via the onChange callback
    // For now, we'll just trigger a re-render
    onChange([...items]);
  };

  // Expose submit method via ref
  React.useImperativeHandle(editorRef, () => ({
    submit: handleSubmit,
  }));

  // Calculate total marks for display
  const totalMarks = showRequiredToggle && items.length > 0
    ? items.reduce((sum, item) => sum + (item.marks !== undefined ? item.marks : 0), 0)
    : 0;

  // Check if total marks exactly match exam score (with small epsilon for floating point)
  const marksMatch = examScore !== undefined && Math.abs(totalMarks - examScore) < 0.01;
  
  // Check if all questions have valid marks
  const allMarksValid = !showRequiredToggle || items.every(
    (item) => item.marks !== undefined && item.marks !== null && !isNaN(item.marks) && item.marks >= 0
  );

  // Overall validation: marks must match exactly and all marks must be valid
  const isValid = !showRequiredToggle || (marksMatch && allMarksValid);

  // Notify parent of validation state changes
  React.useEffect(() => {
    if (onValidationChange && showRequiredToggle) {
      onValidationChange(isValid);
    }
  }, [isValid, onValidationChange, showRequiredToggle]);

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
            <div className="flex items-center gap-2">
              {showRequiredToggle && (() => {
                // Calculate max allowed value for this question
                const currentTotal = items.reduce((sum, it) => {
                  if (it.id === item.id) return sum;
                  return sum + (it.marks !== undefined ? it.marks : 0);
                }, 0);
                const maxAllowed = examScore !== undefined ? examScore - currentTotal : undefined;
                
                return (
                  <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-600">Marks:</label>
                    <Input
                      type="number"
                      min="0"
                      max={maxAllowed}
                      step="0.01"
                      value={item.marks !== undefined ? item.marks : ""}
                      onChange={(e) => handleMarksChange(item.id, e.target.value)}
                      onKeyDown={(e) => {
                        // Prevent arrow keys from exceeding max
                        if (maxAllowed !== undefined && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
                          const currentValue = item.marks !== undefined ? item.marks : 0;
                          
                          if (e.key === 'ArrowUp' && currentValue >= maxAllowed) {
                            e.preventDefault();
                          }
                        }
                      }}
                      placeholder="0"
                      className="w-20 h-8 text-sm"
                      required={showRequiredToggle}
                    />
                  </div>
                );
              })()}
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
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={handleAdd}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Add
        </Button>
        {showRequiredToggle && examScore !== undefined && (
          <div className="text-sm text-gray-600">
            Total Marks: <span className={`font-medium ${marksMatch ? 'text-green-600' : 'text-red-600'}`}>{totalMarks.toFixed(2)}</span> / {examScore}
            {!marksMatch && (
              <span className="ml-2 text-xs text-red-600">(Must match exactly)</span>
            )}
          </div>
        )}
      </div>
      {isLoading && (
        <div className="absolute top-2 right-2 z-10 bg-blue-100 text-blue-800 px-3 py-1 rounded-md text-sm font-medium">
          Saving...
        </div>
      )}
    </div>
  );
}

