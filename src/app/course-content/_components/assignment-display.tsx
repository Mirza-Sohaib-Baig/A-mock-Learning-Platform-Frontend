"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { Calendar, Clock, Code, FileText, Focus, Link, LogOut, Users } from "lucide-react";
import { useEffect } from "react";
import { useFocusMode } from "../_contexts/focus-mode-context";

interface AssignmentItem {
  id?: string;
  type: "link" | "code" | "text" | "file";
  title: string;
  description: string;
  required: boolean;
  content?: string;
  url?: string;
  maxLength?: number;
  fileTypes?: string[];
  maxFileSize?: number;
}

interface AssignmentSettings {
  dueDate: string;
  timeLimit: number;
  maxAttempts: number;
  allowLateSubmission: boolean;
  latePenalty: number;
  groupAssignment: boolean;
  maxGroupSize: number;
}

interface AssignmentData {
  content?: {
    type?: string;
    description?: string;
    instructions?: string;
    requirements?: AssignmentItem[];
    settings?: AssignmentSettings;
  };
  items?: AssignmentItem[];
  settings?: AssignmentSettings;
  type?: string;
  title?: string;
  description?: string;
  required?: boolean;
}

interface AssignmentDisplayProps {
  content: AssignmentData;
  title: string;
  onNext?: () => void;
  onPrevious?: () => void;
  canGoNext?: boolean;
  canGoPrevious?: boolean;
}

