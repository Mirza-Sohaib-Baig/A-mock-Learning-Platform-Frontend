"use client";

import { Header } from "@/app/(dashboard)/_components/header";
import { useCourses } from "@/hooks/use-courses";
import { Course, CourseFilters } from "@/types/course";
import { PaginationInfo } from "@/types/user";
import { useEffect, useState } from "react";
import { CoursesFilters } from "./_components/courses-filters";
import { CoursesPagination } from "./_components/courses-pagination";
import { CoursesTable } from "./_components/courses-table";
import { EditCourseModal } from "./_components/edit-course-modal";

export default function Courses() {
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

  // Use the hook instead of manual fetching
  const {
    data: coursesResponse,
    isLoading: loading,
    refetch,
  } = useCourses({
    page: pagination.currentPage,
    limit: pagination.entriesPerPage,
    search: filters.search,
  });

  // Extract courses from API response
  const courses = coursesResponse?.data?.items || [];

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
    setFilters(newFilters);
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
    setTimeout(() => {
      setEditModalOpen(true);
    }, 0);
  };

  // Refetch when filters or pagination changes
  useEffect(() => {
    refetch();
  }, [filters, pagination, refetch]);

  return (
    <>
      <Header>
        <div>
          <h5 className="font-semibold text-base text-black">Courses</h5>
        </div>
      </Header>
      <div className="p-6 bg-gray-50">
        <CoursesFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onCreated={refetch}
          courses={courses}
          selectedCourses={selectedCourses
            .map((id) => courses.find((c: Course) => c.courseId === id))
            .filter(Boolean)}
        />

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Loading courses...</div>
          </div>
        ) : courses.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">No courses found</div>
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
