"use client";

import { FileCheck, GraduationCap, UserCheck, Users } from "lucide-react";
import { InstructorDashboardData } from "@/types/instructor-dashboard";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface OverviewCardsProps {
  data?: InstructorDashboardData;
  isLoading?: boolean;
}

export function OverviewCards({ data, isLoading }: OverviewCardsProps) {
  // Format number for display
  const formatNumber = (num: number | undefined | null): string => {
    if (num === undefined || num === null || isNaN(num)) {
      return '0';
    }
    return num.toLocaleString();
  };

  const totalAssignedCourses = data?.totalAssignedCourses?.total ?? 0;
  const totalStudentsTaught = data?.totalStudentsTaught?.total ?? 0;
  const activeLearners = data?.activeLearners?.total ?? 0;
  const assignedEvents = data?.assignedEvents?.total ?? 0;

  return (
    <div>
      <h3 className="text-2xl font-bold mb-3 lg:mb-4 text-foreground">
        Dashboard
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        {/* Total Assigned Courses */}
        <Link href="/instructor/courses" className="block h-full">
          <div className={cn(
            "flex items-center bg-blue-50 dark:bg-blue-950 rounded-xl p-3 lg:p-4 h-full",
            "cursor-pointer hover:opacity-90 transition-opacity"
          )}>
          <div className="flex items-center justify-center w-8 h-8 lg:w-10 lg:h-10 bg-blue-700 rounded-lg mr-3 lg:mr-4">
            <GraduationCap className="w-4 h-4 lg:w-5 lg:h-5 text-white" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs lg:text-sm text-muted-foreground">
              Total Assigned Courses
            </span>
            <span className="text-base lg:text-lg font-bold text-foreground">
              {isLoading ? (
                <span className="animate-pulse">Loading...</span>
              ) : (
                `${formatNumber(totalAssignedCourses)} ${totalAssignedCourses === 1 ? 'Course' : 'Courses'}`
              )}
            </span>
          </div>
          </div>
        </Link>

        {/* Total Students Completed */}
        <Link href="/instructor/users" className="block h-full">
          <div className={cn(
            "flex items-center bg-green-50 dark:bg-green-950 rounded-xl p-3 lg:p-4 h-full",
            "cursor-pointer hover:opacity-90 transition-opacity"
          )}>
            <div className="flex items-center justify-center w-8 h-8 lg:w-10 lg:h-10 bg-green-600 rounded-lg mr-3 lg:mr-4">
              <FileCheck className="w-4 h-4 lg:w-5 lg:h-5 text-white" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs lg:text-sm text-muted-foreground">
                Total Students Completed
              </span>
              <span className="text-base lg:text-lg font-bold text-foreground">
                {isLoading ? (
                  <span className="animate-pulse">Loading...</span>
                ) : (
                  formatNumber(totalStudentsTaught)
                )}
              </span>
            </div>
          </div>
        </Link>

        {/* Active Learners */}
        <Link href="/instructor/users" className="block h-full">
          <div className={cn(
            "flex items-center bg-purple-50 dark:bg-purple-950 rounded-xl p-3 lg:p-4 h-full",
            "cursor-pointer hover:opacity-90 transition-opacity"
          )}>
            <div className="flex items-center justify-center w-8 h-8 lg:w-10 lg:h-10 bg-purple-600 rounded-lg mr-3 lg:mr-4">
              <Users className="w-4 h-4 lg:w-5 lg:h-5 text-white" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs lg:text-sm text-muted-foreground">
                Active Learners
              </span>
              <span className="text-base lg:text-lg font-bold text-foreground">
                {isLoading ? (
                  <span className="animate-pulse">Loading...</span>
                ) : (
                  formatNumber(activeLearners)
                )}
              </span>
            </div>
          </div>
        </Link>

        {/* Assigned Events */}
        <Link href="/instructor/events" className="block h-full">
          <div className={cn(
            "flex items-center bg-orange-50 dark:bg-orange-950 rounded-xl p-3 lg:p-4 h-full",
            "cursor-pointer hover:opacity-90 transition-opacity"
          )}>
            <div className="flex items-center justify-center w-8 h-8 lg:w-10 lg:h-10 bg-orange-500 rounded-lg mr-3 lg:mr-4">
              <UserCheck className="w-4 h-4 lg:w-6 lg:h-6 text-white" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs lg:text-sm text-muted-foreground">
                Assigned Events
              </span>
              <span className="text-base lg:text-lg font-bold text-foreground">
                {isLoading ? (
                  <span className="animate-pulse">Loading...</span>
                ) : (
                  formatNumber(assignedEvents)
                )}
              </span>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
