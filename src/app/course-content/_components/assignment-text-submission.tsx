"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FileText } from "lucide-react";
import { useEffect, useState } from "react";

interface AssignmentTextSubmissionProps {
  requirement: {
    id?: string;
    type: "text";
    title: string;
    description: string;
    required: boolean;
    maxLength?: number;
  };
  onTextChange: (text: string) => void;
  initialValue?: string;
}

export function AssignmentTextSubmission({
  requirement,
  onTextChange,
  initialValue = "",
}: AssignmentTextSubmissionProps) {
  const [text, setText] = useState(initialValue);
  const [charCount, setCharCount] = useState(initialValue.length);

  useEffect(() => {
    setText(initialValue);
    setCharCount(initialValue.length);
  }, [initialValue]);

  const handleTextChange = (value: string) => {
    // Check character limit if specified
    if (requirement.maxLength && value.length > requirement.maxLength) {
      return; // Don't update if exceeding limit
    }
    
    setText(value);
    setCharCount(value.length);
    onTextChange(value);
  };

  const getCharacterCountColor = () => {
    if (!requirement.maxLength) return "text-gray-500";
    
    const percentage = (charCount / requirement.maxLength) * 100;
    if (percentage >= 90) return "text-red-500";
    if (percentage >= 75) return "text-yellow-500";
    return "text-gray-500";
  };


  return (
    <Card className="border border-gray-200">
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-gray-600" />
            <Label className="text-sm font-medium text-gray-900">
              {requirement.title}
            </Label>
          </div>

          {/* Description */}
          {requirement.description && (
            <p className="text-sm text-gray-700">
              {requirement.description}
            </p>
          )}

          {/* Text Input */}
          <div className="space-y-2">
            <Textarea
              value={text}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder="Enter your response here..."
              className="min-h-[120px] resize-none"
              maxLength={requirement.maxLength}
            />
            
            {/* Character Count */}
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-500">
                {requirement.required && (
                  <span className="text-red-500 mr-1">*</span>
                )}
                Required field
              </span>
              <span className={getCharacterCountColor()}>
                {charCount}
                {requirement.maxLength && ` / ${requirement.maxLength} characters`}
              </span>
            </div>

          </div>

          {/* Word Count (optional) */}
          <div className="text-xs text-gray-500">
            Word count: {text.trim() ? text.trim().split(/\s+/).length : 0}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
