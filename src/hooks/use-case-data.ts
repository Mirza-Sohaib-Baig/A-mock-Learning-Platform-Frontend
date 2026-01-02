import { httpClient } from "@/config/http-client";
import { useQuery } from "@tanstack/react-query";

// Fetch learners
// If organizationId is provided (for superadmin), it will be included in the API call
// If organizationId is undefined, API will be called without it (normal behavior)
export function useLearners(organizationId?: string) {
  return useQuery({
    queryKey: ["learners", organizationId],
    queryFn: async () => {
      const params: any = {
        role: "learner",
        limit: 100,
      };
      if (organizationId) {
        params.organizationId = organizationId;
      }
      const response = await httpClient.get("/users", { params });
      return response.data?.data?.items || response.data?.items || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Fetch learners enrolled in a specific course
export function useLearnersByCourseId(courseId: string | null | undefined) {
  return useQuery({
    queryKey: ["learners-by-course", courseId],
    queryFn: async () => {
      if (!courseId) {
        return [];
      }
      const response = await httpClient.get("/cases/learners", {
        params: {
          courseId,
        },
      });
      return response.data?.data || response.data || [];
    },
    enabled: !!courseId, // Only fetch when courseId is provided
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Fetch coaches
// If organizationId is provided (for superadmin), it will be included in the API call
// If organizationId is undefined, API will be called without it (normal behavior)
export function useCoaches(organizationId?: string) {
  return useQuery({
    queryKey: ["coaches", organizationId],
    queryFn: async () => {
      const params: any = {
        role: "coach",
        limit: 100,
      };
      if (organizationId) {
        params.organizationId = organizationId;
      }
      const response = await httpClient.get("/users", { params });
      return response.data?.data?.items || response.data?.items || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Fetch coaches for a specific course
export function useCoachesByCourseId(courseId: string | null | undefined) {
  return useQuery({
    queryKey: ["coaches-by-course", courseId],
    queryFn: async () => {
      if (!courseId) {
        return [];
      }
      const response = await httpClient.get("/cases/coaches", {
        params: {
          courseId,
        },
      });
      return response.data?.data || response.data || [];
    },
    enabled: !!courseId, // Only fetch when courseId is provided
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Fetch courses (for admin - shows all courses in organization)
// If organizationId is provided (for superadmin), it will be included in the API call
// If organizationId is undefined, API will be called without it (normal behavior)
export function useCoursesForCases(organizationId?: string) {
  return useQuery({
    queryKey: ["courses-list", organizationId],
    queryFn: async () => {
      const params: any = {};
      if (organizationId) {
        params.organizationId = organizationId;
      }
      const response = await httpClient.get("/courses/list", { params });
      return response.data?.data || response.data || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Fetch instructor's courses (for instructor - shows only courses assigned to instructor)
// No pagination or query params - fetches all courses for dropdown
export function useInstructorCoursesForCases() {
  return useQuery({
    queryKey: ["instructor-courses-my"],
    queryFn: async () => {
      const response = await httpClient.get("/courses/my");
      // Extract items from the response structure
      return response.data?.data?.items || response.data?.items || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Fetch flag types
export function useFlagTypes() {
  return useQuery({
    queryKey: ["flag-types"],
    queryFn: async () => {
      const response = await httpClient.get("/cases/options/flag-types");
      // New API response is a direct array in data
      return response.data?.data || response.data || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

