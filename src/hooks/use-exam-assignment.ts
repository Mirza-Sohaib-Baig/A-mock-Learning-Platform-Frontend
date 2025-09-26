import { BulkAssignRequest, ExamAssignmentApiService } from "@/services/exam-assignment-api";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

export function useBulkAssignExams() {
  return useMutation({
    mutationFn: (request: BulkAssignRequest) => 
      ExamAssignmentApiService.bulkAssignExams(request),
    onSuccess: (data) => {
      const { successfulAssignments, failedAssignments, totalAssignments } = data;
      
      if (failedAssignments === 0) {
        toast.success(`Successfully assigned ${successfulAssignments} exam(s) to ${successfulAssignments} student(s)`);
      } else if (successfulAssignments > 0) {
        toast.warning(
          `Assigned ${successfulAssignments} exam(s) successfully. ${failedAssignments} assignment(s) failed.`
        );
      } else {
        toast.error("All assignments failed. Please check the errors and try again.");
      }
    },
    onError: (error: any) => {
      console.error("Bulk assign exams error:", error);
      toast.error(error.message || "Failed to assign exams. Please try again.");
    },
  });
}
