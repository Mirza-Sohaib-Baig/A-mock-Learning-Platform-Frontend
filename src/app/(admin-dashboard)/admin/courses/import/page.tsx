"use client";

import { Header, HeaderTitle } from "@/components/header";
import { ScormImportPreviewDialog } from "@/components/scorm/ScormImportPreviewDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BackButton } from "@/app/(auth)/signup/_components/back-button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { httpClient } from "@/config/http-client";
import { useCompleteSCORMImport, useSCORMImportStatus, useSCORMRecentImports, useUploadSCORM } from "@/hooks/use-scorm-import";
import { useSidebar } from "@/hooks/use-sidebar";
import { SCORMValidationResult, scormImportService } from "@/services/scorm-import-api";
import { AlertCircle, CheckCircle, ChevronDown, Clock, FileText, Folder, Share2, Upload, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export default function ImportCoursePage() {
  const { setImportMode } = useSidebar();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [selectedAlignment, setSelectedAlignment] = useState("Self-paced");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [currentImportId, setCurrentImportId] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<any>(null);
  const [importOption, setImportOption] = useState<"draft" | "publish">("draft");
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [validationResult, setValidationResult] = useState<SCORMValidationResult | null>(null);

  // Hooks
  const uploadSCORMMutation = useUploadSCORM();
  const completeImportMutation = useCompleteSCORMImport();
  const { data: recentImports } = useSCORMRecentImports(6);
  const { data: importStatus } = useSCORMImportStatus(currentImportId, false); // Disable automatic polling

  // Activate import mode when component mounts
  useEffect(() => {
    setImportMode(true);
    
    // Cleanup: deactivate import mode when component unmounts
    return () => {
      setImportMode(false);
    };
  }, [setImportMode]);

  // Handle file selection
  const handleFileSelect = (file: File) => {
    // Validate file type
    if (!file.name.toLowerCase().endsWith('.zip')) {
      toast.error("Please select a ZIP file");
      return;
    }

    // Validate file size (120 MB)
    const maxSize = 120 * 1024 * 1024; // 120 MB in bytes
    if (file.size > maxSize) {
      toast.error("File size must be less than 120 MB");
      return;
    }

    setSelectedFile(file);
  };

  // Handle clearing selected file
  const handleClearFile = () => {
    setSelectedFile(null);
    setCurrentImportId(null);
    setCurrentStatus(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Handle drag and drop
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
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  // Handle file upload
  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select a file to upload");
      return;
    }

    try {
      const result = await uploadSCORMMutation.mutateAsync({
        file: selectedFile,
        courseType: selectedAlignment.toLowerCase() as "self-paced" | "instructor-led",
        saveAsDraft: importOption === "draft",
        publishImmediately: importOption === "publish",
      });

      console.log("Upload result:", result);
      setCurrentImportId(result.importId);
      
      // Check if validation result exists and is valid
      if (result.validationResult && result.validationResult.isValid) {
        toast.success("SCORM package validated successfully");
        // Store validation result and show preview dialog
        setValidationResult(result.validationResult);
        setShowPreviewDialog(true);
      } else if (result.validationResult && !result.validationResult.isValid) {
        toast.error("SCORM package validation failed");
        if (result.validationResult.errors && result.validationResult.errors.length > 0) {
          toast.error(result.validationResult.errors[0]);
        }
      } else {
        // If no validation result, assume it's valid and proceed
        toast.success("SCORM package uploaded successfully");
        // Start polling for status updates
        await pollImportStatus(result.importId);
      }
    } catch (error) {
      console.error("Upload failed:", error);
    }
  };

  // Poll import status until ready for completion
  const pollImportStatus = async (importId: string) => {
    const pollInterval = 5000; // Poll every 5 seconds
    const maxAttempts = 120; // Maximum 10 minutes of polling
    
    let attempts = 0;
    
    const poll = async (): Promise<void> => {
      try {
        attempts++;
        const statusResult = await scormImportService.getImportStatus(importId);
        
        console.log("Status check:", statusResult);
        
        // Update the current status
        setCurrentImportId(importId);
        setCurrentStatus(statusResult);
        
        if (statusResult.status === "failed") {
          toast.error("Import failed: " + (statusResult.errorMessage || "Unknown error"));
          return;
        }
        
        if (statusResult.status === "cancelled") {
          toast.error("Import was cancelled");
          return;
        }
        
        // Stop polling when status becomes "validating" (ready for completion)
        if (statusResult.status === "validating") {
          toast.success("Validation completed! Ready to complete import.");
          return;
        }
        
        // Continue polling if still pending and within max attempts
        if (statusResult.status === "pending" && attempts < maxAttempts) {
          setTimeout(poll, pollInterval);
        } else if (attempts >= maxAttempts) {
          toast.error("Import timeout - please check the status manually");
        }
        
      } catch (error) {
        console.error("Status polling error:", error);
        if (attempts < maxAttempts) {
          setTimeout(poll, pollInterval);
        } else {
          toast.error("Failed to check import status");
        }
      }
    };
    
    // Start polling
    poll();
  };

  // Poll progress during completion
  const pollCompletionProgress = async (importId: string) => {
    const pollInterval = 5000; // Poll every 5 seconds during completion
    const maxAttempts = 120; // Maximum 10 minutes of polling
    
    let attempts = 0;
    
    const poll = async (): Promise<void> => {
      try {
        attempts++;
        const statusResult = await scormImportService.getImportStatus(importId);
        
        console.log("Completion progress:", statusResult);
        
        // Update the current status
        setCurrentStatus(statusResult);
        
        if (statusResult.status === "failed") {
          toast.error("Import failed: " + (statusResult.errorMessage || "Unknown error"));
          return;
        }
        
        if (statusResult.status === "cancelled") {
          toast.error("Import was cancelled");
          return;
        }
        
        // Stop polling when progress reaches 100% and status is completed
        if (statusResult.progress === 100 && statusResult.status === "completed") {
          toast.success("Import completed successfully!");
          
          // Follow the existing manual flow by fetching course data
          if (statusResult.courseId) {
            try {
              // Call the course API to get course details (following existing flow)
              const courseResponse = await httpClient.get(`/courses/${statusResult.courseId}`);
              console.log("Course data:", courseResponse.data);
              
              // Navigate to lesson editor (following existing manual flow)
              router.push(`/lesson-editor/${statusResult.courseId}`);
            } catch (error) {
              console.error("Failed to fetch course data:", error);
              // Still navigate even if course fetch fails
              router.push(`/lesson-editor/${statusResult.courseId}`);
            }
          }
          return;
        }
        
        // Continue polling if not completed and within max attempts
        if (attempts < maxAttempts) {
          setTimeout(poll, pollInterval);
        } else {
          toast.error("Completion timeout - please check the status manually");
        }
        
      } catch (error) {
        console.error("Completion polling error:", error);
        if (attempts < maxAttempts) {
          setTimeout(poll, pollInterval);
        } else {
          toast.error("Failed to check completion status");
        }
      }
    };
    
    // Start polling immediately
    poll();
  };

  // Handle complete import from preview dialog
  const handleCompleteImportFromDialog = async () => {
    if (!currentImportId) return;

    try {
      // Wait for the API call to complete first
      const result = await completeImportMutation.mutateAsync(currentImportId);
      
      // Close the preview dialog after successful API response
      setShowPreviewDialog(false);
      
      // Start polling for completion progress
      await pollCompletionProgress(currentImportId);
    } catch (error) {
      console.error("Complete import failed:", error);
      toast.error("Failed to complete import. Please try again.");
      // Don't close dialog on error so user can retry
    }
  };

  // Handle complete import
  const handleCompleteImport = async (importId?: string) => {
    const targetImportId = importId || currentImportId;
    if (!targetImportId) return;

    try {
      const result = await completeImportMutation.mutateAsync(targetImportId);
      
      // Start polling for completion progress
      await pollCompletionProgress(targetImportId);
    } catch (error) {
      console.error("Complete import failed:", error);
    }
  };

  // Get progress message based on percentage
  const getProgressMessage = (progress: number, status: string) => {
    if (status === "failed") return "Import failed";
    if (status === "cancelled") return "Import cancelled";
    if (status === "completed") return "Import completed successfully";
    
    if (progress === 0) return "Initial validation starts";
    if (progress <= 10) return "Validation completed successfully";
    if (progress <= 25) return "Processing starts";
    if (progress <= 50) return "File extraction completed";
    if (progress <= 75) return "File upload completed";
    if (progress <= 90) return "Course creation completed";
    if (progress <= 100) return "Import completed";
    
    return "Processing...";
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "processing":
      case "validating":
      case "extracting":
        return <Clock className="h-4 w-4 text-blue-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <>
      <Header>
        <div className="flex items-center gap-2">
        <BackButton />
        <HeaderTitle>Import Course</HeaderTitle>
        </div>
      </Header>

      <div className="p-6">
        {/* Main Content */}
        <div className="max-w-6xl mx-auto">
          {/* Action Buttons */}
          <div className="flex justify-end gap-4 mb-6">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="outline" 
                  className="px-4 py-2 border border-gray-300 rounded-md bg-white text-sm text-gray-900 hover:bg-gray-50 justify-between min-w-[120px]"
                >
                  {selectedAlignment}
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-[120px]">
                <DropdownMenuItem 
                  onClick={() => setSelectedAlignment("Self-paced")}
                  className="cursor-pointer"
                >
                  Self-paced
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => setSelectedAlignment("Instructor-led")}
                  className="cursor-pointer"
                >
                  Instructor-led
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="outline" className="text-gray-600">
              Save Draft
            </Button>
            <Button className="bg-black text-white hover:bg-gray-800">
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
          </div>

          {/* Upload File Section */}
          <CardContent className="p-0 mb-8">
              <h2 className="text-xl font-semibold mb-6">Upload File</h2>
              
              {/* File Upload Area */}
              <div 
                className={`border-2 border-dashed rounded-xl py-20 px-12 text-center transition-colors cursor-pointer bg-[#f3f7fe] ${
                  dragActive 
                    ? "border-blue-400" 
                    : selectedFile 
                      ? "border-green-400" 
                      : "border-[#E2E8F0]"
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => !selectedFile && fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".zip"
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                  className="hidden"
                />
                
                {selectedFile ? (
                  <div>
                    <FileText className="h-12 w-12 text-green-500 mx-auto mb-4" />
                    <p className="text-green-600 font-medium mb-2">{selectedFile.name}</p>
                    <p className="text-gray-400 text-sm mb-6">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                    <div className="flex gap-3 justify-center">
                      <Button 
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:hover:bg-gray-400"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUpload();
                        }}
                        disabled={uploadSCORMMutation.isPending}
                      >
                        {uploadSCORMMutation.isPending ? "Uploading..." : "Upload Package"}
                      </Button>
                      <Button 
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleClearFile();
                        }}
                        className="text-gray-600 border-gray-300 hover:bg-gray-50"
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <Upload className="h-10 w-10 text-gray-500 mx-auto mb-4" />
                    <p className="text-gray-500 text-sm mb-6">Max 120 MB, PNG, PDF, JPEG</p>
                    <Button 
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 rounded-md"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                    >
                      Browse files
                    </Button>
                  </div>
                )}
              </div>

              {/* Import Progress */}
              {currentImportId && currentStatus && (
                <div className="mt-6 bg-white rounded-lg border border-gray-200 p-6">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                        {getStatusIcon(currentStatus.status)}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">Import Progress</h3>
                        <p className="text-sm text-gray-500">{getProgressMessage(currentStatus.progress, currentStatus.status)}</p>
                        {typeof currentStatus.totalFiles === "number" && typeof currentStatus.currentFileNumber === "number" && currentStatus.status === "processing" && (
                          <p className="text-xs text-gray-500 mt-1">
                            Uploading file {currentStatus.currentFileNumber} of {currentStatus.totalFiles}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-blue-600">{currentStatus.progress}%</div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-6">
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div 
                        className="h-full bg-blue-600 rounded-full transition-all duration-300 ease-out"
                        style={{ width: `${currentStatus.progress}%` }}
                      />
                    </div>
                  </div>
                  
                  {/* Error Message */}
                  {currentStatus.errorMessage && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
                      <div className="flex items-center gap-2">
                        <XCircle className="h-4 w-4 text-red-500" />
                        <span className="text-sm text-red-700">{currentStatus.errorMessage}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>

          {/* Recent Course Section */}
          <div>
            <h2 className="text-xl font-semibold mb-6">Recent Course</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentImports && recentImports.length > 0 ? (
                recentImports.map((importItem, index) => {
                  // Cycle through flat pastel colors matching the design
                  const bgColors = [
                    "bg-[#edecfd]", 
                  ];
                  const bgColor = bgColors[index % bgColors.length];
                  
                  return (
                    <Card 
                      key={`${importItem.importId ?? "import"}-${index}`} 
                      className={`${bgColor} border-none shadow-none rounded-2xl`}
                    >
                      <CardContent className="p-6">
                        {/* Course Title */}
                        <h3 className="font-semibold text-base text-gray-900 mb-2">
                          {importItem.courseTitle}
                        </h3>
                        
                        {/* Description - only show if exists */}
                        {importItem.description && (
                          <p className="text-sm text-gray-500 mb-4">
                            {importItem.description}
                          </p>
                        )}
                        
                        {/* Module Highlights */}
                        {importItem.moduleHighlights && importItem.moduleHighlights.length > 0 && (
                          <ul className="space-y-2 mb-4">
                            {importItem.moduleHighlights.slice(0, 3).map((highlight, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                                <span className="text-gray-700">•</span>
                                <span>{highlight}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        
                        {/* Course Metadata */}
                        <div className="flex items-center gap-3 mb-3 text-xs text-gray-600">
                          <span className="flex items-center gap-1">
                            <Folder className="h-3 w-3" />
                            {importItem.totalModules} {importItem.totalModules === 1 ? 'Module' : 'Modules'}
                          </span>
                          <span className="flex items-center gap-1">
                            <FileText className="h-3 w-3" />
                            SCORM {importItem.scormVersion}
                          </span>
                        </div>
                        
                        {/* Status and Date */}
                        <div className="flex items-center justify-between">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            importItem.status === "completed" 
                              ? "bg-green-100 text-green-800"
                              : importItem.status === "failed"
                              ? "bg-red-100 text-red-800"
                              : "bg-blue-100 text-blue-800"
                          }`}>
                            {importItem.status}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(importItem.importedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              ) : (
                <div className="col-span-full text-center py-8 text-gray-500">
                  No recent courses found
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* SCORM Import Preview Dialog */}
      <ScormImportPreviewDialog
        open={showPreviewDialog}
        onOpenChange={setShowPreviewDialog}
        validationResult={validationResult}
        importOption={importOption}
        onImportOptionChange={setImportOption}
        onCompleteImport={handleCompleteImportFromDialog}
        isCompleting={completeImportMutation.isPending}
      />
    </>
  );
}
