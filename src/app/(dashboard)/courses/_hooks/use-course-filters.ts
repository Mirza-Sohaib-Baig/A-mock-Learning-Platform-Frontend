import { Course } from "@/types/course";
import { useMemo } from "react";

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
      // Show all enrolled courses from API response
      filteredCourses = courses;
    } else if (activeTab === "favorites") {
      // Use favorite courses for favorites tab
      filteredCourses = favoriteCourses;
    } else if (activeTab === "enrolled") {
      // Show enrolled courses (already filtered by the hook)
      filteredCourses = courses;
    }
    // Note: "popular" and "top" tabs now use API sorting via the useLearnerCourses hook

    // Apply search filtering for non-API-based tabs
    // Favorites tab uses API-based search
    if (
      search &&
      activeTab !== "favorites" &&
      activeTab !== "popular" &&
      activeTab !== "all-available"
    ) {
      filteredCourses = filteredCourses.filter(
        (course) =>
          course.title.toLowerCase().includes(search.toLowerCase()) ||
          (course.instructor
            ? `${course.instructor.firstName} ${course.instructor.lastName}`
            : ""
          )
            .toLowerCase()
            .includes(search.toLowerCase())
      );
    }

    return filteredCourses;
  }, [courses, favoriteCourses, activeTab, search]);

  return {
    displayedCourses,
  };
}
