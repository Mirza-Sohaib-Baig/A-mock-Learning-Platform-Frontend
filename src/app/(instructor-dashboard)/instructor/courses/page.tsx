"use client";

import { InstructorHeader } from "@/app/(instructor-dashboard)/_components/instructor-header";
import { useMyCourses } from "@/hooks/use-instructor-courses";
import { useDebouncedSearch } from "@/hooks/use-debounced-search";
import { Course, CourseFilters } from "@/types/course";
import { PaginationInfo } from "@/types/user";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { InstructorCoursesFilters } from "./_components/instructor-courses-filters";
import { InstructorCoursesPagination } from "./_components/instructor-courses-pagination";
import { InstructorCoursesTable } from "./_components/instructor-courses-table";
import { EditCourseModal } from "./_components/edit-course-modal";

export default function InstructorCourses() {
  const searchParams = useSearchParams();
  
  // Use debounced search hook
  const { searchValue, debouncedValue, setSearchValue } = useDebouncedSearch("", 3000);
  
  const [filters, setFilters] = useState<CourseFilters>({
    search: "",
  });

  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);

  // Create and edit modal states
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<any>(null);

  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 1,
    totalEntries: 0,
    entriesPerPage: 10,
  });

  // Use the hook with debounced search value - this will only trigger API calls after debounce delay
  const {
    data: coursesResponse,
    isLoading: loading,
    refetch,
  } = useMyCourses({
    page: pagination.currentPage,
    limit: pagination.entriesPerPage,
    search: debouncedValue,
    sortOrder: "DESC",
  });

  // Extract courses from API response
  const courses = coursesResponse?.data?.items || [];

  // Extract pagination info from API response
  const totalEntries = coursesResponse?.data?.total || 0;
  const totalPages = coursesResponse?.data?.totalPages || 1;

  // Update pagination when data changes
  useEffect(() => {
    setPagination(prev => ({
      ...prev,
      totalPages,
      totalEntries,
    }));
  }, [totalPages, totalEntries]);

  const handleFiltersChange = (newFilters: CourseFilters) => {
    setFilters(newFilters);
    setSearchValue(newFilters.search);
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handlePaginationChange = (newPagination: Partial<PaginationInfo>) => {
    setPagination(prev => ({ ...prev, ...newPagination }));
  };

  const handleSelectCourse = (courseId: string) => {
    setSelectedCourses(prev => 
      prev.includes(courseId) 
        ? prev.filter(id => id !== courseId)
        : [...prev, courseId]
    );
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedCourses(courses.map((course: Course) => course.courseId));
    } else {
      setSelectedCourses([]);
    }
  };

  const handleEditCourse = (courseId: string) => {
    const course = courses.find((c: Course) => c.courseId === courseId);
    setEditingCourse(course);
    setEditModalOpen(true);
  };

  return (
    <>
      <InstructorHeader>
        <div>
          <h5 className="font-semibold text-base text-foreground">My Courses</h5>
          <p className="text-sm text-muted-foreground">Manage and track your courses</p>
        </div>
      </InstructorHeader>
      <div className="flex flex-col min-h-[calc(100vh-64px)] bg-background">
        {/* Fixed Header Section */}
        <div className="p-6 pb-0">
          <InstructorCoursesFilters
            filters={{ ...filters, search: searchValue }}
            onFiltersChange={handleFiltersChange}
            onCreated={refetch}
            courses={courses}
            selectedCourses={selectedCourses
              .map((id) => courses.find((c: Course) => c.courseId === id))
              .filter(Boolean)}
          />
        </div>

        {/* Flexible Content Area */}
        <div className="flex-1 flex flex-col px-6 pb-6">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-muted-foreground">Loading courses...</div>
            </div>
          ) : courses.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-muted-foreground">No courses found</div>
            </div>
          ) : (
            <>
              {/* Table Container - Takes available space */}
              <div className="flex-1 overflow-hidden min-h-0">
                <InstructorCoursesTable
                  courses={courses}
                  selectedCourses={selectedCourses}
                  onSelectCourse={handleSelectCourse}
                  onSelectAll={handleSelectAll}
                  onDeleted={refetch}
                  onEdit={handleEditCourse}
                />
              </div>

              {/* Fixed Bottom Pagination */}
              <div className="mt-4 flex-shrink-0">
                <InstructorCoursesPagination
                  pagination={pagination}
                  onPaginationChange={handlePaginationChange}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Edit Course Modal */}
      <EditCourseModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        course={editingCourse}
        onUpdated={refetch}
      />
    </>
  );
}
