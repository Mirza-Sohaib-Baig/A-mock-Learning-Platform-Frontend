import { learnerCoursesApi } from "@/services/learner-courses-api";
import { useQuery } from "@tanstack/react-query";

export const useAvailableCourses = () => {
  return useQuery({
    queryKey: ["available-courses"],
    queryFn: async () => {
      const response = await learnerCoursesApi.getCourses({ limit: 100 });
      console.log("Courses API response:", response);
      console.log("Courses data structure:", {
        hasCourses: !!response.courses,
        coursesType: typeof response.courses,
        isArray: Array.isArray(response.courses),
        coursesLength: response.courses?.length || 0
      });
      return response;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
};
