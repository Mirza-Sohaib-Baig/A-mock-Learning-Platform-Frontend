import { Course } from '@/types/course';
import { useMemo } from 'react';

interface UseCourseFiltersProps {
  courses: Course[];
  favoriteCourses: Course[];
  activeTab: string;
  search: string;
}

export function useCourseFilters({
  courses,
  favoriteCourses,
  activeTab,
  search,
}: UseCourseFiltersProps) {
  const displayedCourses = useMemo(() => {
    let filteredCourses = courses;

    // Apply tab-specific filtering
    if (activeTab === "enrolled") {
      // For now, show first 3 courses as "enrolled" - this will be updated later
      // TODO: When backend supports enrollment status, filter by enrolled courses
      filteredCourses = courses.slice(0, 3);
    } else if (activeTab === "favorites") {
      // Use favorite courses for favorites tab
      filteredCourses = favoriteCourses;
    }
    // Note: "popular" and "top" tabs now use API sorting via the useLearnerCourses hook

    // Apply search filtering only for non-favorites tabs
    // Favorites tab uses API-based search
    if (search && activeTab !== "favorites") {
      filteredCourses = filteredCourses.filter(
        (course) =>
          course.title.toLowerCase().includes(search.toLowerCase()) ||
          (course.instructor ? `${course.instructor.firstName} ${course.instructor.lastName}` : "").toLowerCase().includes(search.toLowerCase())
      );
    }

    return filteredCourses;
  }, [courses, favoriteCourses, activeTab, search]);

  return {
    displayedCourses,
  };
} 