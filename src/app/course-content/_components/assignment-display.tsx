"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FocusModeButton } from "@/components/ui/focus-mode-button";
import {
  AssignmentSubmission as ApiAssignmentSubmission,
  assignmentSubmissionApi,
  AssignmentSubmissionRequirement,
} from "@/services/assignment-submission-api";
import { format } from "date-fns";
import {
  Calendar,
  Clock,
  Code,
  Download,
  FileText,
  Link,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useFocusMode } from "../_contexts/focus-mode-context";
import {
  useAssignmentProgressTracking,
  useUnifiedProgress,
} from "../_contexts/unified-progress-context";
import { AssignmentFileUpload } from "./assignment-file-upload";
import { AssignmentSubmission } from "./assignment-submission-form";
import { AssignmentTextSubmission } from "./assignment-text-submission";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { hasWhoamiPermission } from "@/lib/whoami-permissions";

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
  marks?: number;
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
    title?: string;
    description?: string;
    instructions?: string;
    totalMarks?: number;
    requirements?: AssignmentItem[];
    settings?: AssignmentSettings;
  };
  items?: AssignmentItem[];
  settings?: AssignmentSettings;
  type?: string;
  title?: string;
  description?: string;
  required?: boolean;
  totalMarks?: number;
}

interface AssignmentDisplayProps {
  content: AssignmentData;
  title: string;
  courseId: string;
  assignmentPath: string;
  lessonSlug?: string;
  moduleSlug?: string;
  onNext?: () => void;
  onPrevious?: () => void;
  canGoNext?: boolean;
  canGoPrevious?: boolean;
}