export function AssignmentDisplay({
  content,
  title,
  onNext,
  onPrevious,
  canGoNext = false,
  canGoPrevious = false,
}: AssignmentDisplayProps) {
  const { isFocusMode, setIsFocusMode } = useFocusMode();
  
  // Debug: Log the content to see what we're receiving
  useEffect(() => {
    console.log("AssignmentDisplay - Received content:", content);
  }, [content]);

  // Function to map file extensions to human-readable names
  const getFileTypeDisplayName = (fileType: string): string => {
    const fileTypeMap: { [key: string]: string } = {
      'docx': 'Word Document',
      'pdf': 'PDF File',
      'xlsx': 'Spreadsheet',
      'doc': 'Word Document',
      'ppt': 'PowerPoint Presentation',
      'pptx': 'PowerPoint Presentation',
      'txt': 'Text File',
      'jpg': 'Image',
      'jpeg': 'Image',
      'png': 'Image',
      'gif': 'Image',
      'mp4': 'Video',
      'avi': 'Video',
      'mov': 'Video',
      'mp3': 'Audio',
      'wav': 'Audio',
    };
    
    return fileTypeMap[fileType.toLowerCase()] || fileType.toUpperCase();
  };

  // Handle different content structures
  let items: AssignmentItem[] = [];
  let settings: AssignmentSettings | undefined;
  let description: string = "";
  let instructions: string = "";

  // Extract content from the structure - handle both nested and direct structures
  const contentData = content as any; // Use any to avoid type inference issues
  
  if (contentData.content) {
    // Content is nested under 'content' property (from DigitalOcean)
    description = contentData.content.description || "";
    instructions = contentData.content.instructions || "";
    
    if (contentData.content.requirements && Array.isArray(contentData.content.requirements)) {
      items = contentData.content.requirements;
    }
    
    if (contentData.content.settings) {
      settings = contentData.content.settings;
    }
  } else {
    // Direct content structure (content at root level)
    description = contentData.description || "";
    instructions = contentData.instructions || "";
    
    if (contentData.requirements && Array.isArray(contentData.requirements)) {
      items = contentData.requirements;
    } else if (contentData.items && Array.isArray(contentData.items)) {
      items = contentData.items;
    } else if (Array.isArray(contentData)) {
      items = contentData;
    } else if (contentData.type && contentData.title) {
      items = [contentData as AssignmentItem];
    }
    
    if (contentData.settings) {
      settings = contentData.settings;
    }
  }

  // If no items found, try to create a basic item from the content
  if (items.length === 0 && (description || instructions)) {
    items = [{
      id: 'default',
      type: 'text',
      title: title || 'Assignment',
      description: description || instructions || 'Complete this assignment as instructed.',
      required: true,
      content: description || instructions
    }];
  }

  const getItemIcon = (type: string) => {
    switch (type) {
      case "link":
        return <Link className="h-4 w-4" />;
      case "code":
        return <Code className="h-4 w-4" />;
      case "file":
        return <FileText className="h-4 w-4" />;
      case "text":
        return <FileText className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getItemTypeLabel = (type: string) => {
    switch (type) {
      case "link":
        return "External Link";
      case "code":
        return "Code Submission";
      case "file":
        return "File Upload";
      case "text":
        return "Text Response";
      default:
        return "Text";
    }
  };

  const formatDueDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "MMM dd, yyyy 'at' h:mm a");
    } catch {
      return dateString;
    }
  };

  return (
    <div className="flex-1 bg-white flex flex-col h-full">
      {/* Assignment Header */}
      <div className="flex justify-between items-center p-6 pb-0 flex-shrink-0">
        <div>
          <h2 className="text-lg font-semibold text-black mb-1">{title}</h2>
          <p className="text-sm text-gray-600">Practice Assignment</p>
        </div>
        {!isFocusMode && (
          <Button
            onClick={() => setIsFocusMode(true)}
            className="bg-gradient-to-r from-[#155BE9] to-[#BD23EF] text-white px-6 py-3 rounded-xl flex items-center gap-3 hover:opacity-90 transition-opacity font-medium text-sm shadow-lg"
          >
            <Focus className="w-5 h-5" />
            Focus Mode
          </Button>
        )}
        {isFocusMode && (
          <Button
            onClick={() => setIsFocusMode(false)}
            className="bg-gradient-to-r from-[#155BE9] to-[#BD23EF] text-white px-6 py-3 rounded-xl flex items-center gap-3 hover:opacity-90 transition-opacity font-medium text-sm shadow-lg"
          >
            <LogOut className="w-5 h-5" />
            Exit Focus
          </Button>
        )}
      </div>

      {/* Assignment Content */}
      <div className="flex-1 overflow-y-auto px-6">
        <div className="space-y-6 py-6">
          {/* Instructions and Assignment Details Card */}
          <Card className="border border-blue-200 bg-blue-50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-blue-900">
                Instructions & Assignment Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Instructions */}
              {instructions && (
                <div className="space-y-2 text-sm text-blue-800">
                  <p className="font-medium">Instructions:</p>
                  <p>{instructions}</p>
                </div>
              )}

              {/* Assignment Settings */}
              {settings && (
                <div className="pt-3 border-t border-blue-200">
                  <p className="text-sm font-medium text-blue-900 mb-3">Assignment Details:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Due Date */}
                    {settings.dueDate && (
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-blue-600" />
                        <div>
                          <p className="text-xs font-medium text-blue-700">Due Date</p>
                          <p className="text-sm text-blue-800">
                            {formatDueDate(settings.dueDate)}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Time Limit */}
                    {settings.timeLimit && settings.timeLimit > 0 && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-blue-600" />
                        <div>
                          <p className="text-xs font-medium text-blue-700">Time Limit</p>
                          <p className="text-sm text-blue-800">
                            {settings.timeLimit} minutes
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Max Attempts */}
                    {/* {settings.maxAttempts && (
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-blue-600" />
                        <div>
                          <p className="text-xs font-medium text-blue-700">Max Attempts</p>
                          <p className="text-sm text-blue-800">
                            {settings.maxAttempts} {settings.maxAttempts === 1 ? 'attempt' : 'attempts'}
                          </p>
                        </div>
                      </div>
                    )} */}

                    {/* Group Assignment */}
                    {settings.groupAssignment && (
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-blue-600" />
                        <div>
                          <p className="text-xs font-medium text-blue-700">Group Size</p>
                          <p className="text-sm text-blue-800">
                            Up to {settings.maxGroupSize} {settings.maxGroupSize === 1 ? 'person' : 'people'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Late Submission Policy */}
                  {settings.allowLateSubmission !== undefined && (
                    <div className="pt-3 border-t border-blue-200">
                      {!settings.allowLateSubmission && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                          <p className="text-sm text-red-700 font-medium">
                            Late submissions are not allowed
                          </p>
                        </div>
                      )}

                      {settings.allowLateSubmission && settings.latePenalty && settings.latePenalty > 0 && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                          <p className="text-sm text-yellow-700">
                            Late submissions are allowed with a {settings.latePenalty}% penalty
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Assignment Description and Requirements */}
          <Card className="border border-gray-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Assignment Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Assignment Description */}
              {description && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Description:</h4>
                  <p className="text-sm text-gray-700">{description}</p>
                </div>
              )}

              {/* Assignment Requirements */}
              {items.length > 0 && (
                <div className="space-y-4">
                  <h4 className="text-sm font-medium text-gray-900">Requirements:</h4>
                  
                  {items.map((item, index) => (
                    <div key={item.id || index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          {getItemIcon(item.type)}
                          <h5 className="text-sm font-semibold text-gray-900">
                            {item.title}
                          </h5>
                          {item.required && (
                            <Badge variant="destructive" className="text-xs">
                              Required
                            </Badge>
                          )}
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {getItemTypeLabel(item.type)}
                        </Badge>
                      </div>
                      
                      <p className="text-sm text-gray-700 mb-3">
                        {item.description}
                      </p>
                      
                      {/* Item-specific details */}
                      <div className="space-y-2 text-xs text-gray-600">
                        {item.maxLength && (
                          <p><strong>Max Length:</strong> {item.maxLength} characters</p>
                        )}
                        {item.fileTypes && item.fileTypes.length > 0 && (
                          <p><strong>File Types:</strong> {item.fileTypes.map(getFileTypeDisplayName).join(', ')}</p>
                        )}
                        {item.maxFileSize && (
                          <p><strong>Max File Size:</strong> {item.maxFileSize}MB</p>
                        )}
                      </div>
                      
                      {/* Item-specific content */}
                      {item.type === "link" && item.url && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-3">
                          <p className="text-sm text-blue-700">
                            <strong>Link:</strong> {item.url}
                          </p>
                        </div>
                      )}
                      
                      {item.type === "code" && item.content && (
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mt-3">
                          <p className="text-sm text-gray-700 mb-2">
                            <strong>Code to submit:</strong>
                          </p>
                          <pre className="text-xs bg-white border border-gray-300 rounded p-2 overflow-x-auto">
                            <code>{item.content}</code>
                          </pre>
                        </div>
                      )}
                      
                      {item.type === "text" && item.content && (
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mt-3">
                          <p className="text-sm text-gray-700">
                            {item.content}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between items-center p-6 pt-0 flex-shrink-0">
        <Button
          onClick={onPrevious}
          disabled={!canGoPrevious}
          variant="outline"
          className="text-xs font-medium"
        >
          Previous
        </Button>
        <Button
          onClick={onNext}
          disabled={!canGoNext}
          className="text-xs font-medium"
        >
          Next
        </Button>
      </div>
    </div>
  );
} 