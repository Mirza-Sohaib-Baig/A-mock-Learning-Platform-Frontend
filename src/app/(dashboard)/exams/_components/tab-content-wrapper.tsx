import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { learnerCoursesApi } from "@/services/learner-courses-api";
import { useQuery } from "@tanstack/react-query";
import React from "react";
import ScheduleExamDialog from "./schedule-exam-dialog";

export function TabContentWrapper({
  children,
  tabName,
  onSearchChange,
  onCourseChange,
  searchValue = "",
  selectedCourse = "all",
}: {
  children: React.ReactNode;
  tabName: string;
  onSearchChange?: (value: string) => void;
  onCourseChange?: (value: string) => void;
  searchValue?: string;
  selectedCourse?: string;
}) {
  // Fetch learner's enrolled courses for the filter dropdown using specialized API
  const {
    data: coursesData,
    isLoading: isLoadingCourses,
    error: coursesError,
  } = useQuery({
    queryKey: ["enrolled-courses-filter"],
    queryFn: () => learnerCoursesApi.getCourses({ tab: 'enrolled' }),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    retry: 2,
  });

  // Transform courses data for dropdown
  const courses = React.useMemo(() => {
    if (!coursesData?.courses) return [];
    
    return coursesData.courses.map((course: any) => ({
      value: course.courseId,
      label: course.name || course.title || 'Unnamed Course',
    }));
  }, [coursesData?.courses]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearchChange?.(e.target.value);
  };

  const handleCourseChange = (value: string) => {
    onCourseChange?.(value);
  };

  return (
    <div className="flex flex-col gap-3 mt-3">
      <div className="flex items-center justify-between">
        <Input
          type="text"
          placeholder={tabName === "Past" ? "Search exams..." : "Search exams..."}
          className="w-full max-w-xs"
          value={searchValue}
          onChange={handleSearchChange}
        />

        <div className="flex items-center gap-2">
          {isLoadingCourses ? (
            <Skeleton className="h-10 min-w-50" />
          ) : coursesError ? (
            <div className="text-xs text-red-500 min-w-50">
              Failed to load courses
            </div>
          ) : (
            <Select value={selectedCourse} onValueChange={handleCourseChange}>
              <SelectTrigger className="min-w-50">
                <SelectValue placeholder="Course" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Courses</SelectItem>
                {!courses || courses.length === 0 ? (
                  <SelectItem value="no-courses" disabled>
                    No courses found
                  </SelectItem>
                ) : (
                  courses.map((course: { value: string; label: string }) => (
                    <SelectItem key={course.value} value={course.value}>
                      {course.label}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          )}

          {tabName === "Upcoming" ? (
            <ScheduleExamDialog
              title="Schedule Exam"
              description="Schedule a new exam for your course"
              showPaymentNotice
            >
              <Button>Schedule Exam</Button>
            </ScheduleExamDialog>
          ) : null}
        </div>
      </div>
      {children}
    </div>
  );
}