export function AssignmentDisplay({
  content,
  title,
  courseId,
  assignmentPath,
  lessonSlug,
  moduleSlug,
  onNext,
  onPrevious,
  canGoNext = false,
  canGoPrevious = false,
}: AssignmentDisplayProps) {
  const { whoamiUser } = useAuth();
  const { selectedRoleId } = useSidebar();
  const canSubmitAssignment = hasWhoamiPermission(whoamiUser, "Assessments", "Assignment", "Submit", selectedRoleId);
  const { isFocusMode, setIsFocusMode } = useFocusMode();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmissionForm, setShowSubmissionForm] = useState(false);
  const [submissions, setSubmissions] = useState<
    Record<string, AssignmentSubmission>
  >({});
  const [existingSubmission, setExistingSubmission] =
    useState<ApiAssignmentSubmission | null>(null);
  const [submissionStats, setSubmissionStats] = useState<any>(null);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  // Unified progress tracking
  const { markAssignmentStarted, markAssignmentCompleted } =
    useAssignmentProgressTracking(courseId, lessonSlug || "", moduleSlug);
  const { trackFileCompletion } = useUnifiedProgress();

  // Debug: Log the content to see what we're receiving
  useEffect(() => {
    console.log("AssignmentDisplay - Received props:", {
      content,
      title,
      courseId,
      assignmentPath,
      lessonSlug,
      moduleSlug,
    });
  }, [content, title, courseId, assignmentPath, lessonSlug, moduleSlug]);

  // Track assignment progress when user starts working on assignment
  useEffect(() => {
    if (showSubmissionForm && lessonSlug) {
      console.log(
        "📝 Assignment started - marking lesson as in progress:",
        lessonSlug
      );
      markAssignmentStarted().catch((error) => {
        console.error("Failed to mark assignment as started:", error);
      });
    }
  }, [showSubmissionForm, lessonSlug, markAssignmentStarted]);

  // Fetch existing submissions when component mounts
  useEffect(() => {
    const fetchExistingSubmissions = async () => {
      if (!courseId || !assignmentPath) return;

      setLoadingSubmissions(true);
      try {
        const assignmentData =
          await assignmentSubmissionApi.getAssignmentWithSubmissions(
            courseId,
            assignmentPath
          );

        console.log("Assignment data received:", assignmentData);

        // Check if user has previous submissions (with null safety)
        if (
          assignmentData?.userSubmissions &&
          Array.isArray(assignmentData.userSubmissions) &&
          assignmentData.userSubmissions.length > 0
        ) {
          const latestSubmission = assignmentData.userSubmissions[0];
          setExistingSubmission(latestSubmission);

          // Pre-populate form with previous submission
          populateFormWithSubmission(latestSubmission);
        }

        // Set submission stats (with null safety)
        if (assignmentData?.submissionStats) {
          setSubmissionStats(assignmentData.submissionStats);
        }
      } catch (error) {
        console.error("Failed to load existing submissions:", error);
        // Don't show error toast for this - it's not critical
      } finally {
        setLoadingSubmissions(false);
      }
    };

    fetchExistingSubmissions();
  }, [courseId, assignmentPath]);

  // Function to map file extensions to human-readable names
  const getFileTypeDisplayName = (fileType: string): string => {
    const fileTypeMap: { [key: string]: string } = {
      docx: "Word Document",
      pdf: "PDF File",
      xlsx: "Spreadsheet",
      doc: "Word Document",
      ppt: "PowerPoint Presentation",
      pptx: "PowerPoint Presentation",
      txt: "Text File",
      jpg: "Image",
      jpeg: "Image",
      png: "Image",
      gif: "Image",
      mp4: "Video",
      avi: "Video",
      mov: "Video",
      mp3: "Audio",
      wav: "Audio",
    };

    return fileTypeMap[fileType.toLowerCase()] || fileType.toUpperCase();
  };

  // Handle different content structures
  let items: AssignmentItem[] = [];
  let settings: AssignmentSettings | undefined;
  let description: string = "";
  let instructions: string = "";
  let totalMarks: number | undefined = undefined;

  // Extract content from the structure - handle both nested and direct structures
  const contentData = content as any; // Use any to avoid type inference issues

  // Handle deeply nested structure: content.content.content (new API format)
  if (contentData.content?.content?.type === "assignment") {
    const assignmentContent = contentData.content.content;
    description = assignmentContent.description || "";
    instructions = assignmentContent.instructions || "";
    totalMarks = assignmentContent.totalMarks;

    if (
      assignmentContent.requirements &&
      Array.isArray(assignmentContent.requirements)
    ) {
      items = assignmentContent.requirements;
    }

    if (assignmentContent.settings) {
      settings = assignmentContent.settings;
    }
  } else if (contentData.content) {
    // Content is nested under 'content' property (from DigitalOcean)
    description = contentData.content.description || "";
    instructions = contentData.content.instructions || "";
    totalMarks = contentData.content.totalMarks;

    if (
      contentData.content.requirements &&
      Array.isArray(contentData.content.requirements)
    ) {
      items = contentData.content.requirements;
    }

    if (contentData.content.settings) {
      settings = contentData.content.settings;
    }
  } else {
    // Direct content structure (content at root level)
    description = contentData.description || "";
    instructions = contentData.instructions || "";
    totalMarks = contentData.totalMarks;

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
    items = [
      {
        id: "default",
        type: "text",
        title: title || "Assignment",
        description:
          description ||
          instructions ||
          "Complete this assignment as instructed.",
        required: true,
        content: description || instructions,
      },
    ];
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

  const handleEntryPointChange = (
    requirementId: string,
    entryPoint: string
  ) => {
    setSubmissions((prev) => ({
      ...prev,
      [requirementId]: {
        ...prev[requirementId],
        requirementId,
        type: "code",
        entryPoint: entryPoint,
      },
    }));
  };

  const populateFormWithSubmission = (submission: ApiAssignmentSubmission) => {
    // Pre-populate form fields with previous submission data
    submission.requirementResults.forEach((result) => {
      if (result.type === "file" && result.details.fileName) {
        // Create a mock file object for display
        const mockFile = new File([], result.details.fileName, {
          type: "application/octet-stream",
        });
        handleFileSelect(result.requirementId, mockFile);
      }

      if (result.type === "link" && result.details.url) {
        handleLinkSubmit(result.requirementId, result.details.url);
      }

      if (result.type === "code" && result.details.url) {
        handleLinkSubmit(result.requirementId, result.details.url);
      }

      if (result.type === "code" && result.details.fileName) {
        // Handle code file submission with optional entry point
        const mockFile = new File([], result.details.fileName, {
          type: "application/octet-stream",
        });
        handleFileSelect(result.requirementId, mockFile);

        const details = result.details as any;
        if (details.entryPoint) {
          handleEntryPointChange(result.requirementId, details.entryPoint);
        }
      }

      if (result.type === "text" && result.details.content) {
        handleTextChange(result.requirementId, result.details.content);
      }
    });
  };

  const handleFileSelect = (requirementId: string, file: File | null) => {
    setSubmissions((prev) => ({
      ...prev,
      [requirementId]: {
        requirementId,
        type: "file",
        content: file,
      },
    }));
  };

  const handleTextChange = (requirementId: string, text: string) => {
    setSubmissions((prev) => ({
      ...prev,
      [requirementId]: {
        requirementId,
        type: "text",
        content: text,
      },
    }));
  };

  const handleLinkSubmit = (requirementId: string, url: string) => {
    setSubmissions((prev) => ({
      ...prev,
      [requirementId]: {
        requirementId,
        type: "link",
        content: url,
      },
    }));
  };

  const validateCodeUrl = (
    url: string
  ): { isValid: boolean; error?: string } => {
    if (!url) return { isValid: true }; // Empty is valid (optional)

    // Check if URL has protocol
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      return {
        isValid: false,
        error: "URL must start with http:// or https://",
      };
    }

    // Check if it's a GitHub or GitLab URL
    const githubPattern = /^https:\/\/github\.com\/[^\/]+\/[^\/]+/;
    const gitlabPattern = /^https:\/\/gitlab\.com\/[^\/]+\/[^\/]+/;

    if (!githubPattern.test(url) && !gitlabPattern.test(url)) {
      return {
        isValid: false,
        error: "Only GitHub and GitLab repository URLs are accepted",
      };
    }

    return { isValid: true };
  };

  const validateSubmissions = () => {
    const requiredRequirements = items.filter((req) => req.required);
    const hasAllRequired = requiredRequirements.every((req) => {
      const submission = submissions[req.id || ""];
      return (
        submission && submission.content !== null && submission.content !== ""
      );
    });

    // Additional validation for code submissions (only on submit)
    const codeSubmissions = Object.values(submissions).filter(
      (sub) => sub.type === "code"
    );
    for (const submission of codeSubmissions) {
      if (typeof submission.content === "string" && submission.content.trim()) {
        const urlValidation = validateCodeUrl(submission.content);
        if (!urlValidation.isValid) {
          toast.error(`Code submission error: ${urlValidation.error}`);
          return false;
        }
      }
    }

    return hasAllRequired;
  };

  const refreshSubmissionData = async () => {
    if (!courseId || !assignmentPath) return;

    try {
      const assignmentData =
        await assignmentSubmissionApi.getAssignmentWithSubmissions(
          courseId,
          assignmentPath
        );
      console.log("Refreshed assignment data:", assignmentData);

      if (
        assignmentData?.userSubmissions &&
        Array.isArray(assignmentData.userSubmissions) &&
        assignmentData.userSubmissions.length > 0
      ) {
        const latestSubmission = assignmentData.userSubmissions[0];
        setExistingSubmission(latestSubmission);
      }

      if (assignmentData?.submissionStats) {
        setSubmissionStats(assignmentData.submissionStats);
      }
    } catch (error) {
      console.error("Failed to refresh submission data:", error);
    }
  };

  const handleSubmit = async () => {
    if (!validateSubmissions()) {
      toast.error("Please complete all required fields before submitting.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Convert submissions to API format
      const submissionArray = Object.values(submissions).filter(
        (sub) => sub.content !== null && sub.content !== ""
      );

      const requirementSubmissions: AssignmentSubmissionRequirement[] =
        submissionArray.map((submission) => {
          const requirement = items.find(
            (item) => item.id === submission.requirementId
          );

          if (
            submission.type === "file" &&
            submission.content instanceof File
          ) {
            return {
              requirementId: submission.requirementId,
              type: "file",
              fileName: submission.content.name,
            };
          } else if (submission.type === "link") {
            return {
              requirementId: submission.requirementId,
              type: "link",
              url: submission.content as string,
              description: requirement?.description || "",
            };
          } else if (submission.type === "text") {
            return {
              requirementId: submission.requirementId,
              type: "text",
              content: submission.content as string,
            };
          } else if (submission.type === "code") {
            // Code can be either a file or a URL - prioritize file if both are present
            if (submission.content instanceof File) {
              return {
                requirementId: submission.requirementId,
                type: "code",
                entryPoint: submission.entryPoint || undefined, // Optional - fileName auto-detected by backend
              };
            } else if (
              typeof submission.content === "string" &&
              submission.content.trim()
            ) {
              return {
                requirementId: submission.requirementId,
                type: "code",
                url: submission.content as string,
              };
            }
          }

          return {
            requirementId: submission.requirementId,
            type: submission.type,
            content: submission.content as string,
          };
        });

      // Get files for upload (both regular files and code files)
      const files = submissionArray
        .filter((sub) => sub.content instanceof File)
        .map((sub) => sub.content as File);

      // Submit to API
      const response = await assignmentSubmissionApi.submitAssignment({
        courseId,
        assignmentPath,
        requirementSubmissions,
        files,
        metadata: {
          submissionNotes: `Assignment submission for ${title}`,
        },
      });

      toast.success("Assignment submitted successfully!");
      setShowSubmissionForm(false);

      // Track assignment file completion ONLY after successful submission
      if (lessonSlug && assignmentPath) {
        console.log(
          "📝 Assignment submitted successfully - tracking file completion:",
          { lessonSlug, assignmentPath, moduleSlug }
        );
        try {
          // Extract score and passed status from response if available
          const score = (response as any)?.grading?.grade;
          const passed = score !== undefined ? score >= 70 : undefined; // Assuming 70% is passing
          const timeSpent =
            Math.floor(Date.now() / 1000) - Math.floor(Date.now() / 1000); // Placeholder - could track actual time

          // Use the assignmentPath as fileId - it already contains module/lesson structure
          // assignmentPath format: "module-1/lesson-1/test" (without .json extension)
          // This allows trackFileCompletion to extract moduleSlug correctly
          let fileId = assignmentPath;
          
          // Ensure fileId contains module information
          // If assignmentPath doesn't have module (shouldn't happen), prepend moduleSlug if available
          if (!fileId.includes("/") && moduleSlug && lessonSlug) {
            // Reconstruct path with module: "module-X/lesson-Y/filename"
            const fileName = assignmentPath.split("/").pop() || assignmentPath;
            fileId = `${moduleSlug}/${lessonSlug}/${fileName}`;
            console.log("⚠️ Reconstructed fileId with moduleSlug:", fileId);
          }

          await trackFileCompletion(fileId, "assignment", {
            timeSpent,
            score,
            passed,
            submissionId: (response as any)?.submissionId,
            completedViaSubmission: true,
            // Pass moduleSlug in metadata as fallback for extraction
            moduleSlug: moduleSlug,
          });
          console.log(
            "✅ Assignment file completion tracked successfully (via submission)"
          );
          // Note: Progress refresh is now handled by trackFileCompletion function
        } catch (error) {
          console.error("Failed to track assignment file completion:", error);
          // Don't show error toast for progress tracking failure - submission was successful
        }
      }

      // Refresh submission data to show the latest submission
      await refreshSubmissionData();

      // You might want to call onNext here or handle navigation
      // onNext?.();
    } catch (error) {
      console.error("Submission error:", error);
      toast.error("Failed to submit assignment. Please try again.");
    } finally {
      setIsSubmitting(false);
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
        <FocusModeButton />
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
                  <p className="text-sm font-medium text-blue-900 mb-3">
                    Assignment Details:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Total Marks */}
                    {totalMarks !== undefined && totalMarks !== null && (
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-blue-600" />
                        <div>
                          <p className="text-xs font-medium text-blue-700">
                            Total Marks
                          </p>
                          <p className="text-sm text-blue-800 font-semibold">
                            {totalMarks}
                          </p>
                        </div>
                      </div>
                    )}
                    {/* Due Date */}
                    {settings.dueDate && (
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-blue-600" />
                        <div>
                          <p className="text-xs font-medium text-blue-700">
                            Due Date
                          </p>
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
                          <p className="text-xs font-medium text-blue-700">
                            Time Limit
                          </p>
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
                          <p className="text-xs font-medium text-blue-700">
                            Group Size
                          </p>
                          <p className="text-sm text-blue-800">
                            Up to {settings.maxGroupSize}{" "}
                            {settings.maxGroupSize === 1 ? "person" : "people"}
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

                      {settings.allowLateSubmission &&
                        settings.latePenalty &&
                        settings.latePenalty > 0 && (
                          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                            <p className="text-sm text-yellow-700">
                              Late submissions are allowed with a{" "}
                              {settings.latePenalty}% penalty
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
              <CardTitle className="text-sm font-semibold">
                Assignment Content
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Assignment Description */}
              {description && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">
                    Description:
                  </h4>
                  <p className="text-sm text-gray-700">{description}</p>
                </div>
              )}

              {/* Assignment Requirements */}
              {items.length > 0 && (
                <div className="space-y-4">
                  <h4 className="text-sm font-medium text-gray-900">
                    Requirements:
                  </h4>

                  {items.map((item, index) => (
                    <div
                      key={item.id || index}
                      className="border border-gray-200 rounded-lg p-4"
                    >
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
                          {item.marks !== undefined && item.marks !== null && (
                            <Badge variant="secondary" className="text-xs">
                              {item.marks} marks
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
                          <p>
                            <strong>Max Length:</strong> {item.maxLength}{" "}
                            characters
                          </p>
                        )}
                        {item.fileTypes && item.fileTypes.length > 0 && (
                          <p>
                            <strong>File Types:</strong>{" "}
                            {item.fileTypes
                              .map(getFileTypeDisplayName)
                              .join(", ")}
                          </p>
                        )}
                        {item.maxFileSize && (
                          <p>
                            <strong>Max File Size:</strong> {item.maxFileSize}MB
                          </p>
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

                      {/* Submission Components - Show when assignment is started */}
                      {showSubmissionForm && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          {item.type === "file" && (
                            <AssignmentFileUpload
                              requirement={item as any}
                              onFileSelect={(file: File | null) =>
                                handleFileSelect(item.id || "", file)
                              }
                              selectedFile={
                                (submissions[item.id || ""]?.content as File) ||
                                null
                              }
                              isUploading={isSubmitting}
                            />
                          )}

                          {item.type === "text" && (
                            <AssignmentTextSubmission
                              requirement={item as any}
                              onTextChange={(text: string) =>
                                handleTextChange(item.id || "", text)
                              }
                              initialValue={
                                (submissions[item.id || ""]
                                  ?.content as string) || ""
                              }
                            />
                          )}

                          {item.type === "link" && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                              <p className="text-sm text-blue-700 mb-2">
                                <strong>External Link Submission:</strong>
                              </p>
                              <p className="text-sm text-blue-600 mb-3">
                                Complete your work using the external link:{" "}
                                {item.url}
                              </p>

                              <div className="space-y-3">
                                <div>
                                  <label className="text-xs font-medium text-blue-700 block mb-1">
                                    Assignment Link:
                                  </label>
                                  <a
                                    href={item.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm text-blue-600 hover:text-blue-800 underline break-all"
                                  >
                                    {item.url}
                                  </a>
                                </div>

                                <div>
                                  <label className="text-xs font-medium text-blue-700 block mb-1">
                                    Submit your completed work link:
                                  </label>
                                  <input
                                    type="url"
                                    placeholder="Paste the link to your completed work here..."
                                    className="w-full p-2 border border-blue-300 rounded text-sm"
                                    onChange={(e) =>
                                      handleLinkSubmit(
                                        item.id || "",
                                        e.target.value
                                      )
                                    }
                                    value={
                                      (submissions[item.id || ""]
                                        ?.content as string) || ""
                                    }
                                  />
                                </div>
                              </div>
                            </div>
                          )}

                          {item.type === "code" && (
                            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                              <p className="text-sm text-gray-700 mb-2">
                                <strong>Code Submission:</strong>
                              </p>
                              <p className="text-xs text-gray-600 mb-3">
                                Submit your code implementation as a file upload
                                or provide a URL to your code repository.
                              </p>

                              <div className="space-y-3">
                                {/* File Upload Option */}
                                <div className="bg-white border border-gray-300 rounded p-3">
                                  <p className="text-xs text-gray-500 mb-2">
                                    Option 1: Upload Code File
                                  </p>
                                  <div className="space-y-3">
                                    <AssignmentFileUpload
                                      requirement={
                                        {
                                          ...item,
                                          fileTypes: [
                                            "js",
                                            "ts",
                                            "py",
                                            "java",
                                            "cpp",
                                            "c",
                                            "cs",
                                            "php",
                                            "rb",
                                            "go",
                                            "rs",
                                            "swift",
                                            "kt",
                                            "scala",
                                            "r",
                                            "m",
                                            "sql",
                                            "html",
                                            "css",
                                            "xml",
                                            "json",
                                            "yaml",
                                            "yml",
                                            "md",
                                            "txt",
                                            "zip",
                                          ],
                                          maxFileSize: 10,
                                        } as any
                                      }
                                      onFileSelect={(file: File | null) => {
                                        // For code submissions, clear URL content when uploading file
                                        if (file) {
                                          setSubmissions((prev) => ({
                                            ...prev,
                                            [item.id || ""]: {
                                              requirementId: item.id || "",
                                              type: "code",
                                              content: file,
                                              entryPoint:
                                                prev[item.id || ""]
                                                  ?.entryPoint || "",
                                            },
                                          }));
                                        } else {
                                          handleFileSelect(item.id || "", file);
                                        }
                                      }}
                                      selectedFile={
                                        submissions[item.id || ""]
                                          ?.content instanceof File
                                          ? (submissions[item.id || ""]
                                              ?.content as File)
                                          : null
                                      }
                                      isUploading={isSubmitting}
                                    />

                                    <div>
                                      <label className="text-xs font-medium text-gray-700 block mb-1">
                                        Entry Point (optional):
                                      </label>
                                      <input
                                        type="text"
                                        placeholder="src/main.py, index.js, main.cpp, etc."
                                        className="w-full p-2 border border-gray-300 rounded text-xs"
                                        onChange={(e) =>
                                          handleEntryPointChange(
                                            item.id || "",
                                            e.target.value
                                          )
                                        }
                                        value={
                                          submissions[item.id || ""]
                                            ?.entryPoint || ""
                                        }
                                      />
                                      <p className="text-xs text-gray-500 mt-1">
                                        Specify the main file or entry point of
                                        your code. File name will be
                                        auto-detected from your ZIP file.
                                      </p>
                                    </div>
                                  </div>
                                </div>

                                {/* URL Option */}
                                <div className="bg-white border border-gray-300 rounded p-3">
                                  <p className="text-xs text-gray-500 mb-2">
                                    Option 2: Submit Code Repository URL
                                  </p>
                                  <div>
                                    <label className="text-xs font-medium text-gray-700 block mb-1">
                                      Repository URL:
                                    </label>
                                    <input
                                      type="url"
                                      placeholder="https://github.com/username/repo"
                                      className="w-full p-2 border border-gray-300 rounded text-xs"
                                      onChange={(e) => {
                                        const url = e.target.value;
                                        // For code submissions, clear file content when entering URL
                                        setSubmissions((prev) => ({
                                          ...prev,
                                          [item.id || ""]: {
                                            requirementId: item.id || "",
                                            type: "code",
                                            content: url,
                                            entryPoint:
                                              prev[item.id || ""]?.entryPoint ||
                                              "",
                                          },
                                        }));
                                      }}
                                      onBlur={(e) => {
                                        // Only validate on blur (when user finishes typing)
                                        const url = e.target.value;
                                        if (url.trim()) {
                                          const validation =
                                            validateCodeUrl(url);
                                          if (!validation.isValid) {
                                            toast.error(
                                              `Code submission error: ${validation.error}`
                                            );
                                          }
                                        }
                                      }}
                                      value={
                                        typeof submissions[item.id || ""]
                                          ?.content === "string"
                                          ? (submissions[item.id || ""]
                                              ?.content as string)
                                          : ""
                                      }
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                      Provide a link to your GitHub or GitLab
                                      repository (must start with https://).
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Submission Status - Hide when form is shown */}
          {submissionStats && !showSubmissionForm && (
            <Card className="border border-gray-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">
                  Submission Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                {submissionStats.submittedCount > 0 ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm font-medium text-green-700">
                        Assignment Submitted
                      </span>
                    </div>

                    {existingSubmission && (
                      <div className="space-y-2 text-sm text-gray-600">
                        <p>
                          <strong>Submitted:</strong>{" "}
                          {formatDueDate(existingSubmission.submittedAt)}
                        </p>
                        <p>
                          <strong>Status:</strong> {existingSubmission.status}
                        </p>

                        {existingSubmission.grading?.grade !== undefined && (
                          <p>
                            <strong>Grade:</strong>{" "}
                            {existingSubmission.grading.grade}%
                          </p>
                        )}

                        {existingSubmission.grading?.feedback && (
                          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm font-medium text-gray-700 mb-1">
                              Feedback:
                            </p>
                            <p className="text-sm text-gray-600">
                              {existingSubmission.grading.feedback}
                            </p>
                          </div>
                        )}

                        {submissionStats.isLate && (
                          <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <p className="text-sm text-yellow-700">
                              <strong>Late Submission:</strong> This assignment
                              was submitted after the due date.
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Display Submitted Content */}
                    {existingSubmission &&
                    existingSubmission.requirementResults &&
                    existingSubmission.requirementResults.length > 0 ? (
                      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <h4 className="text-sm font-semibold text-blue-800 mb-3">
                          Your Submitted Work
                        </h4>
                        <div className="space-y-3">
                          {existingSubmission.requirementResults.map(
                            (result, index) => (
                              <div
                                key={index}
                                className="flex items-center justify-between p-3 bg-white rounded border"
                              >
                                <div className="flex-1">
                                  <p className="text-sm font-medium text-gray-700">
                                    {result.type === "file" &&
                                      "📄 File Submission"}
                                    {result.type === "link" &&
                                      "🔗 Link Submission"}
                                    {result.type === "text" &&
                                      "📝 Text Submission"}
                                    {result.type === "code" &&
                                      "💻 Code Submission"}
                                  </p>
                                  {result.type === "file" &&
                                    result.details?.fileName && (
                                      <p className="text-sm text-gray-600 mt-1">
                                        File: {result.details.fileName}
                                      </p>
                                    )}
                                  {result.type === "link" &&
                                    result.details?.url && (
                                      <p className="text-sm text-gray-600 mt-1">
                                        URL: {result.details.url}
                                      </p>
                                    )}
                                  {result.type === "text" &&
                                    ((result.details as any)?.textContent ||
                                      result.details?.content) && (
                                      <div className="mt-1">
                                        <p className="text-sm text-gray-600">
                                          Content:
                                        </p>
                                        <p className="text-sm text-gray-500 bg-gray-50 p-2 rounded mt-1 max-h-20 overflow-y-auto">
                                          {(result.details as any)
                                            .textContent ||
                                            result.details.content}
                                        </p>
                                      </div>
                                    )}
                                  {result.type === "code" &&
                                    ((result.details as any)?.repositoryUrl ||
                                      result.details?.content) && (
                                      <div className="mt-1">
                                        <p className="text-sm text-gray-600">
                                          {(result.details as any).repositoryUrl
                                            ? "Repository URL:"
                                            : "Code:"}
                                        </p>
                                        <p className="text-sm text-gray-500 bg-gray-50 p-2 rounded mt-1">
                                          {(result.details as any)
                                            .repositoryUrl ||
                                            result.details.content}
                                        </p>
                                      </div>
                                    )}
                                </div>
                                <div className="ml-3">
                                  {result.type === "file" &&
                                    result.details?.uploadUrl && (
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                          window.open(
                                            result.details.uploadUrl,
                                            "_blank"
                                          )
                                        }
                                        className="text-blue-600 hover:text-blue-700"
                                      >
                                        <Download className="w-4 h-4 mr-1" />
                                        Download
                                      </Button>
                                    )}
                                  {result.type === "link" &&
                                    result.details?.url && (
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                          window.open(
                                            result.details.url,
                                            "_blank"
                                          )
                                        }
                                        className="text-blue-600 hover:text-blue-700"
                                      >
                                        <Link className="w-4 h-4 mr-1" />
                                        Open Link
                                      </Button>
                                    )}
                                  {result.type === "code" &&
                                    (result.details as any)?.repositoryUrl && (
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                          window.open(
                                            (result.details as any)
                                              .repositoryUrl,
                                            "_blank"
                                          )
                                        }
                                        className="text-blue-600 hover:text-blue-700"
                                      >
                                        <Link className="w-4 h-4 mr-1" />
                                        Open Repository
                                      </Button>
                                    )}
                                  {result.type === "code" &&
                                    (result.details as any)?.downloadUrl && (
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                          window.open(
                                            (result.details as any).downloadUrl,
                                            "_blank"
                                          )
                                        }
                                        className="text-blue-600 hover:text-blue-700"
                                      >
                                        <Download className="w-4 h-4 mr-1" />
                                        Download
                                      </Button>
                                    )}
                                </div>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    ) : (
                      existingSubmission && (
                        <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                          <h4 className="text-sm font-semibold text-gray-700 mb-2">
                            Your Submitted Work
                          </h4>
                          <p className="text-sm text-gray-600">
                            Assignment submitted successfully, but no detailed
                            submission content is available to display.
                          </p>
                        </div>
                      )
                    )}

                    {submissionStats.canSubmit && (
                      <div className="pt-3 border-t border-gray-200">
                        <Button
                          onClick={() => setShowSubmissionForm(true)}
                          variant="outline"
                          className="w-full"
                        >
                          Resubmit Assignment (
                          {submissionStats.remainingAttempts} attempts
                          remaining)
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                      <span className="text-sm font-medium text-gray-600">
                        Not Submitted
                      </span>
                    </div>
                    {canSubmitAssignment && (
                      <>
                        <Button
                          onClick={() => setShowSubmissionForm(true)}
                          className="px-8"
                        >
                          Start Assignment
                        </Button>
                        <p className="text-sm text-gray-600 mt-2">
                          Click to begin working on this assignment
                        </p>
                      </>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Start Assignment Button (fallback if no submission stats) */}
          {!submissionStats && items.length > 0 && !showSubmissionForm && canSubmitAssignment && (
            <div className="text-center py-8">
              <Button
                onClick={() => setShowSubmissionForm(true)}
                className="px-8"
              >
                Start Assignment
              </Button>
              <p className="text-sm text-gray-600 mt-2">
                Click to begin working on this assignment
              </p>
            </div>
          )}

          {/* Submit Button - Show when assignment is started */}
          {showSubmissionForm && items.length > 0 && (
            <div className="pt-6 border-t border-gray-200">
              <Button
                onClick={handleSubmit}
                disabled={!validateSubmissions() || isSubmitting}
                className="w-full"
              >
                {isSubmitting ? "Submitting..." : "Submit Assignment"}
              </Button>

              {!validateSubmissions() && (
                <p className="text-xs text-red-600 mt-2 text-center">
                  Please complete all required fields before submitting.
                </p>
              )}
            </div>
          )}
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
