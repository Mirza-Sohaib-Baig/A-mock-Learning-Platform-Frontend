import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useLearnerAssessments } from "@/hooks/use-rq-resilience-learner";
import { RQResilienceAssessment } from "@/types/rq-resilience";
import { AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { TabContentWrapper } from "./tab-content-wrapper";

export function Evaluations() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("all");

  const {
    data: assessments = [],
    isLoading: evaluationsLoading,
    error: evaluationsError,
    refetch,
  } = useLearnerAssessments();

  const router = useRouter();

  // Filter assessments based on search and course
  const filteredAssessments = useMemo(() => {
    let filtered = assessments;

    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (assessment) =>
          assessment.title.toLowerCase().includes(searchLower) ||
          assessment.description?.toLowerCase().includes(searchLower)
      );
    }

    if (selectedCourse !== "all") {
      filtered = filtered.filter(
        (assessment) => assessment.courseId === selectedCourse
      );
    }

    return filtered;
  }, [assessments, searchTerm, selectedCourse]);

  const handleStart = (assessment: RQResilienceAssessment) => {
    // Navigate to start assessment page
    router.push(`/rq-resilience/${assessment.assessmentId}/start`);
  };

  // Check if there are any errors
  const hasError = evaluationsError;
  const errorMessage = evaluationsError?.message || "An error occurred";

  if (hasError) {
    return (
      <TabContentWrapper 
        tabName="Evaluations"
        searchValue={searchTerm}
        selectedCourse={selectedCourse}
        onSearchChange={setSearchTerm}
        onCourseChange={setSelectedCourse}
      >
        <div className="flex flex-col items-center justify-center py-12">
          <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Failed to load evaluations
          </h3>
          <p className="text-sm text-gray-500 mb-4 text-center max-w-sm">
            {errorMessage}
          </p>
          <Button onClick={() => refetch()}>Try Again</Button>
        </div>
      </TabContentWrapper>
    );
  }

  if (evaluationsLoading) {
    return (
      <TabContentWrapper 
        tabName="Evaluations"
        searchValue={searchTerm}
        selectedCourse={selectedCourse}
        onSearchChange={setSearchTerm}
        onCourseChange={setSelectedCourse}
      >
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="w-full border border-gray-200 rounded-lg bg-white shadow-none">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-5 w-12 rounded-full" />
                  </div>
                  <Skeleton className="h-10 w-24" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </TabContentWrapper>
    );
  }

  if (filteredAssessments.length === 0) {
    return (
      <TabContentWrapper 
        tabName="Evaluations"
        searchValue={searchTerm}
        selectedCourse={selectedCourse}
        onSearchChange={setSearchTerm}
        onCourseChange={setSelectedCourse}
      >
        <div className="flex flex-col items-center justify-center py-12">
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
              ? "No matching evaluations found" 
              : "No evaluations"
            }
          </h3>
          <p className="text-sm text-gray-500 text-center max-w-sm">
            {searchTerm || selectedCourse !== "all"
              ? "Try adjusting your search terms or course filter."
              : "You don't have any evaluations yet."
            }
          </p>
        </div>
      </TabContentWrapper>
    );
  }

  return (
    <TabContentWrapper 
      tabName="Evaluations"
      searchValue={searchTerm}
      selectedCourse={selectedCourse}
      onSearchChange={setSearchTerm}
      onCourseChange={setSelectedCourse}
    >
      <div className="space-y-4">
        {filteredAssessments.map((assessment) => (
          <Card
            key={assessment.assessmentId}
            className="w-full border border-gray-200 rounded-lg bg-white shadow-none"
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                  <h3 className="text-base font-semibold text-gray-900">
                    {assessment.title}
                  </h3>
                  <Badge
                    variant="secondary"
                    className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full"
                  >
                    RQ
                  </Badge>
                </div>
                <Button
                  onClick={() => handleStart(assessment)}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Start
                </Button>
              </div>
              {assessment.description && (
                <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                  {assessment.description}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </TabContentWrapper>
  );
}

