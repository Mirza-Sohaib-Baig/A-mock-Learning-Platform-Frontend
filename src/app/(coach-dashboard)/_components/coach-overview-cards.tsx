"use client";

import { Users, UserCheck, AlertTriangle, CheckCircle2, Clock, XCircle } from "lucide-react";
import { CoachDashboardData } from "@/types/coach-dashboard";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface CoachOverviewCardsProps {
  data?: CoachDashboardData;
  isLoading?: boolean;
}

export function CoachOverviewCards({ data, isLoading }: CoachOverviewCardsProps) {
  // Format number for display
  const formatNumber = (num: number | undefined | null): string => {
    if (num === undefined || num === null || isNaN(num)) {
      return '0';
    }
    return num.toLocaleString();
  };

  const assignedStudents = data?.assignedStudents?.total ?? 0;
  const uniqueStudentsCoached = data?.uniqueStudentsCoached?.total ?? 0;
  const flaggedStudentsTotal = data?.flaggedStudents?.count?.total ?? 0;
  const flaggedStudentsOpen = data?.flaggedStudents?.count?.open ?? 0;
  const flaggedStudentsInProgress = data?.flaggedStudents?.count?.inProgress ?? 0;
  const flaggedStudentsResolved = data?.flaggedStudents?.count?.resolved ?? 0;
  const flaggedStudentsClosed = data?.flaggedStudents?.count?.closed ?? 0;

  return (
    <div>
      <h3 className="text-2xl font-bold mb-3 lg:mb-4 text-foreground">
        Dashboard
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        {/* Assigned Students */}
        <Link href="/coach/users" className="block">
          <div className={cn(
            "flex items-center bg-blue-50 dark:bg-blue-950 rounded-xl p-3 lg:p-4",
            "cursor-pointer hover:opacity-90 transition-opacity"
          )}>
          <div className="flex items-center justify-center w-8 h-8 lg:w-10 lg:h-10 bg-blue-700 rounded-lg mr-3 lg:mr-4">
            <Users className="w-4 h-4 lg:w-5 lg:h-5 text-white" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs lg:text-sm text-muted-foreground">
              Assigned Students
            </span>
            <span className="text-base lg:text-lg font-bold text-foreground">
              {isLoading ? (
                <span className="animate-pulse">Loading...</span>
              ) : (
                formatNumber(assignedStudents)
              )}
            </span>
          </div>
          </div>
        </Link>

        {/* Unique Students Coached */}
        <Link href="/coach/users" className="block">
          <div className={cn(
            "flex items-center bg-green-50 dark:bg-green-950 rounded-xl p-3 lg:p-4",
            "cursor-pointer hover:opacity-90 transition-opacity"
          )}>
            <div className="flex items-center justify-center w-8 h-8 lg:w-10 lg:h-10 bg-green-600 rounded-lg mr-3 lg:mr-4">
              <UserCheck className="w-4 h-4 lg:w-5 lg:h-5 text-white" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs lg:text-sm text-muted-foreground">
                Unique Students Coached
              </span>
              <span className="text-base lg:text-lg font-bold text-foreground">
                {isLoading ? (
                  <span className="animate-pulse">Loading...</span>
                ) : (
                  formatNumber(uniqueStudentsCoached)
                )}
              </span>
            </div>
          </div>
        </Link>

        {/* Total Flagged Students */}
        <Link href="/coach/cases" className="block">
          <div className={cn(
            "flex items-center bg-orange-50 dark:bg-orange-950 rounded-xl p-3 lg:p-4",
            "cursor-pointer hover:opacity-90 transition-opacity"
          )}>
            <div className="flex items-center justify-center w-8 h-8 lg:w-10 lg:h-10 bg-orange-500 rounded-lg mr-3 lg:mr-4">
              <AlertTriangle className="w-4 h-4 lg:w-5 lg:h-5 text-white" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs lg:text-sm text-muted-foreground">
                Total Flagged Students
              </span>
              <span className="text-base lg:text-lg font-bold text-foreground">
                {isLoading ? (
                  <span className="animate-pulse">Loading...</span>
                ) : (
                  formatNumber(flaggedStudentsTotal)
                )}
              </span>
            </div>
          </div>
        </Link>

        {/* Open Cases */}
        <Link href="/coach/cases" className="block">
          <div className={cn(
            "flex items-center bg-red-50 dark:bg-red-950 rounded-xl p-3 lg:p-4",
            "cursor-pointer hover:opacity-90 transition-opacity"
          )}>
            <div className="flex items-center justify-center w-8 h-8 lg:w-10 lg:h-10 bg-red-600 rounded-lg mr-3 lg:mr-4">
              <Clock className="w-4 h-4 lg:w-5 lg:h-5 text-white" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs lg:text-sm text-muted-foreground">
                Open Cases
              </span>
              <span className="text-base lg:text-lg font-bold text-foreground">
                {isLoading ? (
                  <span className="animate-pulse">Loading...</span>
                ) : (
                  formatNumber(flaggedStudentsOpen)
                )}
              </span>
            </div>
          </div>
        </Link>
      </div>

      {/* Flagged Students Breakdown */}
      <div className="mt-4 lg:mt-6">
        <h3 className="text-lg lg:text-xl font-semibold mb-3 lg:mb-4">
          Flagged Students by Status
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 lg:gap-4">
          {/* Open */}
          <Link href="/coach/cases" className="block">
            <div className={cn(
              "bg-red-50 dark:bg-red-950 rounded-xl p-3 lg:p-4 border border-red-200 dark:border-red-800",
              "cursor-pointer hover:opacity-90 transition-opacity"
            )}>
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-red-600 dark:text-red-400" />
              <span className="text-xs lg:text-sm font-medium text-red-700 dark:text-red-300">
                Open
              </span>
            </div>
            <span className="text-xl lg:text-2xl font-bold text-red-900 dark:text-red-100">
              {isLoading ? (
                <span className="animate-pulse">...</span>
              ) : (
                formatNumber(flaggedStudentsOpen)
              )}
            </span>
            </div>
          </Link>

          {/* In Progress */}
          <Link href="/coach/cases" className="block">
            <div className={cn(
              "bg-yellow-50 dark:bg-yellow-950 rounded-xl p-3 lg:p-4 border border-yellow-200 dark:border-yellow-800",
              "cursor-pointer hover:opacity-90 transition-opacity"
            )}>
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
              <span className="text-xs lg:text-sm font-medium text-yellow-700 dark:text-yellow-300">
                In Progress
              </span>
            </div>
            <span className="text-xl lg:text-2xl font-bold text-yellow-900 dark:text-yellow-100">
              {isLoading ? (
                <span className="animate-pulse">...</span>
              ) : (
                formatNumber(flaggedStudentsInProgress)
              )}
            </span>
            </div>
          </Link>

          {/* Resolved */}
          <Link href="/coach/cases" className="block">
            <div className={cn(
              "bg-green-50 dark:bg-green-950 rounded-xl p-3 lg:p-4 border border-green-200 dark:border-green-800",
              "cursor-pointer hover:opacity-90 transition-opacity"
            )}>
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
              <span className="text-xs lg:text-sm font-medium text-green-700 dark:text-green-300">
                Resolved
              </span>
            </div>
            <span className="text-xl lg:text-2xl font-bold text-green-900 dark:text-green-100">
              {isLoading ? (
                <span className="animate-pulse">...</span>
              ) : (
                formatNumber(flaggedStudentsResolved)
              )}
            </span>
            </div>
          </Link>

          {/* Closed */}
          <Link href="/coach/cases" className="block">
            <div className={cn(
              "bg-gray-50 dark:bg-gray-950 rounded-xl p-3 lg:p-4 border border-gray-200 dark:border-gray-800",
              "cursor-pointer hover:opacity-90 transition-opacity"
            )}>
            <div className="flex items-center gap-2 mb-2">
              <XCircle className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              <span className="text-xs lg:text-sm font-medium text-gray-700 dark:text-gray-300">
                Closed
              </span>
            </div>
            <span className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-gray-100">
              {isLoading ? (
                <span className="animate-pulse">...</span>
              ) : (
                formatNumber(flaggedStudentsClosed)
              )}
            </span>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}

