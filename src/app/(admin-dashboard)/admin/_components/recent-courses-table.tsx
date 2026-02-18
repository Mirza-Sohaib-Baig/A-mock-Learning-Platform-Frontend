"use client";

import { useRouter } from "next/navigation";
import { BookOpen, Users, ArrowRight, Award, TrendingUp } from "lucide-react";
import { useState } from "react";

interface EnrolledCourse {
  courseName: string;
  learnersCount: number;
  organizationName: string | null;
}

interface TotalEnrolledCoursesTableProps {
  courses: EnrolledCourse[];
}

export function RecentCoursesTable({ courses }: TotalEnrolledCoursesTableProps) {
  const router = useRouter();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Sort courses by learners count and add ranking
  const sortedCourses = [...courses]
    .sort((a, b) => b.learnersCount - a.learnersCount)
    .slice(0, 10) // Show top 10
    .map((course, index) => ({
      ...course,
      rank: index + 1
    }));

  const totalLearners = courses.reduce((sum, course) => sum + course.learnersCount, 0);

  return (
    <section className="w-full">
      {/* Premium Header with Glassmorphism */}
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 via-emerald-500/10 to-teal-500/10 rounded-2xl blur-xl"></div>
        <div className="relative bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-800/50 rounded-2xl p-4 shadow-lg">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl blur opacity-50"></div>
                <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
              </div>
              <div>
                <h2 className="text-lg font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-gray-100 dark:to-gray-300 bg-clip-text text-transparent">
                  Total Enrolled Courses
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Top courses by enrollment
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => router.push("/admin/courses")}
              className="group flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-all duration-200 hover:scale-105"
            >
              View All
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>

      {/* Modern Table Container with Glassmorphism */}
      <div className="relative w-full">
        <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 via-emerald-500/5 to-teal-500/5 rounded-3xl blur-2xl"></div>
        <div className="relative rounded-3xl border border-gray-200/50 dark:border-gray-800/50 bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl shadow-2xl overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden md:block">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200/50 dark:border-gray-700/50 bg-gray-50/50 dark:bg-gray-800/50">
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Rank
                  </th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Course Name
                  </th>
                  {courses[0]?.organizationName && (
                    <th className="text-left py-4 px-6 text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Organization
                    </th>
                  )}
                  <th className="text-right py-4 px-6 text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Total Enrolled Learners
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedCourses.length > 0 ? (
                  sortedCourses.map((course, index) => {
                    const isTopThree = course.rank <= 3;
                    const isHovered = hoveredIndex === index;
                    
                    return (
                      <tr
                        key={`${course.courseName}-${index}`}
                        onMouseEnter={() => setHoveredIndex(index)}
                        onMouseLeave={() => setHoveredIndex(null)}
                        className={`border-b border-gray-100/50 dark:border-gray-800/50 last:border-b-0 transition-all duration-200 ${
                          isHovered ? 'bg-gradient-to-r from-green-50/50 to-emerald-50/50 dark:from-green-900/10 dark:to-emerald-900/10' : ''
                        } ${
                          index % 2 === 0 ? 'bg-white dark:bg-background' : 'bg-gray-50/30 dark:bg-gray-900/30'
                        }`}
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            {isTopThree ? (
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shadow-md ${
                                course.rank === 1 ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white' :
                                course.rank === 2 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-white' :
                                'bg-gradient-to-br from-amber-600 to-amber-700 text-white'
                              }`}>
                                <Award className="w-4 h-4" />
                              </div>
                            ) : (
                              <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center font-semibold text-xs text-gray-600 dark:text-gray-400">
                                {course.rank}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 flex items-center justify-center">
                              <BookOpen className="w-5 h-5 text-green-600 dark:text-green-400" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                {course.courseName}
                              </p>
                            </div>
                          </div>
                        </td>
                        {courses[0]?.organizationName && (
                          <td className="py-4 px-6">
                            <span className="text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-md">
                              {course.organizationName || 'N/A'}
                            </span>
                          </td>
                        )}
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Users className="w-4 h-4 text-green-600 dark:text-green-400" />
                            <span className="text-sm font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                              {course.learnersCount.toLocaleString()}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={courses[0]?.organizationName ? 4 : 3} className="py-12 px-4 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                          <BookOpen className="w-8 h-8 text-gray-400 dark:text-gray-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                            No enrolled courses found
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Course enrollment data will appear here once available
                          </p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden">
          <div className="divide-y divide-gray-100/50 dark:divide-gray-800/50">
            {sortedCourses.length > 0 ? (
              sortedCourses.map((course, index) => {
                const isTopThree = course.rank <= 3;
                return (
                  <div 
                    key={`${course.courseName}-${index}`} 
                    className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      {isTopThree ? (
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          course.rank === 1 ? 'bg-gradient-to-br from-yellow-400 to-orange-500' :
                          course.rank === 2 ? 'bg-gradient-to-br from-gray-300 to-gray-400' :
                          'bg-gradient-to-br from-amber-600 to-amber-700'
                        }`}>
                          <Award className="w-5 h-5 text-white" />
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-gray-600 dark:text-gray-400">{course.rank}</span>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <BookOpen className="w-4 h-4 text-green-600 dark:text-green-400 flex-shrink-0" />
                          <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">
                            {course.courseName}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="w-3 h-3 text-green-600 dark:text-green-400" />
                          <span className="text-xs text-gray-600 dark:text-gray-400">
                            <span className="font-bold text-gray-900 dark:text-gray-100">
                              {course.learnersCount.toLocaleString()}
                            </span> learners
                          </span>
                        </div>
                        {course.organizationName && (
                          <div className="mt-2">
                            <span className="text-xs text-gray-500 dark:text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                              {course.organizationName}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <BookOpen className="w-8 h-8 text-gray-400 dark:text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                      No enrolled courses found
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Course enrollment data will appear here once available
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Summary Footer */}
        {sortedCourses.length > 0 && (
          <div className="border-t border-gray-200/50 dark:border-gray-800/50 bg-gradient-to-r from-green-50/50 to-emerald-50/50 dark:from-green-900/10 dark:to-emerald-900/10 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  Showing top {sortedCourses.length} courses
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-green-600 dark:text-green-400" />
                <span className="text-xs font-bold text-gray-900 dark:text-gray-100">
                  {totalLearners.toLocaleString()} total enrolled learners
                </span>
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </section>
  );
}
