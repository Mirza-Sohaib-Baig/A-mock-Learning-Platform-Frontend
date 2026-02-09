"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InstructorStatistics, InstructorStatistic } from "@/types/admin-dashboard";
import { Loader2, GraduationCap, Users, UserCheck } from "lucide-react";
import { useRouter } from "next/navigation";

interface InstructorStatisticsTableProps {
  data?: InstructorStatistics;
  isLoading?: boolean;
}

export function InstructorStatisticsTable({ data, isLoading }: InstructorStatisticsTableProps) {
  const router = useRouter();

  // Format number for display
  const formatNumber = (num: number | undefined | null): string => {
    if (num === undefined || num === null || isNaN(num)) {
      return '0';
    }
    return num.toLocaleString();
  };

  // Handle instructor click - navigate to instructor detail page (if exists)
  const handleInstructorClick = (instructorId: string) => {
    // Navigate to instructor detail page if route exists
    // router.push(`/admin/users/${instructorId}`);
  };

  // Loading state
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">
            Instructor Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              <span className="text-muted-foreground">Loading instructor statistics...</span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Empty state
  if (!data || !data.instructors || data.instructors.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">
            Instructor Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <GraduationCap className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No instructor statistics available</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-foreground">
            Instructor Statistics
          </CardTitle>
          {data.total > 0 && (
            <span className="text-sm text-muted-foreground">
              Total: {formatNumber(data.total)} Instructors
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">
                  Instructor Name
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">
                  Organization
                </th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-foreground">
                  Total Students Completed
                </th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-foreground">
                  Assigned Courses
                </th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-foreground">
                  Active Learners
                </th>
              </tr>
            </thead>
            <tbody>
              {data.instructors.map((instructor: InstructorStatistic, index: number) => (
                <tr
                  key={instructor.instructorId}
                  className={`border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors ${
                    index % 2 === 0 ? 'bg-white dark:bg-background' : 'bg-gray-50/50 dark:bg-gray-900/50'
                  }`}
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                        <GraduationCap className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <span className="font-medium text-foreground">
                        {instructor.instructorName || "Unknown Instructor"}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-sm text-muted-foreground">
                      {instructor.organizationName || "N/A"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <UserCheck className="w-4 h-4 text-green-600 dark:text-green-400" />
                      <span className="font-medium text-foreground">
                        {formatNumber(instructor.totalStudentsTaught)}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <GraduationCap className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span className="font-medium text-foreground">
                        {formatNumber(instructor.totalAssignedCourses)}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Users className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                      <span className="font-medium text-foreground">
                        {formatNumber(instructor.activeLearners)}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

