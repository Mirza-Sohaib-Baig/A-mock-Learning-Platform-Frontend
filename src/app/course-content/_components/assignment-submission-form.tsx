"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Code, FileText, Link } from "lucide-react";
import { useState } from "react";
import { AssignmentFileUpload } from "./assignment-file-upload";
import { AssignmentTextSubmission } from "./assignment-text-submission";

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

interface AssignmentSubmissionFormProps {
  requirements: AssignmentItem[];
  onSubmit: (submissions: AssignmentSubmission[]) => void;
  isSubmitting?: boolean;
}

export interface AssignmentSubmission {
  requirementId: string;
  type: "file" | "text" | "link" | "code";
  content: string | File | null;
  entryPoint?: string; // For code file submissions
}

export function AssignmentSubmissionForm({
  requirements,
  onSubmit,
  isSubmitting = false,
}: AssignmentSubmissionFormProps) {
  const [submissions, setSubmissions] = useState<Record<string, AssignmentSubmission>>({});
  const [isValid, setIsValid] = useState(false);

  const handleFileSelect = (requirementId: string, file: File | null) => {
    setSubmissions(prev => ({
      ...prev,
      [requirementId]: {
        requirementId,
        type: "file",
        content: file,
      }
    }));
  };

  const handleTextChange = (requirementId: string, text: string) => {
    setSubmissions(prev => ({
      ...prev,
      [requirementId]: {
        requirementId,
        type: "text",
        content: text,
      }
    }));
  };

  const handleLinkSubmit = (requirementId: string, url: string) => {
    setSubmissions(prev => ({
      ...prev,
      [requirementId]: {
        requirementId,
        type: "link",
        content: url,
      }
    }));
  };

  const handleCodeSubmit = (requirementId: string, code: string) => {
    setSubmissions(prev => ({
      ...prev,
      [requirementId]: {
        requirementId,
        type: "code",
        content: code,
      }
    }));
  };

  // Validate submissions
  const validateSubmissions = () => {
    const requiredRequirements = requirements.filter(req => req.required);
    const hasAllRequired = requiredRequirements.every(req => {
      const submission = submissions[req.id || ''];
      return submission && submission.content !== null && submission.content !== '';
    });
    
    setIsValid(hasAllRequired);
    return hasAllRequired;
  };

  const handleSubmit = () => {
    if (!validateSubmissions()) {
      return;
    }

    const submissionArray = Object.values(submissions).filter(sub => 
      sub.content !== null && sub.content !== ''
    );
    
    onSubmit(submissionArray);
  };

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

  return (
    <Card className="border border-gray-200">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">Assignment Submission</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {requirements.map((requirement, index) => (
          <div key={requirement.id || index} className="space-y-3">
            {/* Requirement Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {getItemIcon(requirement.type)}
                <h5 className="text-sm font-semibold text-gray-900">
                  {requirement.title}
                </h5>
                {requirement.required && (
                  <Badge variant="destructive" className="text-xs">
                    Required
                  </Badge>
                )}
              </div>
              <Badge variant="outline" className="text-xs">
                {getItemTypeLabel(requirement.type)}
              </Badge>
            </div>

            {/* Requirement Description */}
            <p className="text-sm text-gray-700">
              {requirement.description}
            </p>

            {/* Requirement-specific details */}
            <div className="space-y-1 text-xs text-gray-600">
              {requirement.maxLength && (
                <p><strong>Max Length:</strong> {requirement.maxLength} characters</p>
              )}
              {requirement.fileTypes && requirement.fileTypes.length > 0 && (
                <p><strong>File Types:</strong> {requirement.fileTypes.map(getFileTypeDisplayName).join(', ')}</p>
              )}
              {requirement.maxFileSize && (
                <p><strong>Max File Size:</strong> {requirement.maxFileSize}MB</p>
              )}
            </div>

            {/* Submission Component */}
            {requirement.type === "file" && (
              <AssignmentFileUpload
                requirement={requirement}
                onFileSelect={(file) => handleFileSelect(requirement.id || '', file)}
                selectedFile={submissions[requirement.id || '']?.content as File || null}
                isUploading={isSubmitting}
              />
            )}

            {requirement.type === "text" && (
              <AssignmentTextSubmission
                requirement={requirement}
                onTextChange={(text) => handleTextChange(requirement.id || '', text)}
                initialValue={submissions[requirement.id || '']?.content as string || ''}
              />
            )}

            {requirement.type === "link" && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-700 mb-2">
                  <strong>External Link Submission:</strong>
                </p>
                <p className="text-sm text-blue-600">
                  Please submit your work via the external link: {requirement.url}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-2 text-xs"
                  onClick={() => window.open(requirement.url, '_blank')}
                >
                  Open Link
                </Button>
              </div>
            )}

            {requirement.type === "code" && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <p className="text-sm text-gray-700 mb-2">
                  <strong>Code Submission:</strong>
                </p>
                <pre className="text-xs bg-white border border-gray-300 rounded p-2 overflow-x-auto">
                  <code>{requirement.content}</code>
                </pre>
                <p className="text-xs text-gray-600 mt-2">
                  Submit your code implementation based on the requirements above.
                </p>
              </div>
            )}
          </div>
        ))}

        {/* Submit Button */}
        <div className="pt-4 border-t border-gray-200">
          <Button
            onClick={handleSubmit}
            disabled={!isValid || isSubmitting}
            className="w-full"
          >
            {isSubmitting ? "Submitting..." : "Submit Assignment"}
          </Button>
          
          {!isValid && (
            <p className="text-xs text-red-600 mt-2 text-center">
              Please complete all required fields before submitting.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
