import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  InstructorLearnersApiService,
} from "@/services/instructor-learners-api";

interface UseInstructorLearnersOptions {
  page?: number;
  limit?: number;
}

export function useInstructorLearners(options: UseInstructorLearnersOptions = {}) {
  const queryClient = useQueryClient();
  const page = options.page ?? 1;
  const limit = options.limit ?? 10;

  const query = useQuery({
    queryKey: ["instructor-learners", page, limit],
    queryFn: () => InstructorLearnersApiService.getLearners({ page, limit }),
  });

  const deleteMutation = useMutation({
    mutationFn: (userId: string) => InstructorLearnersApiService.deleteLearner(userId),
    onSuccess: () => {
      toast.success("Learner removed successfully");
      queryClient.invalidateQueries({ queryKey: ["instructor-learners"] });
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message ?? error?.message ?? "Failed to delete learner";
      toast.error(message);
    },
  });

  return {
    data: query.data,
    items: query.data?.items ?? [],
    total: query.data?.total ?? 0,
    totalPages: query.data?.totalPages ?? 1,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
    deleteLearner: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
