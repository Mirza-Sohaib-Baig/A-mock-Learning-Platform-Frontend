import { TimeslotsApiService } from "@/services/timeslots-api";
import {
    CreateMultipleTimeslotsRequest,
    CreateTimeslotRequest,
    GenerateTimeslotsRequest,
    UpdateTimeslotRequest,
} from "@/types/timeslot";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// Query keys
export const timeslotKeys = {
  all: ["timeslots"] as const,
  byExam: (examId: string) => [...timeslotKeys.all, "exam", examId] as const,
  byCourse: (courseId: string) => [...timeslotKeys.all, "course", courseId] as const,
  publishedExams: () => [...timeslotKeys.all, "published-exams"] as const,
};

// Get timeslots for a specific exam
export function useTimeslotsForExam(examId: string) {
  return useQuery({
    queryKey: timeslotKeys.byExam(examId),
    queryFn: () => TimeslotsApiService.getTimeslotsForExam(examId),
    enabled: !!examId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Get timeslots by course
export function useTimeslotsByCourse(courseId: string) {
  return useQuery({
    queryKey: timeslotKeys.byCourse(courseId),
    queryFn: () => TimeslotsApiService.getTimeslotsByCourse(courseId),
    enabled: !!courseId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Get published exams for dropdown
export function usePublishedExams() {
  return useQuery({
    queryKey: timeslotKeys.publishedExams(),
    queryFn: () => TimeslotsApiService.getPublishedExams(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

// Create single timeslot
export function useCreateTimeslot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ examId, timeslot }: { examId: string; timeslot: CreateTimeslotRequest }) =>
      TimeslotsApiService.createTimeslot(examId, timeslot),
    onSuccess: (data, variables) => {
      toast.success("Timeslot created successfully");
      queryClient.invalidateQueries({
        queryKey: timeslotKeys.byExam(variables.examId),
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create timeslot");
    },
  });
}

// Create multiple timeslots
export function useCreateMultipleTimeslots() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ examId, request }: { examId: string; request: CreateMultipleTimeslotsRequest }) =>
      TimeslotsApiService.createMultipleTimeslots(examId, request),
    onSuccess: (data, variables) => {
      toast.success(`${data.length} timeslots created successfully`);
      queryClient.invalidateQueries({
        queryKey: timeslotKeys.byExam(variables.examId),
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create timeslots");
    },
  });
}

// Generate timeslots automatically
export function useGenerateTimeslots() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ examId, request }: { examId: string; request: GenerateTimeslotsRequest }) =>
      TimeslotsApiService.generateTimeslots(examId, request),
    onSuccess: (data, variables) => {
      toast.success(`${data.length} timeslots generated successfully`);
      queryClient.invalidateQueries({
        queryKey: timeslotKeys.byExam(variables.examId),
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to generate timeslots");
    },
  });
}

// Update timeslot
export function useUpdateTimeslot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ timeslotId, updates }: { timeslotId: string; updates: UpdateTimeslotRequest }) =>
      TimeslotsApiService.updateTimeslot(timeslotId, updates),
    onSuccess: (data) => {
      toast.success("Timeslot updated successfully");
      // Invalidate all timeslot queries since we don't know which exam this belongs to
      queryClient.invalidateQueries({
        queryKey: timeslotKeys.all,
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update timeslot");
    },
  });
}

// Delete timeslot
export function useDeleteTimeslot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (timeslotId: string) => TimeslotsApiService.deleteTimeslot(timeslotId),
    onSuccess: () => {
      toast.success("Timeslot deleted successfully");
      // Invalidate all timeslot queries
      queryClient.invalidateQueries({
        queryKey: timeslotKeys.all,
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete timeslot");
    },
  });
}



