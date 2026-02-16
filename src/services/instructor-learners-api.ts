import { httpClient } from "@/config/http-client";
import {
  InstructorLearner,
  InstructorLearnersResponse,
} from "@/types/instructor-learners";

/**
 * API response shape from backend (see Mylearner-instructor.md)
 */
interface InstructorLearnersApiPayload {
  code?: number;
  status?: string;
  message?: string;
  data?: {
    learners?: InstructorLearner[];
    total?: number;
    totalPages?: number;
    _timezone?: string;
  };
}

/**
 * Instructor Learners API Service
 * GET /instructor/learners?page=1&limit=10
 * Response: { code, status, message, data: { learners: [...], _timezone?, total?, totalPages? } }
 */
export class InstructorLearnersApiService {
  static async getLearners(params: {
    page?: number;
    limit?: number;
  } = {}): Promise<InstructorLearnersResponse> {
    const page = params.page ?? 1;
    const limit = params.limit ?? 10;

    const response = await httpClient.get<InstructorLearnersApiPayload>(
      "/instructor/learners",
      { params: { page, limit } }
    );

    const raw = response.data;
    const data = raw?.data;
    const learners: InstructorLearner[] = Array.isArray(data?.learners)
      ? data.learners
      : [];
    const total = data?.total ?? learners.length;
    const totalPages =
      data?.totalPages ?? (limit > 0 ? Math.ceil(total / limit) : 1);

    return {
      items: learners,
      total,
      page,
      limit,
      totalPages,
    };
  }

  static async deleteLearner(userId: string): Promise<void> {
    await httpClient.delete(`/instructor/learners/${userId}`);
  }
}

export const instructorLearnersApi = InstructorLearnersApiService;
