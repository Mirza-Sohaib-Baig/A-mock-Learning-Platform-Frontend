"use client";

import { Header } from "@/components/header";
import {
    AverageRevenueIcon,
    ChatBotIcon,
    ChurnRateIcon,
    DocumentCompletedIcon,
    DocumentsIcon,
    TotalRevenueIcon,
    TotalUsersIcon,
    WavingHandIcon
} from "@/components/icons";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAdminDashboard } from "@/hooks/use-admin-dashboard";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { useMemo } from "react";
import { CoursePopularityChart } from "./_components/course-popularity-chart";
import { MetricCard } from "./_components/metric-card";
import { PopularCourses } from "./_components/popular-courses";
import { RecentCoursesTable } from "./_components/recent-courses-table";

/** Capitalize first letter (title case for a single word) */
function toTitleCase(str: string | undefined): string {
  if (!str?.trim()) return "";
  return str.trim().charAt(0).toUpperCase() + str.trim().slice(1).toLowerCase();
}

export default function Admin() {
  const { whoamiUser } = useAuth();

  const displayName = useMemo(() => {
    const first = toTitleCase(whoamiUser?.firstName);
    const last = toTitleCase(whoamiUser?.lastName);
    if (first || last) return [first, last].filter(Boolean).join(" ");
    return whoamiUser?.username ?? "";
  }, [whoamiUser?.firstName, whoamiUser?.lastName, whoamiUser?.username]);
  const { data: dashboardData, isLoading, error } = useAdminDashboard();

  // Loading state
  if (isLoading) {
    return (
      <>
        <Header>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-semibold text-lg text-foreground dark:text-foreground">Welcome {displayName || "there"}</h1>
              <WavingHandIcon size={23} />
            </div>
            <p className="text-gray-500 dark:text-muted-foreground text-sm">
              All your admin insights are below.
            </p>
          </div>
        </Header>

        <div className="w-full min-h-screen bg-white dark:bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="flex items-center gap-2">
                <Loader2 className="h-6 w-6 animate-spin text-gray-600 dark:text-muted-foreground" />
                <span className="text-gray-600 dark:text-muted-foreground">Loading dashboard data...</span>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Error state
  if (error) {
    return (
      <>
        <Header>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-semibold text-lg text-foreground dark:text-foreground">Welcome {displayName || "there"}</h1>
              <WavingHandIcon size={23} />
            </div>
            <p className="text-gray-500 dark:text-muted-foreground text-sm">
              All your admin insights are below.
            </p>
          </div>
        </Header>

        <div className="w-full min-h-screen bg-white dark:bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <Alert variant="destructive">
              <AlertDescription>
                Failed to load dashboard data: {error.message}
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </>
    );
  }

  // Format numbers for display
  const formatNumber = (num: number | undefined | null): string => {
    if (num === undefined || num === null || isNaN(num)) {
      return '0';
    }
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toLocaleString();
  };

  const formatCurrency = (amount: number | undefined | null): string => {
    if (amount === undefined || amount === null || isNaN(amount)) {
      return '$0';
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number | undefined | null): string => {
    if (value === undefined || value === null || isNaN(value)) {
      return '0.0%';
    }
    return `${value.toFixed(1)}%`;
  };

  // Safe data access with fallbacks - using new v2 API structure
  const keyMetrics = dashboardData?.keyMetrics || {
    totalUsers: 0,
    totalCourses: 0,
    topCompletionCategory: {
      courseName: "No data",
      completionPercentage: 0
    },
    mostEnrolledCourse: {
      courseName: "No data",
      enrollmentCount: 0
    },
    topCompletedCourse: {
      courseName: "No data",
      completedUsers: 0,
      totalEnrolledUsers: 0,
      completionRatio: 0
    }
  };

  const coursePopularity = dashboardData?.coursePopularity || {
    courses: [],
    filterPeriod: "All time"
  };

  const recentCourses = dashboardData?.recentCourses || {
    courses: []
  };

  const popularCourses = dashboardData?.popularCourses || {
    courses: []
  };

  return (
    <>
      <Header>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-semibold text-lg text-foreground dark:text-foreground">Welcome {displayName || "there"}</h1>
            <WavingHandIcon size={23} />
          </div>
          <p className="text-gray-500 dark:text-muted-foreground text-sm">
            All your admin insights are below.
          </p>
        </div>
      </Header>

      <div className="w-full min-h-screen bg-white dark:bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="xl:col-span-2 space-y-6">
              {/* Key Metrics */}
              <section>
                <div className="mb-6">
                  <h2 className="text-black dark:text-foreground font-semibold text-sm">
                    Key Metrics
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <MetricCard
                    title="Total Users"
                    value={formatNumber(keyMetrics?.totalUsers)}
                    icon={<TotalUsersIcon />}
                    backgroundColor="#E9EFF3"
                    iconBackgroundColor="#1A59C5"
                  />
                  <MetricCard
                    title="Top Completion Rate"
                    value={formatPercentage(keyMetrics?.topCompletionCategory?.completionPercentage)}
                    icon={<TotalRevenueIcon />}
                    backgroundColor="#E3F8F5"
                    iconBackgroundColor="#16B4A2"
                  />
                  <MetricCard
                    title="Most Enrolled Course"
                    value={`${keyMetrics?.mostEnrolledCourse?.courseName || "No data"} – ${formatNumber(keyMetrics?.mostEnrolledCourse?.enrollmentCount)}`}
                    icon={<DocumentsIcon />}
                    backgroundColor="#FFF6E7"
                    iconBackgroundColor="#FC9F09"
                  />
                  <MetricCard
                    title="Top Completion Course"
                    value={keyMetrics?.topCompletionCategory?.courseName || "No data"}
                    icon={<AverageRevenueIcon />}
                    backgroundColor="#FAF5FF"
                    iconBackgroundColor="#9333EA"
                  />
                  <MetricCard
                    title="Top Completed Course"
                    value={`${keyMetrics?.topCompletedCourse?.courseName || "No data"} – ${formatPercentage(keyMetrics?.topCompletedCourse?.completionRatio || 0)}`}
                    icon={<DocumentCompletedIcon />}
                    backgroundColor="#E3F8F5"
                    iconBackgroundColor="#16B4A2"
                  />
                  <MetricCard
                    title="Total Courses"
                    value={formatNumber(keyMetrics?.totalCourses)}
                    icon={<ChurnRateIcon />}
                    backgroundColor="#E9FCFF"
                    iconBackgroundColor="#13B0CC"
                  />
                </div>
              </section>

              {/* Course Popularity & Trends */}
              <CoursePopularityChart data={coursePopularity} />

              {/* Recent Courses */}
              <RecentCoursesTable courses={recentCourses.courses} />
            </div>

            {/* Popular Courses Sidebar */}
            <div className="xl:col-span-1 flex flex-col border-l border-gray-200 dark:border-border pl-6">
              <div className="flex-1 xl:sticky xl:top-6 h-full">
                <PopularCourses courses={popularCourses.courses} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Chat Bot */}
      <button
        className="fixed bottom-6 right-6 hover:scale-105 transition-transform duration-200 z-50"
        aria-label="Open chat"
      >
        <ChatBotIcon size={61} />
      </button>
    </>
  );
}
