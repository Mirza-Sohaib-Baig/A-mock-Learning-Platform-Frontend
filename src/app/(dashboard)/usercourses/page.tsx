"use client";

import React, { useState } from "react";
import { Header } from "../_components/header";
import { LuSearch } from "react-icons/lu";
import { Course } from "@/types/course";
import CourseCard from "./_components/course-card";

// Mock data for demonstration
const mockCourses: Course[] = [
  {
    id: "1",
    name: "WCTD Hackathon",
    description: "Web Development Course",
    instructor: "John William",
    enrolledUsers: 150,
    pendingComments: 5,
    rating: 4.7,
    reviews: 720,
    lessons: 13,
    hours: 16,
    category: "Web Development",
  },
  {
    id: "2",
    name: "Software Engineering",
    description: "Advanced Software Development",
    instructor: "Sarah Johnson",
    enrolledUsers: 200,
    pendingComments: 3,
    rating: 4.85,
    reviews: 450,
    lessons: 25,
    hours: 305,
    category: "Software Engineering",
  },
  {
    id: "3",
    name: "Responsive Design",
    description: "Modern Web Design Principles",
    instructor: "Mike Chen",
    enrolledUsers: 120,
    pendingComments: 8,
    rating: 4.6,
    reviews: 320,
    lessons: 8,
    hours: 8,
    category: "Web Design",
  },
  {
    id: "4",
    name: "Python Data Analysis",
    description: "Data Science with Python",
    instructor: "John William",
    enrolledUsers: 180,
    pendingComments: 2,
    rating: 4.6,
    reviews: 720,
    lessons: 13,
    hours: 80,
    category: "Data Science",
  },
  {
    id: "5",
    name: "Test Curriculum",
    description: "Testing Fundamentals",
    instructor: "Alex Rodriguez",
    enrolledUsers: 90,
    pendingComments: 1,
    rating: 4.5,
    reviews: 150,
    lessons: 5,
    hours: 0,
    category: "Testing",
  },
];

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
}: {
  courses: Course[];
  favorites?: string[];
  onFavoriteToggle?: (courseId: string, isNowFavorite: boolean) => void;
}) => {
  if (courses.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No courses found.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {courses.map((course) => (
        <CourseCard
          key={course.id}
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

  const handleFavoriteToggle = (courseId: string, isNowFavorite: boolean) => {
    setFavorites((prev) =>
      isNowFavorite ? [...prev, courseId] : prev.filter((id) => id !== courseId)
    );
  };

  // Filter courses based on active tab and search
  let displayedCourses = mockCourses;

  if (activeTab === "enrolled") {
    // Mock enrolled courses (first 3)
    displayedCourses = mockCourses.slice(0, 3);
  } else if (activeTab === "favorites") {
    displayedCourses = mockCourses.filter((course) =>
      favorites.includes(course.id)
    );
  }

  if (search) {
    displayedCourses = displayedCourses.filter(
      (course) =>
        course.name.toLowerCase().includes(search.toLowerCase()) ||
        course.instructor.toLowerCase().includes(search.toLowerCase())
    );
  }

  // Placeholder data for right sidebar
  const liveSessions = [
    { name: "WCTD Hackathon", date: "10/12/2025" },
    { name: "Python-curriculum-lms", date: "10/12/2025" },
    { name: "Software Engineering", date: "10/12/2025" },
    { name: "WCTD Hackathon", date: "10/12/2025" },
  ];

  const recommendedCourses = mockCourses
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
        <div className="flex-1 min-w-0 px-4 py-8 bg-white">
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
                  `}
                  style={{
                    border: "none",
                    outline: "none",
                  }}
                  onClick={() => setActiveTab(tab.key)}
                >
                  {tab.label}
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
                placeholder="Search courses..."
                className="w-full pl-9 pr-3 py-2 rounded-md border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 placeholder-gray-400"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Courses grid */}
          <CourseCardList
            courses={displayedCourses}
            favorites={favorites}
            onFavoriteToggle={handleFavoriteToggle}
          />
        </div>

        {/* Right: Sidebar */}
        <aside className="w-full max-w-[380px] bg-white border-l border-gray-200 px-8 py-8 flex flex-col gap-8">
          {/* Upcoming Live Sessions */}
          <div>
            <div className="font-bold text-[18px] mb-3">
              Upcoming Live Sessions
            </div>
            <div className="bg-[#f6f7f9] rounded-xl p-5">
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
                  {liveSessions.map((session, idx) => (
                    <tr key={idx}>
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
            </div>
          </div>

          {/* You may also like */}
          <div>
            <div className="font-bold text-[18px] mb-3">You may also like</div>
            <div className="w-full">
              {recommendedCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  isInitiallyFavorite={favorites.includes(course.id)}
                  onFavoriteToggle={handleFavoriteToggle}
                />
              ))}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
