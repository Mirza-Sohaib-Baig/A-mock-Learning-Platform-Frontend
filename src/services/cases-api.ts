import { httpClient } from "@/config/http-client";

export interface CreateCaseRequest {
  learnerId: string;
  courseId: string;
  flagType: string;
  assignedTo: string;
  description: string;
}

export interface Case {
  caseId: string;
  learnerId: string;
  learner: {
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  courseId: string;
  course: {
    courseId: string;
    title: string;
  };
  flagType: string;
  assignedTo: string;
  assignedCoach: {
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  description: string;
  status: string;
  organizationId: string;
  createdBy: string;
  creator: {
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface GetCasesResponse {
  code: number;
  status: string;
  message: string;
  data: {
    items: Case[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface GetCasesParams {
  page?: number;
  limit?: number;
  status?: string;
  flagType?: string;
  search?: string;
}

export class CasesApiService {
  // Create a new case
  static async createCase(data: CreateCaseRequest): Promise<Case> {
    const response = await httpClient.post<{ data: Case }>("/cases", data);
    return response.data.data;
  }

  // Get cases with pagination and filters
  static async getCases(params: GetCasesParams = {}): Promise<GetCasesResponse["data"]> {
    const response = await httpClient.get<GetCasesResponse>("/cases", {
      params,
    });
    return response.data.data;
  }

  // Get a single case by ID
  static async getCaseById(caseId: string): Promise<Case> {
    const response = await httpClient.get<{ data: Case }>(`/cases/${caseId}`);
    return response.data.data;
  }

  // Update a case
  static async updateCase(caseId: string, data: Partial<CreateCaseRequest>): Promise<Case> {
    const response = await httpClient.put<{ data: Case }>(`/cases/${caseId}`, data);
    return response.data.data;
  }

  // Delete a case
  static async deleteCase(caseId: string): Promise<void> {
    await httpClient.delete(`/cases/${caseId}`);
  }
}

