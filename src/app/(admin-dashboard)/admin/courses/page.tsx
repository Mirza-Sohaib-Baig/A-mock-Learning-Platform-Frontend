"use client";

import { Header } from "@/app/(dashboard)/_components/header";
import { useCourses } from "@/hooks/use-courses";
import { useDebouncedSearch } from "@/hooks/use-debounced-search";
import { Course, CourseFilters } from "@/types/course";
import { PaginationInfo } from "@/types/user";
import { useEffect, useState } from "react";
import { CoursesFilters } from "./_components/courses-filters";
import { CoursesPagination } from "./_components/courses-pagination";
import { CoursesTable } from "./_components/courses-table";
import { EditCourseModal } from "./_components/edit-course-modal";

export default function Courses() {
  // Use debounced search hook
  const { searchValue, debouncedValue, setSearchValue } = useDebouncedSearch(
    "",
    3000
  );

  const [filters, setFilters] = useState<CourseFilters>({
    search: "",
  });

  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);

  // Edit modal state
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
  } = useCourses({
    page: pagination.currentPage,
    limit: pagination.entriesPerPage,
    search: debouncedValue,
  });

  // Extract courses from API response
  const allCourses = coursesResponse?.data?.items || [];

  // Apply client-side filtering for advanced filters
  const courses = allCourses.filter((course: Course) => {
    // Type filter
    if (filters.type) {
      const isInstructorLed = course.isInstructorLed || false;
      if (filters.type === "instructor-led" && !isInstructorLed) return false;
      if (filters.type === "self-paced" && isInstructorLed) return false;
    }

    // Level filter
    if (filters.level && course.level && course.level !== filters.level) {
      return false;
    }

    // Instructor filter (match by name)
    if (filters.instructor && course.instructor) {
      const instructorName =
        `${course.instructor.firstName} ${course.instructor.lastName}`.toLowerCase();
      if (!instructorName.includes(filters.instructor.toLowerCase())) {
        return false;
      }
    }

    // Add more filters as needed
    return true;
  });

  // Extract pagination info from API response
  const totalEntries = coursesResponse?.data?.total || 0;
  const totalPages = coursesResponse?.data?.totalPages || 1;

  // Update pagination when data changes
  useEffect(() => {
    if (coursesResponse?.data) {
      setPagination((prev) => ({
        ...prev,
        totalEntries: coursesResponse.data.total || 0,
        totalPages: coursesResponse.data.totalPages || 1,
        currentPage: coursesResponse.data.page || 1,
      }));
    }
  }, [coursesResponse]);

  const handleSelectCourse = (courseId: string) => {
    setSelectedCourses((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const handleSelectAll = (selected: boolean) => {
    setSelectedCourses(
      selected ? courses.map((course: Course) => course.courseId) : []
    );
  };

  const handleFiltersChange = (newFilters: CourseFilters) => {
    // Only update the search input state, not the filters that trigger API calls
    setSearchValue(newFilters.search);
    // Keep other filters (if any) in the filters state, but don't include search
    const { search, ...otherFilters } = newFilters;
    setFilters((prev) => ({ ...prev, ...otherFilters }));
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handlePaginationChange = (newPagination: Partial<PaginationInfo>) => {
    setPagination((prev) => ({ ...prev, ...newPagination }));
  };

  // Handle edit course
  const handleEditCourse = (courseId: string) => {
    const course = courses.find((c: any) => c.courseId === courseId);

    // Set the course first, then open the modal with a small delay
    setEditingCourse(course);
    setEditModalOpen(true);
  };

  // Remove the useEffect that was causing refetch on every filter change
  // The useCourses hook will automatically refetch when its parameters change

  return (
    <>
      <Header>
        <div>
          <h5 className="font-semibold text-base text-foreground">Courses</h5>
        </div>
      </Header>
      <div className="p-6 bg-gray-50 dark:bg-background">
        <CoursesFilters
          filters={{ ...filters, search: searchValue }}
          onFiltersChange={handleFiltersChange}
          onCreated={refetch}
          courses={courses}
          selectedCourses={selectedCourses
            .map((id) => courses.find((c: Course) => c.courseId === id))
            .filter(Boolean)}
        />

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500 dark:text-muted-foreground">Loading courses...</div>
          </div>
        ) : courses.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500 dark:text-muted-foreground">No courses found</div>
          </div>
        ) : (
          <>
            <CoursesTable
              courses={courses}
              selectedCourses={selectedCourses}
              onSelectCourse={handleSelectCourse}
              onSelectAll={handleSelectAll}
              onDeleted={refetch}
              onEdit={handleEditCourse}
            />

            <CoursesPagination
              pagination={pagination}
              onPaginationChange={handlePaginationChange}
            />
          </>
        )}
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
