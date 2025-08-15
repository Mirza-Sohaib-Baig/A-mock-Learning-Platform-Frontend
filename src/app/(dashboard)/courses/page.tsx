"use client";

import { Header } from "@/components/header";
import {
  transformLearnerCourse,
  useLearnerCourses,
} from "@/hooks/use-learner-courses";
import { Course } from "@/types/course";
import React, { useState } from "react";
import { LuSearch } from "react-icons/lu";
import CourseCard from "./_components/course-card";

// Mock data removed - now using real API data

const filterTabs = [
  { key: "all", label: "All Available Courses" },
  { key: "enrolled", label: "Enrolled Courses" },
  { key: "popular", label: "Popular Courses" },
  { key: "top", label: "Top Rated" },
  { key: "favorites", label: "Favorites" },
];

// Course Card List Component
const CourseCardList = ({
  courses,
  favorites = [],
  onFavoriteToggle,
  isLoading = false,
  error = null,
}: {
  courses: Course[];
  favorites?: string[];
  onFavoriteToggle?: (courseId: string, isNowFavorite: boolean) => void;
  isLoading?: boolean;
  error?: any;
}) => {
  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-500">Loading courses...</span>
        </div>
      </div>
    );
  }

  if (error) {
    console.error("Courses API Error:", error);
    return (
      <div className="text-center py-12">
        <div className="max-w-md mx-auto">
          <div className="text-red-400 mb-4">
            <svg
              className="mx-auto h-12 w-12"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Error loading courses
          </h3>
          <p className="text-gray-500 mb-4">
            {error?.message ||
              "Failed to load courses. Please check your connection and try again."}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="max-w-md mx-auto">
          <div className="text-gray-400 mb-4">
            <svg
              className="mx-auto h-12 w-12"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No courses found
          </h3>
          <p className="text-gray-500">
            No courses match your current filters. Try adjusting your search or
            filters.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {courses.map((course, index) => (
        <CourseCard
          key={course.id || `course-${index}`}
          course={course}
          isInitiallyFavorite={favorites.includes(course.id)}
          onFavoriteToggle={onFavoriteToggle}
        />
      ))}
    </div>
  );
};

