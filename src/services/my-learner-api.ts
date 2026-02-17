import { httpClient } from "@/config/http-client";
import type {
  MyLearnerDashboardFilters,
  MyLearnerDashboardResponse,
} from "@/types/my-learner-dashboard";

/**
 * Instructor My Learner Dashboard API
 * GET /instructor/my-learner
 * @see INSTRUCTOR_MY_LEARNER_API_DOCUMENTATION.md
 */
/** API error body: { code, status, message, data } */
function getApiErrorMessage(err: unknown): string {
  const anyErr = err as { response?: { data?: { message?: string }; status?: number }; message?: string };
  const msg = anyErr?.response?.data?.message;
  if (typeof msg === "string" && msg.trim()) return msg.trim();
  return anyErr?.message ?? "Failed to load learner dashboard.";
}

export async function getMyLearnerDashboard(
  userId: string,
  filters: MyLearnerDashboardFilters
): Promise<MyLearnerDashboardResponse> {
  const params: Record<string, string> = {
    userId,
    dateRange: filters.dateRange ?? "currentMonth",
  };
  if (filters.courseId) {
    params.courseId = filters.courseId;
  }
  if (filters.dateRange === "custom") {
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
  }

  try {
    const response = await httpClient.get<MyLearnerDashboardResponse>(
      "/instructor/my-learner",
      { params }
    );

    const data = response.data;
    if (data && typeof data === "object" && "userId" in data) {
      return data;
    }
    const wrapped = response.data as { data?: MyLearnerDashboardResponse };
    if (wrapped?.data) {
      return wrapped.data;
    }
    throw new Error("Invalid my-learner API response");
  } catch (err) {
    throw new Error(getApiErrorMessage(err));
  }
}
