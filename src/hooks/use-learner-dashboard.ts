import { learnerDashboardApi, type ActivityHoursFilter, type ActivityHoursResponse, type AssignmentFilter, type WebinarFilter, type LearnerDashboardMetrics } from "@/services/learner-dashboard-api";
import { useQuery } from "@tanstack/react-query";

// Query keys for React Query
export const learnerDashboardQueryKeys = {
  all: ["learner-dashboard"] as const,
  dashboard: () => [...learnerDashboardQueryKeys.all, "complete"] as const,
  resumeCourse: () => [...learnerDashboardQueryKeys.all, "resume-course"] as const,
  overview: () => [...learnerDashboardQueryKeys.all, "overview"] as const,
  metrics: () => [...learnerDashboardQueryKeys.all, "metrics"] as const,
  activityHours: (params: ActivityHoursFilter) => [...learnerDashboardQueryKeys.all, "activity-hours", params] as const,
  enrolledCourses: () => [...learnerDashboardQueryKeys.all, "enrolled-courses"] as const,
  assignments: (params: AssignmentFilter) => [...learnerDashboardQueryKeys.all, "assignments", params] as const,
  webinars: (params: WebinarFilter) => [...learnerDashboardQueryKeys.all, "webinars", params] as const,
};

// Complete Dashboard Hook
export function useLearnerDashboard(enabled = true) {
  return useQuery({
    queryKey: learnerDashboardQueryKeys.dashboard(),
    queryFn: learnerDashboardApi.getDashboard,
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: true,
    refetchOnMount: "always", // Refetch when Home is opened so data is fresh
  });
}

// Resume Course Hook
export function useResumeCourse(enabled = true) {
  return useQuery({
    queryKey: learnerDashboardQueryKeys.resumeCourse(),
    queryFn: async () => {
      const result = await learnerDashboardApi.getResumeCourse();
      return result || null; // Ensure we never return undefined
    },
    enabled,
    staleTime: 10 * 60 * 1000, // 10 minutes
    refetchOnMount: "always", // Refetch when Home is opened so data is fresh
  });
}

// Overview Statistics Hook
export function useDashboardOverview(enabled = true) {
  return useQuery({
    queryKey: learnerDashboardQueryKeys.overview(),
    queryFn: learnerDashboardApi.getOverview,
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: true,
    refetchOnMount: "always", // Refetch when Home is opened so data is fresh
  });
}

// Dashboard Metrics (Top Cards) Hook
export function useDashboardMetrics(enabled = true) {
  return useQuery<LearnerDashboardMetrics>({
    queryKey: learnerDashboardQueryKeys.metrics(),
    queryFn: learnerDashboardApi.getMetrics,
    enabled,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchOnMount: "always", // Refetch when Home is opened so data is fresh
  });
}

// Activity Hours Hook
export function useActivityHours(params: ActivityHoursFilter = {}, enabled = true) {
  return useQuery<ActivityHoursResponse>({
    queryKey: learnerDashboardQueryKeys.activityHours(params),
    queryFn: () => learnerDashboardApi.getActivityHours(params),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnMount: "always", // Refetch when Home is opened so data is fresh
  });
}

// Enrolled Courses Hook
export function useEnrolledCourses(enabled = true) {
  return useQuery({
    queryKey: learnerDashboardQueryKeys.enrolledCourses(),
    queryFn: learnerDashboardApi.getEnrolledCourses,
    enabled,
    staleTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: true,
    refetchOnMount: "always", // Refetch when Home is opened so data is fresh
  });
}

// Assignments Hook
export function useAssignments(params: AssignmentFilter = {}, enabled = true) {
  return useQuery({
    queryKey: learnerDashboardQueryKeys.assignments(params),
    queryFn: () => learnerDashboardApi.getAssignments(params),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Webinars Hook
export function useWebinars(params: WebinarFilter = {}, enabled = true) {
  return useQuery({
    queryKey: learnerDashboardQueryKeys.webinars(params),
    queryFn: () => learnerDashboardApi.getWebinars(params),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
