"use client";

import { Header } from "@/components/header";
import { CourseFilters } from "@/types/course";
import { PaginationInfo } from "@/types/user";
import { useState } from "react";
import { CoursesFilters } from "./_components/courses-filters";
import { CoursesPagination } from "./_components/courses-pagination";
import { CoursesTable } from "./_components/courses-table";
import { mockCourses } from "./_components/mock-courses";

export default function Courses() {
  const [filters, setFilters] = useState<CourseFilters>({
    search: "",
  });

  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);

  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 30,
    totalEntries: 300,
    entriesPerPage: 10,
  });

  // For now, show first 10 courses from mock data - this would be replaced with server data
  const currentCourses = mockCourses.slice(0, pagination.entriesPerPage);

  const handleSelectCourse = (courseId: string) => {
    setSelectedCourses((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const handleSelectAll = (selected: boolean) => {
    setSelectedCourses(
      selected ? currentCourses.map((course) => course.courseId) : []
    );
  };

  const handleFiltersChange = (newFilters: CourseFilters) => {
    setFilters(newFilters);
    // TODO: Make API call to fetch filtered courses
    // Reset to first page when filters change
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handlePaginationChange = (newPagination: Partial<PaginationInfo>) => {
    setPagination((prev) => ({ ...prev, ...newPagination }));
    // TODO: Make API call to fetch courses for the new page/page size
  };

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
        />
        <CoursesTable
          courses={currentCourses}
          selectedCourses={selectedCourses}
          onSelectCourse={handleSelectCourse}
          onSelectAll={handleSelectAll}
        />
        <CoursesPagination
          pagination={pagination}
          onPaginationChange={handlePaginationChange}
        />
      </div>
    </>
  );
}
