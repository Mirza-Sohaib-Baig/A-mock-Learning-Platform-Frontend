import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLearnerAssignmentSubmissions } from "@/hooks/use-learner-assignment-submissions";
import { LearnerAssignmentSubmissionsQueryParams } from "@/services/learner-assignment-submissions-api";
import { AlertCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { TabContentWrapper } from "./tab-content-wrapper";
import { AssignmentSubmissionCard } from "./assignment-submission-card";

export function AssignmentSubmissionsTab() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("all");

  // Build query parameters
  const queryParams: LearnerAssignmentSubmissionsQueryParams = {
    page: 1,
    limit: 100, // Show all submissions on one page for now
  };

  if (selectedCourse !== "all") {
    queryParams.courseId = selectedCourse;
  }

  if (searchTerm.trim()) {
    queryParams.search = searchTerm.trim();
  }

  const {
    data: submissionsResponse,
    isLoading,
    error,
    refetch,
  } = useLearnerAssignmentSubmissions(queryParams);

  // Extract submissions from API response
  const submissions =
    submissionsResponse?.data?.items || submissionsResponse?.data?.data?.items || [];

  // Filter submissions based on search term (if not handled by API)
  const filteredSubmissions = useMemo(() => {
    if (!searchTerm.trim() || queryParams.search) return submissions;

    const searchLower = searchTerm.toLowerCase();
    return submissions.filter(
      (submission) =>
        submission.assignmentTitle.toLowerCase().includes(searchLower) ||
        submission.courseName.toLowerCase().includes(searchLower)
    );
  }, [submissions, searchTerm, queryParams.search]);

  if (error) {
    return (
      <TabContentWrapper
        tabName="Assignment Submissions"
        searchValue={searchTerm}
        selectedCourse={selectedCourse}
        onSearchChange={setSearchTerm}
        onCourseChange={setSelectedCourse}
      >
        <div className="flex flex-col items-center justify-center py-12">
          <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Failed to load submissions
          </h3>
          <p className="text-sm text-gray-500 mb-4 text-center max-w-sm">
            {error.message || "An error occurred while loading your submissions."}
          </p>
          <Button onClick={() => refetch()}>Try Again</Button>
        </div>
      </TabContentWrapper>
    );
  }

  if (isLoading) {
    return (
      <TabContentWrapper
        tabName="Assignment Submissions"
        searchValue={searchTerm}
        selectedCourse={selectedCourse}
        onSearchChange={setSearchTerm}
        onCourseChange={setSelectedCourse}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="bg-white rounded-lg border border-gray-200 p-6">
              <Skeleton className="h-6 w-3/4 mb-4" />
              <Skeleton className="h-4 w-1/2 mb-4" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))}
        </div>
      </TabContentWrapper>
    );
  }

  if (filteredSubmissions.length === 0) {
    return (
      <TabContentWrapper
        tabName="Assignment Submissions"
        searchValue={searchTerm}
        selectedCourse={selectedCourse}
        onSearchChange={setSearchTerm}
        onCourseChange={setSelectedCourse}
      >
        <div className="flex flex-col items-center justify-center py-12 bg-white rounded-lg border border-gray-200">
          <div className="text-gray-400 mb-4">
            <svg
              className="w-16 h-16"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm || selectedCourse !== "all"
              ? "No matching submissions found"
              : "No assignment submissions"}
          </h3>
          <p className="text-sm text-gray-500 text-center max-w-sm">
            {searchTerm || selectedCourse !== "all"
              ? "Try adjusting your search terms or course filter."
              : "You haven't submitted any assignments yet."}
          </p>
        </div>
      </TabContentWrapper>
    );
  }

  return (
    <TabContentWrapper
      tabName="Assignment Submissions"
      searchValue={searchTerm}
      selectedCourse={selectedCourse}
      onSearchChange={setSearchTerm}
      onCourseChange={setSelectedCourse}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredSubmissions.map((submission) => (
          <AssignmentSubmissionCard key={submission.instanceId} submission={submission} />
        ))}
      </div>
    </TabContentWrapper>
  );
}

