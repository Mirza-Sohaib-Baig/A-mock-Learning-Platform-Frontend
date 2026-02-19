"use client";

import { Header } from "@/components/header";
import {
    ChatBotIcon,
    DocumentsIcon,
    TotalUsersIcon,
    TotalRevenueIcon,
    DocumentCompletedIcon,
    WavingHandIcon
} from "@/components/icons";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAdminDashboard } from "@/hooks/use-admin-dashboard";
import { useDashboardOrganizations } from "@/hooks/use-organizations";
import { useAuth } from "@/hooks/use-auth";
import { hasWhoamiPermission } from "@/lib/whoami-permissions";
import { useSidebar } from "@/hooks/use-sidebar";
import { Loader2, GraduationCap, UserCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { CoursePopularityChart } from "./_components/course-popularity-chart";
import { Dropdown, type DropdownOption } from "./_components/dropdown";
import { MetricCard } from "./_components/metric-card";
import { MetricCardWithBreakdown } from "./_components/metric-card-with-breakdown";
import { RecentCoursesTable } from "./_components/recent-courses-table";
import { InstructorStatisticsTable } from "./_components/instructor-statistics-table";

/** Capitalize first letter (title case for a single word) */
function toTitleCase(str: string | undefined): string {
  if (!str?.trim()) return "";
  return str.trim().charAt(0).toUpperCase() + str.trim().slice(1).toLowerCase();
}

export default function Admin() {
  const { whoamiUser } = useAuth();
  const { selectedRoleId } = useSidebar();
  const [selectedOrganizationId, setSelectedOrganizationId] = useState<string>("all");

  // Check if user is superadmin - must have Dashboard.Superadmin.View permission
  const isSuperadmin = useMemo(() => {
    return hasWhoamiPermission(
      whoamiUser,
      "Dashboard",
      "Superadmin",
      "View",
      selectedRoleId
    );
  }, [whoamiUser, selectedRoleId]);

  // Check if user is admin (not superadmin) - must have Dashboard.Admin.View permission
  const isAdmin = useMemo(() => {
    // Only return true if user has admin permission but NOT superadmin permission
    const hasAdminPermission = hasWhoamiPermission(
      whoamiUser,
      "Dashboard",
      "Admin",
      "View",
      selectedRoleId
    );
    return hasAdminPermission && !isSuperadmin;
  }, [whoamiUser, selectedRoleId, isSuperadmin]);

  const displayName = useMemo(() => {
    const first = toTitleCase(whoamiUser?.firstName);
    const last = toTitleCase(whoamiUser?.lastName);
    if (first || last) return [first, last].filter(Boolean).join(" ");
    return whoamiUser?.username ?? "";
  }, [whoamiUser?.firstName, whoamiUser?.lastName, whoamiUser?.username]);

  // Fetch organizations for dropdown (for superadmin and admin)
  // Only fetch if user is superadmin or admin (not legacy admin)
  const { data: organizations, isLoading: isLoadingOrganizations } = useDashboardOrganizations(
    isAdmin, 
    isSuperadmin || isAdmin // Only enable if we know the user is superadmin or admin
  );
  
  // Fetch dashboard data with selected organization
  // For superadmin: use superadmin API
  // For admin: use admin V3 API
  // For regular admin (legacy): use old admin API
  const { data: dashboardData, isLoading, error } = useAdminDashboard(
    (isSuperadmin || isAdmin) ? (selectedOrganizationId === "all" ? undefined : selectedOrganizationId) : undefined,
    isSuperadmin,
    isAdmin
  );

  // Prepare dropdown options with safety checks (only for superadmin)
  const organizationOptions: DropdownOption[] = useMemo(() => {
    if (!isSuperadmin) {
      return [];
    }
    
    const options: DropdownOption[] = [
      { label: "All", value: "all" }
    ];
    
    // Ensure organizations is an array before iterating
    if (organizations && Array.isArray(organizations) && organizations.length > 0) {
      organizations.forEach((org: { organizationId: string; name: string; status: string }) => {
        if (org && org.organizationId && org.name) {
          options.push({
            label: org.name,
            value: org.organizationId
          });
        }
      });
    }
    
    return options;
  }, [organizations, isSuperadmin]);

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
          <div className="p-3 sm:p-4 lg:p-6">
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
          <div className="p-3 sm:p-4 lg:p-6">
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

  // Safe data access with fallbacks - handle superadmin, admin V3, and regular admin API structures
  // For superadmin: use new structure (totalCustomers, totalUsers, totalEnrolledCourses)
  // For admin V3: use V3 structure (totalLearners, totalCourses, totalInstructors, totalCoach, totalCase)
  // For regular admin (legacy): use old structure (keyMetrics, coursePopularity, recentCourses)
  
  // Superadmin structure (ONLY if isSuperadmin is true)
  const totalCustomers = isSuperadmin ? (dashboardData?.totalCustomers || {
    total: 0,
    active: 0,
    inactive: 0
  }) : {
    total: 0,
    active: 0,
    inactive: 0
  };

  const totalUsers = isSuperadmin ? (dashboardData?.totalUsers || {
    total: 0,
    active: 0,
    inactive: 0
  }) : {
    total: 0,
    active: 0,
    inactive: 0
  };

  const superadminTotalEnrolledCourses = isSuperadmin ? (dashboardData?.totalEnrolledCourses || {
    totalEnrollments: 0,
    topCourses: []
  }) : {
    totalEnrollments: 0,
    topCourses: []
  };

  const coursePopularityVisualization = isSuperadmin ? (dashboardData?.coursePopularityVisualization || {
    courses: [],
    filterPeriod: "All time"
  }) : {
    courses: [],
    filterPeriod: "All time"
  };

  const instructorStatistics = isSuperadmin ? (dashboardData?.instructorStatistics || {
    total: 0,
    instructors: []
  }) : {
    total: 0,
    instructors: []
  };

  // Admin V3 structure (ONLY if isAdmin is true)
  const totalLearners = isAdmin ? (dashboardData?.totalLearners || {
    total: 0,
    active: 0,
    inactive: 0
  }) : {
    total: 0,
    active: 0,
    inactive: 0
  };

  const adminTotalCourses = isAdmin ? (dashboardData?.totalCourses || {
    total: 0
  }) : {
    total: 0
  };

  const adminTotalEnrolledCourses = isAdmin ? (dashboardData?.totalEnrolledCourses || {
    totalEnrollments: 0,
    topCourses: []
  }) : {
    totalEnrollments: 0,
    topCourses: []
  };

  const totalInstructors = isAdmin ? (dashboardData?.totalInstructors || {
    total: 0,
    active: 0,
    inactive: 0
  }) : {
    total: 0,
    active: 0,
    inactive: 0
  };

  const totalCoach = isAdmin ? (dashboardData?.totalCoach || {
    total: 0,
    active: 0,
    inactive: 0
  }) : {
    total: 0,
    active: 0,
    inactive: 0
  };

  const totalCase = isAdmin ? (dashboardData?.totalCase || {
    total: 0,
    unresolved: 0
  }) : {
    total: 0,
    unresolved: 0
  };

  // Regular admin structure (ONLY if neither superadmin nor admin)
  const keyMetrics = (!isSuperadmin && !isAdmin) ? ((dashboardData as any)?.keyMetrics) : undefined;
  const oldCoursePopularity = (!isSuperadmin && !isAdmin) ? ((dashboardData as any)?.coursePopularity) : undefined;
  const oldRecentCourses = (!isSuperadmin && !isAdmin) ? ((dashboardData as any)?.recentCourses) : undefined;

  // Transform data based on user role - strict check
  const enrolledCourses = isSuperadmin ? {
    courses: (superadminTotalEnrolledCourses.topCourses || []).map(course => ({
      courseName: course.title,
      learnersCount: course.learnersCount,
      organizationName: course.organizationName
    }))
  } : isAdmin ? {
    courses: (adminTotalEnrolledCourses.topCourses || []).map(course => ({
      courseName: course.title,
      learnersCount: course.learnersEnrolled,
      organizationName: null // Admin V3 API doesn't include organizationName in topCourses
    }))
  } : {
    courses: (oldRecentCourses?.courses || []).map((course: any) => ({
      courseName: course.courseName || course.title || "",
      learnersCount: course.learnersCount || course.enrolledLearners || 0,
      organizationName: course.organizationName || null
    }))
  };

  // Transform coursePopularityVisualization to CoursePopularityData format for chart
  // For admin V3, we'll use the topCourses from totalEnrolledCourses
  const coursePopularity = isSuperadmin ? {
    courses: (coursePopularityVisualization.courses || []).map(course => ({
      courseName: course.courseName,
      learnersEnrolled: course.learnersEnrolled,
      learnersCompleted: course.learnersCompleted
    })),
    filterPeriod: coursePopularityVisualization.filterPeriod,
    complete: coursePopularityVisualization.complete
  } : isAdmin ? {
    courses: (adminTotalEnrolledCourses.topCourses || []).map(course => ({
      courseName: course.title,
      learnersEnrolled: course.learnersEnrolled
    })),
    filterPeriod: "All time"
  } : {
    courses: (oldCoursePopularity?.courses || []).map((course: any) => ({
      courseName: course.courseName || "",
      learnersEnrolled: course.learnersEnrolled || 0,
      learnersCompleted: course.learnersCompleted
    })),
    filterPeriod: oldCoursePopularity?.filterPeriod || "All time"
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
        <div className="p-3 sm:p-4 lg:p-6">
          <div className="space-y-6">
            {/* Organization Filter Dropdown - Only for Superadmin */}
            {isSuperadmin && (
              <div className="flex justify-end">
                <div className="flex items-center gap-3">
                  <label className="text-sm text-gray-600 dark:text-muted-foreground font-medium">
                    Filter by Organization:
                  </label>
                  {isLoadingOrganizations ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-gray-600 dark:text-muted-foreground" />
                      <span className="text-xs text-gray-500 dark:text-muted-foreground">Loading...</span>
                    </div>
                  ) : (
                    <Dropdown
                      options={organizationOptions}
                      value={selectedOrganizationId}
                      defaultValue="all"
                      onSelect={setSelectedOrganizationId}
                      placeholder="Select organization"
                    />
                  )}
                </div>
              </div>
            )}

            {/* Organization Filter Dropdown - For Admin (if they have multiple organizations) */}
            {isAdmin && organizations && organizations.length > 1 && (
              <div className="flex justify-end">
                <div className="flex items-center gap-3">
                  <label className="text-sm text-gray-600 dark:text-muted-foreground font-medium">
                    Filter by Organization:
                  </label>
                  {isLoadingOrganizations ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-gray-600 dark:text-muted-foreground" />
                      <span className="text-xs text-gray-500 dark:text-muted-foreground">Loading...</span>
                    </div>
                  ) : (
                    <Dropdown
                      options={[
                        { label: "All", value: "all" },
                        ...(organizations.map((org: { organizationId: string; name: string }) => ({
                          label: org.name,
                          value: org.organizationId
                        })))
                      ]}
                      defaultValue="all"
                      onSelect={setSelectedOrganizationId}
                      placeholder="Select organization"
                    />
                  )}
                </div>
              </div>
            )}

            {/* Dashboard */}
            <section>
              <div className="mb-6">
                <h2 className="text-black dark:text-foreground font-bold text-2xl">
                  Dashboard
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {isSuperadmin ? (
                  <>
                    <MetricCardWithBreakdown
                      title="Total Customers"
                      total={totalCustomers.total}
                      active={totalCustomers.active}
                      inactive={totalCustomers.inactive}
                      icon={<TotalUsersIcon />}
                      backgroundColor="#E9EFF3"
                      iconBackgroundColor="#1A59C5"
                      formatNumber={formatNumber}
                      hideInactive
                      href="/admin/organizations"
                    />
                    <MetricCardWithBreakdown
                      title="Total Users"
                      total={totalUsers.total}
                      active={totalUsers.active}
                      inactive={totalUsers.inactive}
                      icon={<TotalRevenueIcon />}
                      backgroundColor="#FFF6E7"
                      iconBackgroundColor="#FC9F09"
                      formatNumber={formatNumber}
                      href="/admin/users"
                    />
                    <MetricCard
                      title="Total Enrolled Courses"
                      value={formatNumber(superadminTotalEnrolledCourses.totalEnrollments)}
                      icon={<DocumentCompletedIcon />}
                      backgroundColor="#E3F8F5"
                      iconBackgroundColor="#16B4A2"
                      href="/admin/courses"
                    />
                  </>
                ) : isAdmin ? (
                  // Admin V3 metrics
                  <>
                    <MetricCardWithBreakdown
                      title="Total Learners"
                      total={totalLearners.total}
                      active={totalLearners.active}
                      inactive={totalLearners.inactive}
                      icon={<TotalUsersIcon />}
                      backgroundColor="#E9EFF3"
                      iconBackgroundColor="#1A59C5"
                      formatNumber={formatNumber}
                      activeLabel="Active (last 30 days)"
                      href="/admin/users"
                    />
                    <MetricCard
                      title="Total Courses"
                      value={formatNumber(adminTotalCourses.total)}
                      icon={<DocumentsIcon />}
                      backgroundColor="#FFF6E7"
                      iconBackgroundColor="#FC9F09"
                      href="/admin/courses"
                    />
                    <MetricCard
                      title="Total Enrolled Courses"
                      value={formatNumber(adminTotalEnrolledCourses.totalEnrollments)}
                      icon={<DocumentCompletedIcon />}
                      backgroundColor="#E3F8F5"
                      iconBackgroundColor="#16B4A2"
                      href="/admin/courses"
                    />
                    <MetricCardWithBreakdown
                      title="Total Instructors"
                      total={totalInstructors.total}
                      active={totalInstructors.active}
                      inactive={totalInstructors.inactive}
                      icon={<UserCircle size={24} />}
                      backgroundColor="#E9EFF3"
                      iconBackgroundColor="#1A59C5"
                      formatNumber={formatNumber}
                      href="/admin/users"
                    />
                    <MetricCardWithBreakdown
                      title="Total Coaches"
                      total={totalCoach.total}
                      active={totalCoach.active}
                      inactive={totalCoach.inactive}
                      icon={<GraduationCap size={24} />}
                      backgroundColor="#FFF6E7"
                      iconBackgroundColor="#FC9F09"
                      formatNumber={formatNumber}
                      href="/admin/users"
                    />
                    <MetricCardWithBreakdown
                      title="Total Cases"
                      total={totalCase.total}
                      active={totalCase.unresolved}
                      inactive={totalCase.total - totalCase.unresolved}
                      activeLabel="Unresolved"
                      inactiveLabel="Resolved"
                      icon={<DocumentsIcon />}
                      backgroundColor="#E3F8F5"
                      iconBackgroundColor="#16B4A2"
                      formatNumber={formatNumber}
                      href="/admin/cases"
                    />
                  </>
                ) : (
                  // Regular admin metrics (old structure)
                  <>
                    {keyMetrics?.totalUsers !== undefined && (
                      <MetricCard
                        title="Total Users"
                        value={formatNumber(keyMetrics.totalUsers)}
                        icon={<TotalUsersIcon />}
                        backgroundColor="#E9EFF3"
                        iconBackgroundColor="#1A59C5"
                      />
                    )}
                    {keyMetrics?.totalCourses !== undefined && (
                      <MetricCard
                        title="Total Courses"
                        value={formatNumber(keyMetrics.totalCourses)}
                        icon={<DocumentsIcon />}
                        backgroundColor="#FFF6E7"
                        iconBackgroundColor="#FC9F09"
                      />
                    )}
                    {keyMetrics?.mostEnrolledCourse?.enrollmentCount !== undefined && (
                      <MetricCard
                        title="Most Enrolled Course"
                        value={`${keyMetrics.mostEnrolledCourse.courseName || "No data"} – ${formatNumber(keyMetrics.mostEnrolledCourse.enrollmentCount)}`}
                        icon={<DocumentCompletedIcon />}
                        backgroundColor="#E3F8F5"
                        iconBackgroundColor="#16B4A2"
                      />
                    )}
                  </>
                )}
              </div>
            </section>

            {/* Main Content - Full Width */}
            <div className="space-y-6">
              {/* Course Popularity & Trends */}
              <CoursePopularityChart 
                data={coursePopularity} 
                organizationId={(isSuperadmin || isAdmin) ? (selectedOrganizationId === "all" ? undefined : selectedOrganizationId) : undefined}
                isAdmin={isAdmin}
              />

              {/* Total Enrolled Courses */}
              <RecentCoursesTable courses={enrolledCourses.courses} />

              {/* Instructor Statistics - Only for Superadmin */}
              {isSuperadmin && (
                <InstructorStatisticsTable 
                  data={instructorStatistics} 
                  isLoading={isLoading}
                />
              )}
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
