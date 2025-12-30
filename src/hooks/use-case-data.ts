import { httpClient } from "@/config/http-client";
import { useQuery } from "@tanstack/react-query";

// Fetch learners
export function useLearners() {
  return useQuery({
    queryKey: ["learners"],
    queryFn: async () => {
      const response = await httpClient.get("/users", {
        params: {
          role: "learner",
          limit: 100,
        },
      });
      return response.data?.data?.items || response.data?.items || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Fetch coaches
export function useCoaches() {
  return useQuery({
    queryKey: ["coaches"],
    queryFn: async () => {
      const response = await httpClient.get("/users", {
        params: {
          role: "coach",
          limit: 100,
        },
      });
      return response.data?.data?.items || response.data?.items || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Fetch courses
export function useCoursesForCases() {
  return useQuery({
    queryKey: ["courses-list"],
    queryFn: async () => {
      const response = await httpClient.get("/courses/list");
      return response.data?.data || response.data || [];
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
      return response.data?.data?.flagTypes || response.data?.flagTypes || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

