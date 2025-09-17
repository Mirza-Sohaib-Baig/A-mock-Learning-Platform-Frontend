"use client";

import { CourseGrid } from "./_components/course-grid";
import { CourseHeader } from "./_components/course-header";
import { CourseSearch } from "./_components/course-search";
import { CourseSidebar } from "./_components/course-sidebar";
import { CourseTabs } from "./_components/course-tabs";
import { LoadingOverlay } from "./_components/loading-overlay";
import { useCourseFilters } from "./_hooks/use-course-filters";
import { useCourseManagement } from "./_hooks/use-course-management";
import { useTabManagement } from "./_hooks/use-tab-management";

export default function UserCourses() {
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

  // Course data and operations
  const {
    courses,
    favoriteCourses,
    isLoading,
    error,
    isTabLoading,
    handleFavoriteToggle,
  } = useCourseManagement({ activeTab, search: debouncedSearch, getActiveTabApiValue });

  // Course filtering and display
  const { displayedCourses } = useCourseFilters({
    courses,
    favoriteCourses,
    activeTab,
    search: debouncedSearch,
  });

  // Placeholder data for right sidebar
  const liveSessions = [
    { id: "1", name: "WCTD Hackathon", date: "10/12/2025" },
    { id: "2", name: "Python-curriculum-lms", date: "10/12/2025" },
    { id: "3", name: "Software Engineering", date: "10/12/2025" },
    { id: "4", name: "Advanced Web Development", date: "10/15/2025" },
  ];

  const recommendedCourses = courses
    .filter(
      (course) =>
        course.title?.toLowerCase().includes("python") ||
        course.description?.toLowerCase().includes("python")
    )
    .slice(0, 1);

  // Determine empty state variant
  const getEmptyStateVariant = () => {
    if (activeTab === "favorites") return "favorites";
    if (activeTab === "enrolled") return "enrolled";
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
            onTabChange={setActiveTab}
            isLoading={isLoading}
            isTabLoading={isTabLoading}
          />

          {/* Search */}
          <CourseSearch
            value={search}
            onChange={setSearch}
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
        </div>

        {/* Right: Sidebar */}
        <CourseSidebar
          liveSessions={liveSessions}
          recommendedCourses={recommendedCourses}
          onFavoriteToggle={handleFavoriteToggle}
          isLoading={isLoading}
        />
      </div>
    </>
  );
}
