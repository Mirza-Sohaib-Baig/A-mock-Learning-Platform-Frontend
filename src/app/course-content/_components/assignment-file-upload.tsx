"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

interface AssignmentFileUploadProps {
  requirement: {
    id?: string;
    type: "file";
    title: string;
    description: string;
    required: boolean;
    fileTypes?: string[];
    maxFileSize?: number;
  };
  onFileSelect: (file: File | null) => void;
  selectedFile?: File | null;
  isUploading?: boolean;
}

export function AssignmentFileUpload({
  requirement,
  onFileSelect,
  selectedFile,
  isUploading = false,
}: AssignmentFileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFileSelect = (file: File) => {
    // Validate file type
    if (requirement.fileTypes && requirement.fileTypes.length > 0) {
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      const allowedExtensions = requirement.fileTypes.map(type => type.toLowerCase());
      
      if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
        toast.error(`File type not allowed. Allowed types: ${requirement.fileTypes.join(', ')}`);
        return;
      }
    }

    // Validate file size
    if (requirement.maxFileSize) {
      const maxSizeBytes = requirement.maxFileSize * 1024 * 1024; // Convert MB to bytes
      if (file.size > maxSizeBytes) {
        toast.error(`File size exceeds maximum of ${requirement.maxFileSize}MB`);
        return;
      }
    }

    onFileSelect(file);
    toast.success("File selected successfully!");
  };

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
    // Reset input value to allow selecting the same file again
    event.target.value = "";
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const removeFile = () => {
    onFileSelect(null);
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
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

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getAcceptAttribute = (fileTypes?: string[]): string => {
    if (!fileTypes || fileTypes.length === 0) return '*';
    
    // Use simple file extensions - browsers handle these better than complex MIME types
    const extensions = fileTypes.map(type => `.${type.toLowerCase()}`);
    return extensions.join(',');
  };

  return (
    <Card className="border border-gray-200">
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* File Upload Area */}
          {!selectedFile ? (
            <div
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                dragActive 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-300 hover:border-gray-400'
              } ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <Upload className="mx-auto h-8 w-8 text-gray-400 mb-3" />
              <p className="text-sm font-medium text-gray-900 mb-1">
                Drop your file here
              </p>
              <p className="text-xs text-gray-500 mb-3">
                or click to browse files
              </p>
              
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileInputChange}
                accept={getAcceptAttribute(requirement.fileTypes)}
                className="hidden"
                disabled={isUploading}
              />
              
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openFileDialog}
                disabled={isUploading}
                className="text-xs"
              >
                <Upload className="h-3 w-3 mr-1" />
                Choose File
              </Button>
              
              {/* File Requirements */}
              <div className="mt-3 text-xs text-gray-500 space-y-1">
                {requirement.fileTypes && requirement.fileTypes.length > 0 && (
                  <p>Accepted formats: {requirement.fileTypes.map(getFileTypeDisplayName).join(', ')}</p>
                )}
                {requirement.maxFileSize && (
                  <p>Max file size: {requirement.maxFileSize}MB</p>
                )}
              </div>
            </div>
          ) : (
            /* Selected File Display */
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-green-100 rounded-full p-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-green-900">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-green-700">
                      {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={removeFile}
                  disabled={isUploading}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Upload Progress */}
          {isUploading && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-gray-600">
                <span>Uploading...</span>
                <span>0%</span>
              </div>
              <Progress value={0} className="h-2" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
