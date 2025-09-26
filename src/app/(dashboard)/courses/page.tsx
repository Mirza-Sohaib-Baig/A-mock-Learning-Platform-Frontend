"use client";

import { transformLearnerCourse, useCourseRecommendations } from "@/hooks/use-learner-courses";
import { useMemo } from "react";
import { CourseGrid } from "./_components/course-grid";
import { CourseHeader } from "./_components/course-header";
import { CoursePagination } from "./_components/course-pagination";
import { CourseSearch } from "./_components/course-search";
import { CourseSidebar } from "./_components/course-sidebar";
import { CourseTabs } from "./_components/course-tabs";
import { LoadingOverlay } from "./_components/loading-overlay";
import { useCourseFilters } from "./_hooks/use-course-filters";
import { useCourseManagement } from "./_hooks/use-course-management";
import { useCoursePagination } from "./_hooks/use-course-pagination";
import { useTabManagement } from "./_hooks/use-tab-management";

export default function UserCourses() {
  // Pagination management
  const { pagination, handlePaginationChange, resetPagination } = useCoursePagination({
    initialLimit: 12, // Show 12 courses per page by default
  });

  // Tab and search management
  const {
    activeTab,
    search,
    debouncedSearch,
    tabs,
    setActiveTab,
    setSearch,
    getSearchPlaceholder,
    getActiveTabApiValue,
  } = useTabManagement();

  // Handle tab changes - reset pagination when switching tabs
  const handleTabChange = (newTab: string) => {
    setActiveTab(newTab);
    resetPagination();
  };

  // Handle search changes - reset pagination when searching
  const handleSearchChange = (newSearch: string) => {
    setSearch(newSearch);
    resetPagination();
  };

  // Course data and operations
  const {
    courses,
    favoriteCourses,
    isLoading,
    error,
    isTabLoading,
    handleFavoriteToggle,
    pagination: apiPagination,
  } = useCourseManagement({ 
    activeTab, 
    search: debouncedSearch, 
    getActiveTabApiValue,
    pagination,
  });

  // Course filtering and display
  const { displayedCourses } = useCourseFilters({
    courses,
    favoriteCourses,
    activeTab,
    search: debouncedSearch,
  });

  // Fetch course recommendations for sidebar
  const {
    data: recommendationsResponse,
    isLoading: isLoadingRecommendations,
  } = useCourseRecommendations({ limit: 3 });

  // Placeholder data for right sidebar
  const liveSessions = [
    { id: "1", name: "WCTD Hackathon", date: "10/12/2025" },
    { id: "2", name: "Python-curriculum-lms", date: "10/12/2025" },
    { id: "3", name: "Software Engineering", date: "10/12/2025" },
    { id: "4", name: "Advanced Web Development", date: "10/15/2025" },
  ];

  // Transform API recommendations to display format
  const recommendedCourses = useMemo(() => {
    if (!recommendationsResponse?.courses) return [];
    
    try {
      return recommendationsResponse.courses
        .filter((apiCourse) => {
          // Skip recommendations without valid courseId
          if (!apiCourse?.courseId) {
            console.warn("Skipping recommendation without courseId:", apiCourse);
            return false;
          }
          return true;
        })
        .map((apiCourse, index) => {
          try {
            return transformLearnerCourse(apiCourse);
          } catch (error) {
            console.error(`Error transforming recommended course at index ${index}:`, error, apiCourse);
            // Skip courses that can't be transformed properly
            return null;
          }
        })
        .filter((course): course is Course => course !== null);
    } catch (error) {
      console.error("Error processing recommendations:", error);
      return [];
    }
  }, [recommendationsResponse]);

  // Determine empty state variant
  const getEmptyStateVariant = () => {
    if (activeTab === "favorites") return "favorites";
    if (activeTab === "popular") return "popular";
    if (search) return "search";
    return "courses";
  };

  return (
    <>
      <CourseHeader />

      <div className="flex flex-1 w-full max-w-[1600px] mx-auto">
        {/* Left: Filters + Courses */}
        <div className="flex-1 min-w-0 px-4 py-8 bg-background relative">
          <LoadingOverlay
            isLoading={isLoading}
            message={
              isTabLoading
                ? `Loading ${activeTab} courses...`
                : "Loading courses..."
            }
            size="lg"
          />

          {/* Tabs */}
          <CourseTabs
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            isLoading={isLoading}
            isTabLoading={isTabLoading}
          />

          {/* Search */}
          <CourseSearch
            value={search}
            onChange={handleSearchChange}
            placeholder={getSearchPlaceholder()}
            isLoading={isLoading}
            disabled={isLoading}
          />

          {/* Courses grid */}
          <CourseGrid
            courses={displayedCourses}
            onFavoriteToggle={handleFavoriteToggle}
            isLoading={isTabLoading}
            error={error}
            emptyStateVariant={getEmptyStateVariant()}
            activeTab={activeTab}
          />

          {/* Pagination */}
          <CoursePagination
            pagination={apiPagination}
            onPaginationChange={handlePaginationChange}
            isLoading={isTabLoading}
          />
        </div>

        {/* Right: Sidebar */}
        <CourseSidebar
          liveSessions={liveSessions}
          recommendedCourses={recommendedCourses}
          onFavoriteToggle={handleFavoriteToggle}
          isLoading={isLoading}
          isLoadingRecommendations={isLoadingRecommendations}
        />
      </div>
    </>
  );
}