export default function UserCourses() {
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);

  // Fetch courses from API based on active tab
  const {
    data: coursesResponse,
    isLoading,
    error,
  } = useLearnerCourses(
    {
      limit: 100, // Fetch more courses for now
      // Add tab-specific parameters
      ...(activeTab === "popular" && {
        sortBy: "dateCreated",
        sortOrder: "DESC",
      }),
      ...(activeTab === "top" && { sortBy: "dateCreated", sortOrder: "DESC" }),
    },
    activeTab
  ); // Pass activeTab to trigger refetch when tab changes

  // Debug logging
  console.log("Courses API Response:", {
    coursesResponse,
    isLoading,
    error,
    activeTab,
  });

  // Show loading state when switching tabs
  const isTabLoading = isLoading && coursesResponse; // Only show loading if we have previous data

  const handleFavoriteToggle = (courseId: string, isNowFavorite: boolean) => {
    setFavorites((prev) =>
      isNowFavorite ? [...prev, courseId] : prev.filter((id) => id !== courseId)
    );
  };

  // Transform API courses to display format
  const apiCourses = coursesResponse?.courses || [];

  // Debug: Log the raw API response
  console.log("Raw API Courses:", apiCourses);
  console.log("API Response Structure:", coursesResponse);

  const transformedCourses: Course[] = apiCourses.map((course, index) => {
    try {
      return transformLearnerCourse(course);
    } catch (error) {
      console.error(
        `Error transforming course at index ${index}:`,
        error,
        course
      );
      // Return a fallback course object
      return {
        id: `fallback-${index}`,
        name: course?.title || `Course ${index + 1}`,
        description: course?.description || "No description available",
        instructor:
          course?.instructor?.firstName && course?.instructor?.lastName
            ? `${course.instructor.firstName} ${course.instructor.lastName}`
            : "Unknown Instructor",
        enrolledUsers: 0,
        pendingComments: 0,
        rating: 0,
        reviews: 0,
        lessons: 1,
        hours: 1,
        category: "General",
        image: undefined,
      };
    }
  });

  // Ensure unique IDs and add debugging
  const uniqueCourses = transformedCourses.reduce((acc, course, index) => {
    // Debug: Log any courses with missing or invalid IDs
    if (!course.id) {
      console.warn(`Course at index ${index} has no ID:`, course);
    }

    // If course has no ID or duplicate ID, create a unique one
    if (!course.id || acc.some((existing) => existing.id === course.id)) {
      const originalId = course.id || `course-${index}`;
      course.id = `${originalId}-${index}`;
      console.log(
        `Generated unique ID for course: ${course.name} -> ${course.id}`
      );
    }
    acc.push(course);
    return acc;
  }, [] as Course[]);

  // Debug logging for transformed courses
  console.log("Transformed Courses:", transformedCourses);
  console.log("Unique Courses:", uniqueCourses);

  // Final validation: ensure all courses have unique IDs
  const finalCourses = uniqueCourses.map((course, index) => ({
    ...course,
    id: course.id || `final-fallback-${index}`,
  }));

  console.log(
    "Final Courses with IDs:",
    finalCourses.map((c) => ({ id: c.id, name: c.name }))
  );

  // Show empty state if API returned no courses
  if (!isLoading && !error && finalCourses.length === 0) {
    return (
      <>
        <Header>
          <div>
            <h5 className="font-semibold text-base text-black">User Courses</h5>
          </div>
        </Header>
        <div className="flex flex-1 w-full max-w-[1600px] mx-auto">
          <div className="flex-1 min-w-0 px-4 py-8 bg-white">
            <div className="text-center py-12">
              <div className="max-w-md mx-auto">
                <div className="text-gray-400 mb-4">
                  <svg
                    className="mx-auto h-12 w-12"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No courses available
                </h3>
                <p className="text-gray-500">
                  There are no courses available at the moment. Please check
                  back later.
                </p>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Filter courses based on active tab and search
  let displayedCourses = finalCourses;

  if (activeTab === "enrolled") {
    // For now, show first 3 courses as "enrolled" - this will be updated later
    // TODO: When backend supports enrollment status, filter by enrolled courses
    displayedCourses = finalCourses.slice(0, 3);
  } else if (activeTab === "favorites") {
    // Filter by locally stored favorites (client-side filtering)
    // TODO: When backend supports favorites, fetch from API instead
    displayedCourses = finalCourses.filter((course) =>
      favorites.includes(course.id)
    );
  }
  // Note: "popular" and "top" tabs now use API sorting via the useLearnerCourses hook

  if (search) {
    displayedCourses = displayedCourses.filter(
      (course) =>
        course.name.toLowerCase().includes(search.toLowerCase()) ||
        course.instructor.toLowerCase().includes(search.toLowerCase())
    );
  }

  // Placeholder data for right sidebar
  const liveSessions: Array<{ id: string; name: string; date: string }> = [
    { id: "1", name: "WCTD Hackathon", date: "10/12/2025" },
    { id: "2", name: "Python-curriculum-lms", date: "10/12/2025" },
    { id: "3", name: "Software Engineering", date: "10/12/2025" },
    { id: "4", name: "Advanced Web Development", date: "10/15/2025" },
  ];

  const recommendedCourses = finalCourses
    .filter(
      (course) =>
        course.name.toLowerCase().includes("python") ||
        course.description.toLowerCase().includes("python")
    )
    .slice(0, 1);

  return (
    <>
      <Header>
        <div>
          <h5 className="font-semibold text-base text-black">User Courses</h5>
        </div>
      </Header>
      <div className="flex flex-1 w-full max-w-[1600px] mx-auto">
        {/* Left: Filters + Courses */}
        <div className="flex-1 min-w-0 px-4 py-8 bg-white relative">
          {isLoading && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600 font-medium">
                  {isTabLoading
                    ? `Loading ${activeTab} courses...`
                    : "Loading courses..."}
                </p>
              </div>
            </div>
          )}
          {/* Tabs */}
          <div className="inline-flex items-center bg-[#f6f7f9] rounded-lg px-2 py-2 mb-4">
            {filterTabs.map((tab, idx) => (
              <React.Fragment key={tab.key}>
                <button
                  className={`px-4 py-2 text-sm font-medium transition rounded-md
                    ${
                      activeTab === tab.key
                        ? "bg-white shadow text-gray-900 font-bold"
                        : "bg-transparent text-gray-500 hover:text-gray-700"
                    }
                    ${activeTab === tab.key ? "" : "hover:bg-gray-100"}
                    ${isLoading ? "opacity-50 cursor-not-allowed" : ""}
                  `}
                  style={{
                    border: "none",
                    outline: "none",
                  }}
                  onClick={() => setActiveTab(tab.key)}
                  disabled={isLoading}
                >
                  <div className="flex items-center gap-2">
                    {tab.label}
                    {isTabLoading && activeTab === tab.key && (
                      <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
                    )}
                  </div>
                </button>
                {idx < filterTabs.length - 1 && (
                  <div className="h-6 w-px bg-gray-200 mx-1" />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Search */}
          <div className="mb-6 w-full max-w-xs">
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center rounded-md w-6 h-6 bg-gradient-to-t from-[#A259FF] to-[#46C6F9]">
                <LuSearch className="text-white text-base" />
              </span>
              <input
                type="text"
                placeholder={
                  isLoading ? "Loading courses..." : "Search courses..."
                }
                className={`w-full pl-9 pr-3 py-2 rounded-md border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 placeholder-gray-400 ${
                  isLoading ? "opacity-50 cursor-not-allowed" : ""
                }`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                disabled={isLoading}
              />
              {isLoading && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                </div>
              )}
            </div>
          </div>

          {/* Courses grid */}
          <CourseCardList
            courses={displayedCourses}
            favorites={favorites}
            onFavoriteToggle={handleFavoriteToggle}
            isLoading={isTabLoading}
            error={error}
          />
        </div>

        {/* Right: Sidebar */}
        <aside className="w-full max-w-[380px] bg-white border-l border-gray-200 px-8 py-8 flex flex-col gap-8 relative">
          {isLoading && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                <p className="text-gray-600 text-sm">Loading...</p>
              </div>
            </div>
          )}
          {/* Upcoming Live Sessions */}
          <div>
            <div className="font-bold text-[18px] mb-3">
              Upcoming Live Sessions
            </div>
            <div className="bg-[#f6f7f9] rounded-xl p-5">
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
                  <p className="text-gray-500 text-sm">Loading sessions...</p>
                </div>
              ) : (
                <table className="w-full text-[14px]">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left font-semibold text-gray-500 pb-2">
                        Name
                      </th>
                      <th className="text-right font-semibold text-gray-500 pb-2">
                        Date
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {liveSessions.map((session) => (
                      <tr key={session.id}>
                        <td className="py-1 font-semibold text-gray-800">
                          {session.name}
                        </td>
                        <td className="py-1 text-right font-semibold text-gray-900">
                          {session.date}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* You may also like */}
          <div>
            <div className="font-bold text-[18px] mb-3">You may also like</div>
            <div className="w-full">
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
                  <p className="text-gray-500 text-sm">
                    Loading recommendations...
                  </p>
                </div>
              ) : recommendedCourses.length > 0 ? (
                recommendedCourses.map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    isInitiallyFavorite={favorites.includes(course.id)}
                    onFavoriteToggle={handleFavoriteToggle}
                  />
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500 text-sm">
                    No recommendations available
                  </p>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
