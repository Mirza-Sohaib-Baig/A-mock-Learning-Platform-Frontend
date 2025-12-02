import { useStartExam } from "./use-exam-attempt";
import type { StartExamRequest } from "@/services/exam-attempt-api";

// Wrapper hook for clarity where components expect a "start attempt" API
export const useStartExamAttempt = () => {
  // useStartExam returns a react-query mutation that navigates to the exam session on success
  const mutation = useStartExam();

  // Expose a friendly API: start({ examId, bookingId })
  const start = (payload: Partial<StartExamRequest>) => {
    // ensure examId or bookingId present
    return mutation.mutate(payload as StartExamRequest);
  };

  return {
    start,
    ...mutation,
  };
};
