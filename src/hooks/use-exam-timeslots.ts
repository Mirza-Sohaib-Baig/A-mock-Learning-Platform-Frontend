import {
    BulkCreateTimeslotsRequest,
    CreateTimeslotRequest,
    ExamTimeslot,
    ExamTimeslotsApiService,
    GenerateTimeslotsRequest,
    PaginatedTimeslotsResponse,
    TimeslotQueryParams,
    UpdateTimeslotRequest,
} from "@/services/exam-timeslots-api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// Hook for fetching exam timeslots with pagination
export const useExamTimeslots = (
  examId?: string,
  params?: TimeslotQueryParams
) => {
  console.log("useExamTimeslots called with:", { examId, params, enabled: !!examId });
  
  const queryKey = ["exam-timeslots", examId, params];
  console.log("Query key:", queryKey);
  
  return useQuery<PaginatedTimeslotsResponse, Error>({
    queryKey,
    queryFn: () => {
      console.log("useExamTimeslots queryFn executing with examId:", examId);
      const result = ExamTimeslotsApiService.getExamTimeslots(examId!, params);
      console.log("Query function result:", result);
      return result;
    },
    enabled: !!examId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error: any) => {
      if (error?.response?.status >= 400 && error?.response?.status < 500) {
        return false;
      }
      return failureCount < 3;
    },
  });
};

// Hook for creating a single timeslot
export const useCreateTimeslot = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ExamTimeslot,
    Error,
    { examId: string; timeslot: CreateTimeslotRequest }
  >({
    mutationFn: ({ examId, timeslot }) =>
      ExamTimeslotsApiService.createTimeslot(examId, timeslot),
    onSuccess: (data, variables) => {
      toast.success("Timeslot created successfully");

      // Invalidate and refetch timeslots
      queryClient.invalidateQueries({
        queryKey: ["exam-timeslots", variables.examId],
      });
      // Also invalidate proctored exam timeslots query
      queryClient.invalidateQueries({
        queryKey: ["proctored-exam-timeslots", variables.examId],
      });
    },
    onError: (error: any) => {
      console.error("Failed to create timeslot:", error);
      const message =
        error?.response?.data?.message || "Failed to create timeslot";
      toast.error("Creation failed", {
        description: message,
      });
    },
  });
};

// Hook for bulk creating timeslots
export const useCreateBulkTimeslots = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ExamTimeslot[],
    Error,
    { examId: string; request: BulkCreateTimeslotsRequest }
  >({
    mutationFn: ({ examId, request }) =>
      ExamTimeslotsApiService.createBulkTimeslots(examId, request),
    onSuccess: (data, variables) => {
      toast.success(`Successfully created ${data.length} timeslots`);

      // Invalidate and refetch timeslots
      queryClient.invalidateQueries({
        queryKey: ["exam-timeslots", variables.examId],
      });
      // Also invalidate proctored exam timeslots query
      queryClient.invalidateQueries({
        queryKey: ["proctored-exam-timeslots", variables.examId],
      });
    },
    onError: (error: any) => {
      console.error("Failed to create bulk timeslots:", error);
      const message =
        error?.response?.data?.message || "Failed to create timeslots";
      toast.error("Bulk creation failed", {
        description: message,
      });
    },
  });
};

// Hook for auto-generating timeslots
export const useGenerateTimeslots = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ExamTimeslot[],
    Error,
    { examId: string; request: GenerateTimeslotsRequest }
  >({
    mutationFn: ({ examId, request }) =>
      ExamTimeslotsApiService.generateTimeslots(examId, request),
    onSuccess: (data, variables) => {
      toast.success(`Successfully generated ${data.length} timeslots`);

      // Invalidate and refetch timeslots
      queryClient.invalidateQueries({
        queryKey: ["exam-timeslots", variables.examId],
      });
      // Also invalidate proctored exam timeslots query
      queryClient.invalidateQueries({
        queryKey: ["proctored-exam-timeslots", variables.examId],
      });
    },
    onError: (error: any) => {
      console.error("Failed to generate timeslots:", error);
      const message =
        error?.response?.data?.message || "Failed to generate timeslots";
      toast.error("Generation failed", {
        description: message,
      });
    },
  });
};

// Hook for updating timeslots
export const useUpdateTimeslot = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ExamTimeslot,
    Error,
    { timeslotId: string; updates: UpdateTimeslotRequest; examId: string }
  >({
    mutationFn: ({ timeslotId, updates }) =>
      ExamTimeslotsApiService.updateTimeslot(timeslotId, updates),
    onSuccess: (data, variables) => {
      toast.success("Timeslot updated successfully");

      // Invalidate and refetch timeslots
      queryClient.invalidateQueries({
        queryKey: ["exam-timeslots", variables.examId],
      });
      // Also invalidate proctored exam timeslots query
      queryClient.invalidateQueries({
        queryKey: ["proctored-exam-timeslots", variables.examId],
      });
    },
    onError: (error: any) => {
      console.error("Failed to update timeslot:", error);
      const message =
        error?.response?.data?.message || "Failed to update timeslot";
      toast.error("Update failed", {
        description: message,
      });
    },
  });
};

// Hook for deleting timeslots
export const useDeleteTimeslot = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, { timeslotId: string; examId: string }>({
    mutationFn: ({ timeslotId }) =>
      ExamTimeslotsApiService.deleteTimeslot(timeslotId),
    onSuccess: (data, variables) => {
      toast.success("Timeslot deleted successfully");

      // Invalidate and refetch timeslots
      queryClient.invalidateQueries({
        queryKey: ["exam-timeslots", variables.examId],
      });
      // Also invalidate proctored exam timeslots query
      queryClient.invalidateQueries({
        queryKey: ["proctored-exam-timeslots", variables.examId],
      });
    },
    onError: (error: any) => {
      console.error("Failed to delete timeslot:", error);
      const message =
        error?.response?.data?.message || "Failed to delete timeslot";

      if (error?.response?.status === 409) {
        toast.error("Cannot delete timeslot", {
          description:
            "This timeslot has existing bookings and cannot be deleted.",
        });
      } else {
        toast.error("Deletion failed", {
          description: message,
        });
      }
    },
  });
};
