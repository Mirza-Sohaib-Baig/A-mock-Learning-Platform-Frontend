"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useLearnerAssignmentSubmissionDetail } from "@/hooks/use-learner-assignment-submissions";
import { AlertCircle, ArrowLeft, Download, ExternalLink } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useMemo } from "react";
import { httpClient } from "@/config/http-client";

// Helper function to calculate grade from percentage
function calculateGrade(percentage: number): string {
  if (percentage >= 97) return "A+";
  if (percentage >= 93) return "A";
  if (percentage >= 90) return "A-";
  if (percentage >= 87) return "B+";
  if (percentage >= 83) return "B";
  if (percentage >= 80) return "B-";
  if (percentage >= 77) return "C+";
  if (percentage >= 73) return "C";
  if (percentage >= 70) return "C-";
  if (percentage >= 67) return "D+";
  if (percentage >= 63) return "D";
  if (percentage >= 60) return "D-";
  return "F";
}

export default function AssignmentSubmissionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const instanceId = typeof params.id === "string" ? params.id : undefined;

  const {
    data: submissionResponse,
    isLoading,
    error,
  } = useLearnerAssignmentSubmissionDetail(instanceId, !!instanceId);

  const submissionData = submissionResponse?.data || submissionResponse?.data?.data;

  // Sort requirements by order or ID
  const sortedRequirements = useMemo(() => {
    if (!submissionData?.requirements) return [];
    return [...submissionData.requirements].sort((a, b) => {
      // Try to sort by order if available, otherwise by ID
      return a.id.localeCompare(b.id);
    });
  }, [submissionData?.requirements]);

  // Calculate summary values
  const summary = useMemo(() => {
    if (!submissionData) return null;

    const totalRequirements = sortedRequirements.length;
    const totalScore = submissionData.submission?.score || 0;
    const maxMarks = submissionData.assignment?.totalMarks || 0;
    const percentage = submissionData.submission?.percentage || 0;
    const grade = calculateGrade(percentage);

    return {
      totalRequirements,
      totalScore,
      maxMarks,
      percentage,
      grade,
    };
  }, [submissionData, sortedRequirements.length]);

  const handleDownloadFile = async (downloadUrl: string, fileName: string) => {
    try {
      // Use the downloadUrl from the API response
      const response = await httpClient.get(downloadUrl, {
        responseType: "blob",
      });
      const blob = response.data;
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Failed to download file:", error);
      alert("Failed to download file. Please try again.");
    }
  };

  const handleLinkClick = (url: string) => {
    // Ensure URL has protocol
    let fullUrl = url;
    if (!url.match(/^https?:\/\//i)) {
      fullUrl = `https://${url}`;
    }
    window.open(fullUrl, "_blank", "noopener,noreferrer");
  };

  if (isLoading) {
    return (
      <>
        <Header>
          <div className="flex items-center gap-4 w-full">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/exams")}
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <HeaderTitle>Assignment Submission</HeaderTitle>
          </div>
        </Header>
        <div className="p-6">
          <div className="max-w-4xl mx-auto">
            <Skeleton className="h-8 w-64 mb-6" />
            <div className="space-y-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="p-6">
                  <Skeleton className="h-6 w-32 mb-4" />
                  <Skeleton className="h-24 w-full mb-4" />
                  <Skeleton className="h-24 w-full" />
                </Card>
              ))}
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header>
          <div className="flex items-center gap-4 w-full">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/exams")}
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <HeaderTitle>Assignment Submission</HeaderTitle>
          </div>
        </Header>
        <div className="p-6">
          <div className="max-w-4xl mx-auto">
            <Card className="p-6">
              <div className="flex flex-col items-center justify-center py-12">
                <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Failed to Load Submission
                </h3>
                <p className="text-sm text-gray-500 mb-4 text-center max-w-sm">
                  {error.message || "An error occurred while loading the submission."}
                </p>
                <Button onClick={() => router.back()}>Go Back</Button>
              </div>
            </Card>
          </div>
        </div>
      </>
    );
  }

  if (!submissionData) {
    return (
      <>
        <Header>
          <div className="flex items-center gap-4 w-full">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/exams")}
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <HeaderTitle>Assignment Submission</HeaderTitle>
          </div>
        </Header>
        <div className="p-6">
          <div className="max-w-4xl mx-auto">
            <Card className="p-6">
              <div className="flex flex-col items-center justify-center py-12">
                <p className="text-sm text-gray-500">No submission data available.</p>
              </div>
            </Card>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header>
        <div className="flex items-center gap-4 w-full">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/exams")}
            className="text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <HeaderTitle>All Assessments</HeaderTitle>
        </div>
      </Header>
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          {/* Requirements */}
          <Card className="border border-gray-200 rounded-xl bg-white shadow-none mb-6">
            <CardContent className="p-6">
              <div className="space-y-10">
                {sortedRequirements.map((requirement, index) => {
                  const requirementNumber = String(index + 1).padStart(2, "0");
                  const userSubmission = requirement.userSubmission;
                  const isGraded = submissionData.submission?.status === "graded";

                  return (
                    <div key={requirement.id} className="space-y-3">
                      <div className="text-sm font-semibold text-gray-900">
                        Requirement {requirementNumber}
                      </div>

                      {/* Requirement Title */}
                      <div className="rounded-lg px-5 py-4 bg-[#F5F5F5] border border-[#EAEAEA]">
                        <div className="text-gray-700 font-medium">{requirement.title}</div>
                      </div>

                      {/* Submitted Content */}
                      <div className="rounded-lg px-5 py-4 bg-[#F5F5F5] border border-[#EAEAEA]">
                        {requirement.type === "file" && userSubmission?.fileName ? (
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-gray-700">{userSubmission.fileName}</span>
                              {userSubmission.fileSize && (
                                <span className="text-xs text-gray-500">
                                  ({(parseInt(userSubmission.fileSize) / 1024).toFixed(2)} KB)
                                </span>
                              )}
                            </div>
                            {userSubmission.downloadUrl && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDownloadFile(userSubmission.downloadUrl!, userSubmission.fileName!)}
                              >
                                <Download className="h-4 w-4 mr-2" />
                                Download
                              </Button>
                            )}
                          </div>
                        ) : requirement.type === "link" && userSubmission?.url ? (
                          <div className="flex items-center justify-between">
                            <a
                              href={userSubmission.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => {
                                e.preventDefault();
                                handleLinkClick(userSubmission.url!);
                              }}
                              className="text-blue-600 hover:text-blue-800 underline flex items-center gap-2"
                            >
                              {userSubmission.url}
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          </div>
                        ) : requirement.type === "code" ? (
                          <div className="space-y-3">
                            {userSubmission?.codeContent ? (
                              <pre className="text-gray-700 whitespace-pre-wrap bg-gray-50 p-3 rounded border">
                                {userSubmission.codeContent}
                              </pre>
                            ) : userSubmission?.fileName && userSubmission?.downloadUrl ? (
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className="text-gray-700">{userSubmission.fileName}</span>
                                  {userSubmission.fileSize && (
                                    <span className="text-xs text-gray-500">
                                      ({(parseInt(userSubmission.fileSize) / 1024).toFixed(2)} KB)
                                    </span>
                                  )}
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDownloadFile(userSubmission.downloadUrl!, userSubmission.fileName!)}
                                >
                                  <Download className="h-4 w-4 mr-2" />
                                  Download
                                </Button>
                              </div>
                            ) : (
                              <div className="text-gray-700">No code submitted</div>
                            )}
                          </div>
                        ) : (
                          <div className="text-gray-700">{userSubmission?.textContent || "No answer provided"}</div>
                        )}
                      </div>

                      {/* Grading Info (if graded) */}
                      {isGraded && (
                        <div className="rounded-lg px-5 py-4 bg-blue-50 border border-blue-200">
                          <div className="text-sm text-gray-700">
                            <div className="font-medium mb-1">
                              Marks: {requirement.awardedMarks} / {requirement.maxMarks}
                            </div>
                            {requirement.feedback && (
                              <div className="text-gray-600 mt-2">
                                <span className="font-medium">Feedback: </span>
                                {requirement.feedback}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Overall Feedback */}
          {submissionData.overallFeedback && (
            <Card className="border border-gray-200 rounded-xl bg-white shadow-none mb-6">
              <CardContent className="p-6">
                <div className="text-sm font-semibold text-gray-900 mb-3">Overall Feedback</div>
                <div className="text-gray-700">{submissionData.overallFeedback}</div>
              </CardContent>
            </Card>
          )}

          {/* Summary Table */}
          {summary && (
            <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-4">
                <div className="grid grid-cols-4 gap-4 text-white">
                  <div>
                    <div className="text-xs font-medium opacity-90 mb-1">Total Requirements</div>
                    <div className="text-lg font-semibold">{summary.totalRequirements}</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium opacity-90 mb-1">Total Score</div>
                    <div className="text-lg font-semibold">
                      {summary.totalScore}/{summary.maxMarks}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-medium opacity-90 mb-1">Overall Percentage</div>
                    <div className="text-lg font-semibold">{summary.percentage.toFixed(0)}%</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium opacity-90 mb-1">Grade</div>
                    <div className="text-lg font-semibold">{summary.grade}</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

