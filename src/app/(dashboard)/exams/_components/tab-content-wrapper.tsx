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
import { useLearnerCourses } from "@/hooks/use-learner-courses";
import ScheduleExamDialog from "./schedule-exam-dialog";

export function TabContentWrapper({
  children,
  tabName,
}: {
  children: React.ReactNode;
  tabName: string;
}) {
  // Fetch learner's enrolled courses for the filter dropdown
  const {
    data: coursesData,
    isLoading: isLoadingCourses,
    error: coursesError,
  } = useLearnerCourses();

  // Transform courses data for dropdown
  const courses = coursesData?.courses.map((course) => ({
    value: course.courseId,
    label: course.title,
  }));

  return (
    <div className="flex flex-col gap-3 mt-3">
      <div className="flex items-center justify-between">
        <Input
          type="text"
          placeholder="Search resources..."
          className="w-full max-w-xs"
        />

        <div className="flex items-center gap-2">
          {isLoadingCourses ? (
            <Skeleton className="h-10 min-w-50" />
          ) : coursesError ? (
            <div className="text-xs text-red-500 min-w-50">
              Failed to load courses
            </div>
          ) : (
            <Select>
              <SelectTrigger className="min-w-50">
                <SelectValue placeholder="Course" />
              </SelectTrigger>
              <SelectContent>
                {courses?.length === 0 ? (
                  <SelectItem value="no-courses" disabled>
                    No courses found
                  </SelectItem>
                ) : (
                  courses?.map((course) => (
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
              description="Reschedule an exam for your course"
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
