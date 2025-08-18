import { ExamTimeslotsApiService } from "@/services/exam-timeslots-api";
import { useQuery } from "@tanstack/react-query";

// Hook for fetching exam timeslots by course ID
export function useExamTimeslotsByCourse(courseId: string) {
  return useQuery({
    queryKey: ["exam-timeslots", courseId],
    queryFn: () => ExamTimeslotsApiService.getTimeslotsByCourse(courseId),
    enabled: !!courseId, // Only run query if courseId is provided
    staleTime: 2 * 60 * 1000, // 2 minutes (shorter cache for timeslots as they can change frequently)
    gcTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error: any) => {
      // Don't retry on 403 (forbidden) or 401 (unauthorized) or 404 (not found)
      if (
        error?.response?.status === 403 ||
        error?.response?.status === 401 ||
        error?.response?.status === 404
      ) {
        return false;
      }
      return failureCount < 3;
    },
  });
}

// Hook for getting formatted timeslots ready for UI display
export function useFormattedTimeslots(courseId: string) {
  const { data: examsWithTimeslots = [], ...queryResult } =
    useExamTimeslotsByCourse(courseId);

  const formattedTimeslots =
    ExamTimeslotsApiService.formatTimeslotsForUI(examsWithTimeslots);

  return {
    ...queryResult,
    data: formattedTimeslots,
    examsWithTimeslots, // Also provide raw data if needed
  };
}

