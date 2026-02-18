"use client";

import { InstructorHeader } from "@/app/(instructor-dashboard)/_components/instructor-header";
import { useMyLearnerDashboard } from "@/hooks/use-my-learner-dashboard";
import { useMyCourses } from "@/hooks/use-instructor-courses";
import type { MyLearnerDashboardFilters } from "@/types/my-learner-dashboard";
import { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ClipboardCheck, TrendingUp, BarChart3, BookOpen, FileQuestion, FileText, Clock, Send, CheckCircle2 } from "lucide-react";
import { EnrolledCourseCard } from "./_components/enrolled-course-card";

export default function MyLearnerDetailPage() {
  const params = useParams();
  const userId = typeof params.userId === "string" ? params.userId : null;

  const [filters, setFilters] = useState<MyLearnerDashboardFilters>({
    dateRange: "all",
  });

  const { data: coursesResponse } = useMyCourses({
    page: 1,
    limit: 100,
    sortOrder: "DESC",
  });
  const courses = coursesResponse?.data?.items ?? [];

  const effectiveFilters = useMemo(() => {
    const f: MyLearnerDashboardFilters = {
      dateRange: filters.dateRange,
      courseId: filters.courseId ?? null,
    };
    if (filters.dateRange === "custom" && filters.startDate && filters.endDate) {
      f.startDate = filters.startDate;
      f.endDate = filters.endDate;
    }
    return f;
  }, [filters]);

  const canFetchDashboard =
    !!userId &&
    (filters.dateRange !== "custom" || (!!filters.startDate && !!filters.endDate));

  const { data: dashboardData, isLoading: loadingDashboard, error } = useMyLearnerDashboard(
    canFetchDashboard ? userId : null,
    effectiveFilters
  );

  const setDateRange = (dateRange: MyLearnerDashboardFilters["dateRange"]) => {
    setFilters((prev) => ({ ...prev, dateRange }));
  };
  const setCourseId = (courseId: string | null) => {
    setFilters((prev) => ({ ...prev, courseId: courseId || undefined }));
  };
  const setCustomDates = (startDate: string, endDate: string) => {
    setFilters((prev) => ({ ...prev, startDate, endDate }));
  };

  const performanceLabel = (v: string) => {
    switch (v) {
      case "above":
        return "Above class";
      case "at":
        return "At class average";
      case "below":
        return "Below class";
      default:
        return "No data";
    }
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" });
  /** Format number with up to 4 decimal places, trim trailing zeros (for API time values). */
  const toMax4Decimals = (n: number) => parseFloat(Number(n).toFixed(4)).toString();
  /** API can return timeSpentSeconds with up to 4 decimal places (quizzes/assignments). */
  const formatDuration = (seconds: number) => {
    const s = Number(seconds);
    if (Number.isNaN(s) || s < 0) return "—";
    if (s < 60) return `${toMax4Decimals(s)}s`;
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return sec ? `${m}m ${toMax4Decimals(sec)}s` : `${m}m`;
  };
  /** API can return hours with up to 4 decimal places; display without trailing zeros */
  const formatHours = (hours: number) => {
    const n = Number(hours);
    return Number.isNaN(n) || n < 0 ? "—" : toMax4Decimals(n);
  };

  if (!userId) {
    return (
      <>
        <InstructorHeader>
          <div>
            <h5 className="font-semibold text-base text-black">Invalid learner</h5>
            <p className="text-sm text-gray-600">Missing learner ID.</p>
          </div>
        </InstructorHeader>
        <div className="p-6">
          <Link
            href="/instructor/learners"
            className="text-sm text-blue-600 hover:underline flex items-center gap-1"
          >
            <ChevronLeft className="h-4 w-4" /> Back to My Learner
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <InstructorHeader>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Link
              href="/instructor/learners"
              className="text-muted-foreground hover:text-foreground flex items-center gap-1"
            >
              <ChevronLeft className="h-4 w-4" />
            </Link>
            <div>
              <h5 className="font-semibold text-base text-black">My Learner</h5>
              <p className="text-sm text-gray-600">KPIs for this learner</p>
            </div>
          </div>
        </div>
      </InstructorHeader>

      <div className="p-6 bg-gray-50 space-y-6">
        {/* Filters */}
        <Card className="border border-border bg-card shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Filters</CardTitle>
            <p className="text-sm text-muted-foreground">Filter KPIs by course and date range.</p>
          </CardHeader>
          <CardContent className="flex flex-wrap items-end gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">Course</label>
              <Select
                value={filters.courseId ?? "all"}
                onValueChange={(v) => setCourseId(v === "all" ? null : v)}
              >
                <SelectTrigger className="w-[220px]">
                  <SelectValue placeholder="All courses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All courses</SelectItem>
                  {courses.map((c) => (
                    <SelectItem key={c.courseId} value={c.courseId}>
                      {c.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">Date range</label>
              <Select
                value={filters.dateRange}
                onValueChange={(v) => setDateRange(v as MyLearnerDashboardFilters["dateRange"])}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All (all time)</SelectItem>
                  <SelectItem value="last7Days">Last 7 days</SelectItem>
                  <SelectItem value="currentMonth">Current month</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {filters.dateRange === "custom" && (
              <>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">Start date</label>
                  <Input
                    type="date"
                    value={filters.startDate ?? ""}
                    onChange={(e) => setCustomDates(e.target.value, filters.endDate ?? "")}
                    className="w-[160px]"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">End date</label>
                  <Input
                    type="date"
                    value={filters.endDate ?? ""}
                    onChange={(e) => setCustomDates(filters.startDate ?? "", e.target.value)}
                    className="w-[160px]"
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {filters.dateRange === "custom" && (!filters.startDate || !filters.endDate) && (
          <div className="rounded-lg bg-muted px-4 py-3 text-sm text-muted-foreground">
            Select start and end date to load data.
          </div>
        )}

        {error && (
          <div className="rounded-lg bg-destructive/10 text-destructive px-4 py-3 text-sm">
            {(error as Error)?.message ?? "Failed to load learner dashboard."}
          </div>
        )}

        {loadingDashboard && !dashboardData && canFetchDashboard && (
          <div className="flex items-center justify-center py-12 text-muted-foreground">
            Loading...
          </div>
        )}

        {dashboardData && (
          <div className="space-y-8">
            {dashboardData.dateRange && (
              <p className="text-sm text-muted-foreground">
                Period: {dashboardData.dateRange.start} to {dashboardData.dateRange.end}
                {dashboardData.courseIdFilter && " (filtered by course)"}
              </p>
            )}

            {/* Assignment counts - Pending, Submitted, Graded */}
            {(typeof dashboardData.assignmentsPending === "number" || typeof dashboardData.assignmentsSubmitted === "number" || typeof dashboardData.assignmentsGraded === "number") && (
              <div>
                <h3 className="text-xl font-bold mb-3 lg:mb-4 text-foreground">Assignments</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:gap-4">
                  <div className="flex items-center bg-amber-50 dark:bg-amber-950 rounded-xl p-3 lg:p-4 h-full border border-amber-100 dark:border-amber-900">
                    <div className="flex items-center justify-center w-10 h-10 lg:w-12 lg:h-12 bg-amber-600 rounded-lg mr-3 lg:mr-4 flex-shrink-0">
                      <Clock className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
                    </div>
                    <div className="flex flex-col text-left min-w-0">
                      <span className="text-xs lg:text-sm text-muted-foreground">Pending</span>
                      <span className="text-base lg:text-lg font-bold text-foreground">
                        {typeof dashboardData.assignmentsPending === "number" ? dashboardData.assignmentsPending : "—"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center bg-blue-50 dark:bg-blue-950 rounded-xl p-3 lg:p-4 h-full border border-blue-100 dark:border-blue-900">
                    <div className="flex items-center justify-center w-10 h-10 lg:w-12 lg:h-12 bg-blue-600 rounded-lg mr-3 lg:mr-4 flex-shrink-0">
                      <Send className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
                    </div>
                    <div className="flex flex-col text-left min-w-0">
                      <span className="text-xs lg:text-sm text-muted-foreground">Submitted</span>
                      <span className="text-base lg:text-lg font-bold text-foreground">
                        {typeof dashboardData.assignmentsSubmitted === "number" ? dashboardData.assignmentsSubmitted : "—"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center bg-emerald-50 dark:bg-emerald-950 rounded-xl p-3 lg:p-4 h-full border border-emerald-100 dark:border-emerald-900">
                    <div className="flex items-center justify-center w-10 h-10 lg:w-12 lg:h-12 bg-emerald-600 rounded-lg mr-3 lg:mr-4 flex-shrink-0">
                      <CheckCircle2 className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
                    </div>
                    <div className="flex flex-col text-left min-w-0">
                      <span className="text-xs lg:text-sm text-muted-foreground">Graded</span>
                      <span className="text-base lg:text-lg font-bold text-foreground">
                        {typeof dashboardData.assignmentsGraded === "number" ? dashboardData.assignmentsGraded : "—"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Metrics - same style as instructor dashboard overview cards */}
            <div>
              <h3 className="text-xl font-bold mb-3 lg:mb-4 text-foreground">Metrics</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-4">
                <div className="flex items-center bg-blue-50 dark:bg-blue-950 rounded-xl p-3 lg:p-4 h-full border border-blue-100 dark:border-blue-900">
                  <div className="flex items-center justify-center w-10 h-10 lg:w-12 lg:h-12 bg-blue-600 rounded-lg mr-3 lg:mr-4 flex-shrink-0">
                    <ClipboardCheck className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
                  </div>
                  <div className="flex flex-col text-left min-w-0">
                    <span className="text-xs lg:text-sm text-muted-foreground">Quiz score vs class</span>
                    <span className="text-base lg:text-lg font-bold text-foreground">
                      {dashboardData.assessmentScores.averageQuizScore != null
                        ? `${dashboardData.assessmentScores.averageQuizScore}%`
                        : "—"}
                    </span>
                    <span className="text-xs text-muted-foreground mt-0.5">
                      Class avg: {dashboardData.assessmentScores.classAverageQuizScore != null ? `${dashboardData.assessmentScores.classAverageQuizScore}%` : "—"} · {performanceLabel(dashboardData.assessmentScores.quizPerformanceVsClass)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center bg-green-50 dark:bg-green-950 rounded-xl p-3 lg:p-4 h-full border border-green-100 dark:border-green-900">
                  <div className="flex items-center justify-center w-10 h-10 lg:w-12 lg:h-12 bg-green-600 rounded-lg mr-3 lg:mr-4 flex-shrink-0">
                    <TrendingUp className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
                  </div>
                  <div className="flex flex-col text-left min-w-0">
                    <span className="text-xs lg:text-sm text-muted-foreground">Assignment score vs class</span>
                    <span className="text-base lg:text-lg font-bold text-foreground">
                      {dashboardData.assessmentScores.averageAssignmentScore != null
                        ? `${dashboardData.assessmentScores.averageAssignmentScore}%`
                        : "—"}
                    </span>
                    <span className="text-xs text-muted-foreground mt-0.5">
                      Class avg: {dashboardData.assessmentScores.classAverageAssignmentScore != null ? `${dashboardData.assessmentScores.classAverageAssignmentScore}%` : "—"} · {performanceLabel(dashboardData.assessmentScores.assignmentPerformanceVsClass)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quizzes list */}
            <Card className="border border-border shadow-sm overflow-hidden">
              <CardHeader className="bg-blue-50/50 dark:bg-blue-950/30 border-b">
                <CardTitle className="text-base flex items-center gap-2">
                  <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600 text-white">
                    <FileQuestion className="h-4 w-4" />
                  </span>
                  Quizzes
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Completed quizzes with score and time spent.
                </p>
              </CardHeader>
              <CardContent>
                {dashboardData.assessmentScores.quizzes && dashboardData.assessmentScores.quizzes.length > 0 ? (
                  <div className="rounded-md border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/50">
                          <TableHead className="font-medium">Score</TableHead>
                          <TableHead className="font-medium">Completed</TableHead>
                          <TableHead className="font-medium">Time spent</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {dashboardData.assessmentScores.quizzes.map((q, i) => (
                          <TableRow key={`${q.courseId}-${q.lessonSlug}-${i}`}>
                            <TableCell className="font-medium">{q.score}%</TableCell>
                            <TableCell className="text-muted-foreground text-sm">
                              {formatDate(q.completedAt)}
                            </TableCell>
                            <TableCell>{formatHours(q.timeSpentHours ?? 0)} h</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground py-4">No quizzes completed yet.</p>
                )}
              </CardContent>
            </Card>

            {/* Assignments list */}
            <Card className="border border-border shadow-sm overflow-hidden">
              <CardHeader className="bg-green-50/50 dark:bg-green-950/30 border-b">
                <CardTitle className="text-base flex items-center gap-2">
                  <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-green-600 text-white">
                    <FileText className="h-4 w-4" />
                  </span>
                  Assignments
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Completed assignments with score and time spent.
                </p>
              </CardHeader>
              <CardContent>
                {dashboardData.assessmentScores.assignments && dashboardData.assessmentScores.assignments.length > 0 ? (
                  <div className="rounded-md border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/50">
                          <TableHead className="font-medium">Score</TableHead>
                          <TableHead className="font-medium">Completed</TableHead>
                          <TableHead className="font-medium">Time spent</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {dashboardData.assessmentScores.assignments.map((a, i) => (
                          <TableRow key={`${a.courseId}-${a.lessonSlug}-${i}`}>
                            <TableCell className="font-medium">{a.score}%</TableCell>
                            <TableCell className="text-muted-foreground text-sm">
                              {formatDate(a.completedAt)}
                            </TableCell>
                            <TableCell>{formatHours(a.timeSpentHours ?? 0)} h</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground py-4">No assignments completed yet.</p>
                )}
              </CardContent>
            </Card>

            {/* Activity tracking */}
            <Card className="border border-border shadow-sm overflow-hidden">
              <CardHeader className="bg-purple-50/50 dark:bg-purple-950/30 border-b">
                <CardTitle className="text-base flex items-center gap-2">
                  <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-600 text-white">
                    <BarChart3 className="h-4 w-4" />
                  </span>
                  Activity tracking
                </CardTitle>
                <p className="text-sm text-muted-foreground">Total time spent in courses (hours).</p>
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Total active hours:</span>
                  <span className="text-lg font-bold text-foreground">
                    {formatHours(dashboardData.activityTracking.activeHours)} h
                  </span>
                </div>
                {dashboardData.activityTracking.byCourse &&
                  dashboardData.activityTracking.byCourse.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-2">By course</p>
                      <div className="rounded-md border overflow-hidden">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-muted/50">
                              <TableHead className="font-medium">Course</TableHead>
                              <TableHead className="font-medium text-right">Hours</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {dashboardData.activityTracking.byCourse.map((row) => (
                              <TableRow key={row.courseId}>
                                <TableCell>{row.courseTitle}</TableCell>
                                <TableCell className="text-right">{formatHours(row.hours)}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  )}
              </CardContent>
            </Card>

            {/* Enrolled Courses (no links) */}
            <Card className="border border-border shadow-sm overflow-hidden">
              <CardHeader className="bg-amber-50/50 dark:bg-amber-950/30 border-b">
                <CardTitle className="text-base flex items-center gap-2">
                  <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-600 text-white">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  Enrolled Courses
                </CardTitle>
                <p className="text-sm text-muted-foreground">Courses this learner is enrolled in.</p>
              </CardHeader>
              <CardContent className="pt-4">
                {dashboardData.enrolledCourses && dashboardData.enrolledCourses.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {dashboardData.enrolledCourses.map((course) => (
                      <EnrolledCourseCard key={course.courseId} course={course} />
                    ))}
                  </div>
                ) : (
                  <p className="py-8 text-center text-muted-foreground text-sm">No enrolled courses.</p>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </>
  );
}
