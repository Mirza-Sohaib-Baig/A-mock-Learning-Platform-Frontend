"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import {
  CheckCircle2,
  ClipboardList,
  Clock3,
  Target,
  RotateCcw,
  Save,
  AlertCircle,
  CircleChevronLeft,
  Download,
  ExternalLink,
  FileText,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState, useEffect } from "react";
import { useAssignmentSubmissionDetail, useGradeAssignmentSubmission } from "@/hooks/use-assignment-submissions";
import { RequirementGrade, AssignmentSubmissionsApiService } from "@/services/assignment-submissions-api";
import { httpClient } from "@/config/http-client";
import { toast } from "sonner";

export default function AssignmentSubmissionViewPage({
  params,
}: {
  params: Promise<{ id: string }> | { id: string };
}) {
  const router = useRouter();
  const routeParams = useParams<{ id?: string | string[] }>();
  const routeIdRaw = routeParams?.id;
  const routeId =
    typeof routeIdRaw === "string"
      ? routeIdRaw
      : Array.isArray(routeIdRaw)
        ? routeIdRaw[0]
        : undefined;

  // Handle both Promise and direct params
  const paramsId = params instanceof Promise ? undefined : params?.id;
  const instanceId = routeId ?? paramsId;

  // Fetch submission details
  const { data: submissionResponse, isLoading, error, refetch } = useAssignmentSubmissionDetail(
    instanceId,
    !!instanceId
  );
  const submissionData = submissionResponse?.data?.data || submissionResponse?.data;

  // Grading mutation
  const gradeSubmissionMutation = useGradeAssignmentSubmission();

  // State for grading
  const [activeRequirement, setActiveRequirement] = useState<number>(1);
  const [requirementGrades, setRequirementGrades] = useState<Record<string, { marks: number; feedback: string }>>({});
  const [requirementMarksInput, setRequirementMarksInput] = useState<Record<string, string>>({});
  const [overallFeedback, setOverallFeedback] = useState<string>("");

  // Initialize requirement grades from submission data
  useEffect(() => {
    if (submissionData?.requirements) {
      const initialGrades: Record<string, { marks: number; feedback: string }> = {};
      const initialInputs: Record<string, string> = {};
      submissionData.requirements.forEach((req) => {
        const marks = req.awardedMarks ?? 0;
        initialGrades[req.id] = {
          marks,
          feedback: req.feedback || "",
        };
        initialInputs[req.id] = marks > 0 ? marks.toString() : "";
      });
      setRequirementGrades(initialGrades);
      setRequirementMarksInput(initialInputs);
    }
    if (submissionData?.overallFeedback) {
      setOverallFeedback(submissionData.overallFeedback || "");
    }
  }, [submissionData]);

  // Calculate total score from requirement grades
  const totalScore = useMemo(() => {
    return Object.values(requirementGrades).reduce((sum, grade) => sum + (grade.marks || 0), 0);
  }, [requirementGrades]);

  // Calculate percentage
  const percentage = useMemo(() => {
    if (!submissionData?.assignment?.totalMarks) return 0;
    return (totalScore / submissionData.assignment.totalMarks) * 100;
  }, [totalScore, submissionData?.assignment?.totalMarks]);

  // Handle requirement grade input change
  const handleRequirementGradeInputChange = (requirementId: string, value: string) => {
    const requirement = submissionData?.requirements.find((r) => r.id === requirementId);
    if (!requirement) return;

    // Update input value (allow empty string)
    setRequirementMarksInput((prev) => ({
      ...prev,
      [requirementId]: value,
    }));

    // Parse and validate marks
    const numValue = parseFloat(value);
    if (value === "" || isNaN(numValue)) {
      // If empty or invalid, set marks to 0 but keep input empty
      setRequirementGrades((prev) => ({
        ...prev,
        [requirementId]: {
          ...prev[requirementId],
          marks: 0,
        },
      }));
    } else {
      // Validate marks are within range
      const validMarks = Math.max(0, Math.min(numValue, requirement.maxMarks));
      
      setRequirementGrades((prev) => ({
        ...prev,
        [requirementId]: {
          ...prev[requirementId],
          marks: validMarks,
        },
      }));
      
      // Update input to show validated value if it was clamped
      if (validMarks !== numValue) {
        setRequirementMarksInput((prev) => ({
          ...prev,
          [requirementId]: validMarks.toString(),
        }));
      }
    }
  };

  // Handle requirement feedback change
  const handleRequirementFeedbackChange = (requirementId: string, feedback: string) => {
    setRequirementGrades((prev) => ({
      ...prev,
      [requirementId]: {
        ...prev[requirementId],
        feedback,
      },
    }));
  };

  // Handle publish grade
  const handlePublishGrade = async () => {
    if (!instanceId || !submissionData) return;

    // Validate all required requirements have marks assigned
    const requiredRequirements = submissionData.requirements.filter((r) => r.required !== false);
    const missingMarks: string[] = [];
    
    for (const req of requiredRequirements) {
      const grade = requirementGrades[req.id];
      if (!grade || grade.marks === undefined || grade.marks === null) {
        missingMarks.push(req.id);
      }
    }

    if (missingMarks.length > 0) {
      const requirementTitles = missingMarks.map((id) => {
        const req = submissionData.requirements.find((r) => r.id === id);
        return req?.title || id;
      });
      toast.error(`Please assign marks for required requirement(s): ${requirementTitles.join(", ")}`);
      return;
    }

    // Validate marks are within range (0 to maxMarks)
    const invalidMarks: string[] = [];
    for (const req of submissionData.requirements) {
      const grade = requirementGrades[req.id];
      if (grade && grade.marks !== undefined && grade.marks !== null) {
        if (grade.marks < 0 || grade.marks > req.maxMarks) {
          invalidMarks.push(`${req.title} (must be between 0 and ${req.maxMarks})`);
        }
      }
    }

    if (invalidMarks.length > 0) {
      toast.error(`Invalid marks:\n${invalidMarks.join("\n")}`);
      return;
    }

    // Build requirement grades array
    const requirementGradesArray: RequirementGrade[] = submissionData.requirements.map((req) => {
      const grade = requirementGrades[req.id];
      return {
        requirementId: req.id,
        awardedMarks: grade?.marks ?? 0,
        feedback: grade?.feedback?.trim() || undefined,
      };
    });

    try {
      await gradeSubmissionMutation.mutateAsync({
        instanceId,
        request: {
          requirementGrades: requirementGradesArray,
          overallFeedback: overallFeedback?.trim() || undefined,
        },
      });
      // Refetch to get updated data
      refetch();
    } catch (error) {
      // Error is handled by the mutation hook
      console.error("Failed to publish grade:", error);
    }
  };

  if (isLoading) {
    return (
      <>
        <Header showSupport={false}>
          <div className="flex items-center gap-4 w-full">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/instructor/exams")}
              className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100"
            >
              <CircleChevronLeft className="h-4 w-4" />
            </Button>
            <HeaderTitle>Assignment Submission</HeaderTitle>
          </div>
        </Header>
        <div className="p-6">
          <div className="space-y-6">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-96 w-full" />
          </div>
        </div>
      </>
    );
  }

  if (error || !submissionData) {
    return (
      <>
        <Header showSupport={false}>
          <div className="flex items-center gap-4 w-full">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/instructor/exams")}
              className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100"
            >
              <CircleChevronLeft className="h-4 w-4" />
            </Button>
            <HeaderTitle>Assignment Submission</HeaderTitle>
          </div>
        </Header>
        <div className="p-6">
          <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 shadow-none">
            <CardContent className="p-10 text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Failed to load submission
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-300 mb-4">
                {error?.message || "An error occurred while loading the submission"}
              </p>
              <Button onClick={() => refetch()}>Try Again</Button>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  const sortedRequirements = [...(submissionData.requirements || [])].sort((a, b) => {
    // Sort by required first, then by order if available
    if (a.required !== b.required) {
      return a.required ? -1 : 1;
    }
    return 0;
  });
  
  // Check if submission is already graded
  const isGraded = submissionData?.submission?.status?.toLowerCase() === "graded";

  return (
    <>
      <Header showSupport={false}>
        <div className="flex items-center gap-4 w-full">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/instructor/exams")}
            className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100"
          >
            <CircleChevronLeft className="h-4 w-4" />
          </Button>
          <HeaderTitle>Assignment Submission</HeaderTitle>
        </div>
      </Header>

      {/* Responsive scrolling:
          - Mobile/Tablet: page scrolls
          - Desktop (lg+): fixed viewport, both left/right panels scroll internally */}
      <div className="p-6 min-h-[calc(100dvh-56px)] lg:h-[calc(100dvh-56px)] overflow-auto lg:overflow-hidden flex flex-col gap-6">
        {/* Summary */}
        <div>
          <div className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
            Summary
          </div>
          <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 shadow-none">
            <CardContent className="p-0">
              <div className="flex flex-col md:flex-row">
                <div className="flex items-center gap-3 p-5 flex-1">
                  <div className="h-10 w-10 rounded-full bg-[#FFF0E3] dark:bg-orange-950 flex items-center justify-center">
                    <CheckCircle2 className="h-5 w-5 text-[#F97316]" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                      {submissionData.assignment.totalMarks}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-300">
                      Total Marks
                    </div>
                  </div>
                </div>
                <div className="hidden md:block w-px bg-gray-200 dark:bg-gray-700 my-4" />

                {submissionData.assignment.dueDate && (
                  <>
                    <div className="flex items-center gap-3 p-5 flex-1">
                      <div className="h-10 w-10 rounded-full bg-[#E9EEFF] dark:bg-blue-950 flex items-center justify-center">
                        <Clock3 className="h-5 w-5 text-[#3658F5]" />
                      </div>
                      <div className="leading-tight">
                        <div className="text-sm font-semibold text-gray-900 dark:text-white">
                          {format(new Date(submissionData.assignment.dueDate), "MMM dd, yyyy")}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-300">
                          Due Date
                        </div>
                      </div>
                    </div>
                    <div className="hidden md:block w-px bg-gray-200 dark:bg-gray-700 my-4" />
                  </>
                )}

                <div className="flex items-center gap-3 p-5 flex-1">
                  <div className="h-10 w-10 rounded-full bg-[#E8FFF1] dark:bg-emerald-950 flex items-center justify-center">
                    <ClipboardList className="h-5 w-5 text-[#22C55E]" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                      {submissionData.requirements?.length || 0}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-300">
                      Requirements
                    </div>
                  </div>
                </div>
                <div className="hidden md:block w-px bg-gray-200 dark:bg-gray-700 my-4" />

                <div className="flex items-center gap-3 p-5 flex-1">
                  <div className="h-10 w-10 rounded-full bg-[#F1E9FF] dark:bg-violet-950 flex items-center justify-center">
                    <Target className="h-5 w-5 text-[#7C3AED]" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                      {submissionData.assignment.maxAttempts === -1 ? "Unlimited" : submissionData.assignment.maxAttempts}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-300">
                      Max Attempts
                    </div>
                  </div>
                </div>
                <div className="hidden md:block w-px bg-gray-200 dark:bg-gray-700 my-4" />

                <div className="flex items-center gap-3 p-5 flex-1">
                  <div className="h-10 w-10 rounded-full bg-[#E6FFFB] dark:bg-teal-950 flex items-center justify-center">
                    <RotateCcw className="h-5 w-5 text-[#14B8A6]" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                      {submissionData.submission.attemptNumber}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-300">
                      Attempt Number
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="flex-1 min-h-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 lg:grid-rows-1 gap-6 h-full min-h-0">
            {/* Left: Requirements */}
            <Card className="lg:col-span-2 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 shadow-none h-full min-h-0">
              <CardContent className="p-0 h-full">
                <div className="h-full min-h-0 flex flex-col">
                  {/* Desktop: internal scroll */}
                  <div className="flex-1 min-h-0 overflow-y-auto p-6 pr-4">
                    <div className="space-y-10">
                      {sortedRequirements.map((req, index) => {
                        const requirementNumber = index + 1;
                        const isActive = requirementNumber === activeRequirement;
                        
                        return (
                          <div key={req.id} className="space-y-3">
                            <div className="text-sm font-semibold text-gray-900 dark:text-white">
                              {`Requirement ${String(requirementNumber).padStart(2, "0")}${req.required ? " (Required)" : ""}`}
                            </div>

                            <button
                              type="button"
                              onClick={() => setActiveRequirement(requirementNumber)}
                              className={[
                                "w-full text-left rounded-lg px-5 py-4 transition-colors",
                                isActive
                                  ? "bg-gradient-to-r from-[#155BE9] to-[#BD23EF] text-white"
                                  : "bg-[#F5F5F5] dark:bg-gray-800 text-gray-900 dark:text-white",
                              ].join(" ")}
                            >
                              <div className="font-medium mb-1">{req.title}</div>
                              {req.description && (
                                <div 
                                  className="text-sm opacity-90"
                                  dangerouslySetInnerHTML={{ __html: req.description }}
                                />
                              )}
                            </button>

                            <div
                              className={[
                                "rounded-lg px-5 py-4 bg-white dark:bg-gray-900",
                                isActive
                                  ? "border border-[#3B73FF]"
                                  : "border border-[#EAEAEA] dark:border-gray-700",
                              ].join(" ")}
                            >
                              {req.userSubmission ? (
                                <div className="space-y-3">
                                  {req.userSubmission.type === "file" && (
                                    <div className="flex items-center gap-3">
                                      <FileText className="h-5 w-5 text-gray-500" />
                                      <div className="flex-1">
                                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                                          {req.userSubmission.fileName}
                                        </div>
                                        {req.userSubmission.fileSize && (
                                          <div className="text-xs text-gray-500">
                                            {(req.userSubmission.fileSize / 1024).toFixed(2)} KB
                                          </div>
                                        )}
                                      </div>
                                      <button
                                        onClick={async () => {
                                          try {
                                            let blob: Blob;
                                            
                                            // If downloadUrl is provided, extract the path and use httpClient
                                            if (req.userSubmission.downloadUrl) {
                                              // Extract the path from the downloadUrl (remove domain if present)
                                              const urlPath = req.userSubmission.downloadUrl.startsWith('http')
                                                ? new URL(req.userSubmission.downloadUrl).pathname
                                                : req.userSubmission.downloadUrl;
                                              
                                              // Use httpClient to call backend directly
                                              const response = await httpClient.get(urlPath, {
                                                responseType: 'blob',
                                              });
                                              
                                              blob = response.data;
                                            } else {
                                              // Otherwise, use the API service to download
                                              blob = await AssignmentSubmissionsApiService.downloadRequirementFile(
                                                instanceId!,
                                                req.id
                                              );
                                            }
                                            
                                            // Create download link
                                            const url = window.URL.createObjectURL(blob);
                                            const link = document.createElement('a');
                                            link.href = url;
                                            link.download = req.userSubmission.fileName || 'download';
                                            document.body.appendChild(link);
                                            link.click();
                                            document.body.removeChild(link);
                                            window.URL.revokeObjectURL(url);
                                            
                                            toast.success('File download started');
                                          } catch (error) {
                                            console.error('Download error:', error);
                                            toast.error('Failed to download file');
                                          }
                                        }}
                                        className="flex items-center gap-2 px-3 py-2 bg-[#0C5FED] text-white rounded-md hover:bg-[#0C5FED]/90 text-sm"
                                      >
                                        <Download className="h-4 w-4" />
                                        Download
                                      </button>
                                    </div>
                                  )}
                                  {req.userSubmission.type === "link" && (
                                    <div className="space-y-2">
                                      <div className="flex items-center gap-2">
                                        <ExternalLink className="h-4 w-4 text-gray-500" />
                                        <a
                                          href={(() => {
                                            const url = req.userSubmission.url || '';
                                            // If URL doesn't have a protocol, prepend https://
                                            if (url && !url.match(/^https?:\/\//i)) {
                                              return `https://${url}`;
                                            }
                                            return url;
                                          })()}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-[#0C5FED] hover:underline break-all"
                                          onClick={(e) => {
                                            // Ensure it opens in a new tab and doesn't navigate within the app
                                            e.stopPropagation();
                                          }}
                                        >
                                          {req.userSubmission.url}
                                        </a>
                                      </div>
                                      {req.userSubmission.description && (
                                        <div className="text-sm text-gray-700 dark:text-gray-300">
                                          {req.userSubmission.description}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                  {req.userSubmission.type === "text" && (
                                    <div className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                                      {req.userSubmission.textContent || "No text content provided"}
                                    </div>
                                  )}
                                  {req.userSubmission.type === "code" && (
                                    <div className="space-y-3">
                                      {req.userSubmission.codeContent ? (
                                        <pre className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap bg-gray-50 dark:bg-gray-800 p-3 rounded border">
                                          {req.userSubmission.codeContent}
                                        </pre>
                                      ) : req.userSubmission.fileName && req.userSubmission.downloadUrl ? (
                                        <div className="flex items-center gap-3">
                                          <FileText className="h-5 w-5 text-gray-500" />
                                          <div className="flex-1">
                                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                                              {req.userSubmission.fileName}
                                            </div>
                                            {req.userSubmission.fileSize && (
                                              <div className="text-xs text-gray-500">
                                                {(typeof req.userSubmission.fileSize === 'string' 
                                                  ? parseInt(req.userSubmission.fileSize) 
                                                  : req.userSubmission.fileSize) / 1024} KB
                                              </div>
                                            )}
                                          </div>
                                          <button
                                            onClick={async () => {
                                              try {
                                                let blob: Blob;
                                                
                                                // If downloadUrl is provided, extract the path and use httpClient
                                                if (req.userSubmission.downloadUrl) {
                                                  // Extract the path from the downloadUrl (remove domain if present)
                                                  const urlPath = req.userSubmission.downloadUrl.startsWith('http')
                                                    ? new URL(req.userSubmission.downloadUrl).pathname
                                                    : req.userSubmission.downloadUrl;
                                                  
                                                  // Use httpClient to call backend directly
                                                  const response = await httpClient.get(urlPath, {
                                                    responseType: 'blob',
                                                  });
                                                  
                                                  blob = response.data;
                                                } else {
                                                  // Otherwise, use the API service to download
                                                  blob = await AssignmentSubmissionsApiService.downloadRequirementFile(
                                                    instanceId!,
                                                    req.id
                                                  );
                                                }
                                                
                                                // Create download link
                                                const url = window.URL.createObjectURL(blob);
                                                const link = document.createElement('a');
                                                link.href = url;
                                                link.download = req.userSubmission.fileName || 'download';
                                                document.body.appendChild(link);
                                                link.click();
                                                document.body.removeChild(link);
                                                window.URL.revokeObjectURL(url);
                                                
                                                toast.success('File download started');
                                              } catch (error) {
                                                console.error('Download error:', error);
                                                toast.error('Failed to download file');
                                              }
                                            }}
                                            className="flex items-center gap-2 px-3 py-2 bg-[#0C5FED] text-white rounded-md hover:bg-[#0C5FED]/90 text-sm"
                                          >
                                            <Download className="h-4 w-4" />
                                            Download
                                          </button>
                                        </div>
                                      ) : (
                                        <div className="text-sm text-gray-500 dark:text-gray-400 italic">
                                          No code submission provided
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="text-gray-500 dark:text-gray-400 italic">
                                  No submission provided
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Right: Grading */}
            <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 shadow-none h-full min-h-0">
              <CardContent className="p-0 h-full">
                <div className="h-full min-h-0 flex flex-col">
                  <div className="px-4 pt-2 pb-2 border-b border-gray-200 dark:border-gray-700">
                    <div className="text-base font-semibold text-gray-900 dark:text-white">
                      {isGraded ? "Grading Details" : "Grading"}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-300 mt-0.5">
                      {isGraded ? "View the graded submission details." : "Provide marks and feedback for each requirement."}
                    </div>
                  </div>

                  {/* Desktop: internal scroll; actions stay pinned */}
                  <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
                    {/* Assignment Instructions */}
                    {submissionData.assignment.description && (
                      <div>
                        <div className="text-sm font-semibold text-gray-900 dark:text-white mb-4">
                          Assignment Instructions
                        </div>
                        <div 
                          className="text-sm text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-xl p-4"
                          dangerouslySetInnerHTML={{ __html: submissionData.assignment.description }}
                        />
                      </div>
                    )}

                    {/* Per-Requirement Grading - Only show for active requirement */}
                    {sortedRequirements.length > 0 && (() => {
                      const activeRequirementData = sortedRequirements[activeRequirement - 1];
                      if (!activeRequirementData) return null;
                      
                      const grade = requirementGrades[activeRequirementData.id] || { marks: 0, feedback: "" };
                      const inputValue = requirementMarksInput[activeRequirementData.id] ?? (grade.marks > 0 ? grade.marks.toString() : "");
                      
                      return (
                        <div className="space-y-4">
                          <div className="text-sm font-semibold text-gray-900 dark:text-white">
                            Requirement Marks
                          </div>
                          <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="text-sm font-medium text-gray-900 dark:text-white">
                                Requirement {String(activeRequirement).padStart(2, "0")}
                              </div>
                              <div className="text-xs text-gray-400">
                                  Max: {activeRequirementData.maxMarks}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Input
                                type="number"
                                min={0}
                                max={activeRequirementData.maxMarks}
                                value={inputValue}
                                onChange={(e) => !isGraded && handleRequirementGradeInputChange(activeRequirementData.id, e.target.value)}
                                readOnly={isGraded}
                                disabled={isGraded}
                                className="h-10 flex-1"
                                placeholder="Enter marks"
                              />
                              <div className="text-sm text-gray-500 dark:text-gray-300">
                                / {activeRequirementData.maxMarks}
                              </div>
                            </div>
                            <Textarea
                              value={grade.feedback}
                              onChange={(e) => !isGraded && handleRequirementFeedbackChange(activeRequirementData.id, e.target.value)}
                              readOnly={isGraded}
                              disabled={isGraded}
                              placeholder="Add feedback for this requirement..."
                              className="min-h-[60px] text-sm"
                            />
                          </div>
                        </div>
                      );
                    })()}

                    {/* Total Score Display */}
                    <div className="pt-2">
                      <div className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                        Total Score
                      </div>
                      <div className="flex items-center gap-3">
                        <Input
                          value={isGraded ? (submissionData.submission.score?.toFixed(2) || totalScore.toFixed(2)) : totalScore.toFixed(2)}
                          readOnly
                          className="h-12 border-[#3B73FF] focus-visible:ring-0 focus-visible:ring-offset-0 bg-gray-50 dark:bg-gray-800"
                        />
                        <div className="text-gray-500 dark:text-gray-300 font-medium">
                          / {submissionData.assignment.totalMarks}
                        </div>
                      </div>
                      {isGraded && (
                        <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                          Percentage: {submissionData.submission.percentage?.toFixed(2) || percentage.toFixed(2)}%
                        </div>
                      )}
                    </div>

                    {/* Overall Feedback */}
                    <div>
                      <div className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                        Overall Feedback
                      </div>
                      <Textarea
                        value={overallFeedback}
                        onChange={(e) => !isGraded && setOverallFeedback(e.target.value)}
                        readOnly={isGraded}
                        disabled={isGraded}
                        placeholder="Add overall feedback for the learner..."
                        className="min-h-[100px]"
                      />
                    </div>
                  </div>

                  {/* Bottom actions - Only show if not graded */}
                  {!isGraded && (
                    <div className="px-6 pt-3 pb-2 border-t border-gray-200 dark:border-gray-700 flex gap-3">
                      <Button
                        variant="outline"
                        onClick={() => router.push("/instructor/exams")}
                        className="flex-1 h-9 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200"
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handlePublishGrade}
                        disabled={gradeSubmissionMutation.isPending}
                        className="flex-1 h-9 bg-gradient-to-r from-[#155BE9] to-[#BD23EF] hover:from-[#155BE9]/90 hover:to-[#BD23EF]/90 text-white"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        {gradeSubmissionMutation.isPending ? "Publishing..." : "Save & Publish"}
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}

