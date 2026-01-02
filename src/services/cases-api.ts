import { httpClient } from "@/config/http-client";

export interface CreateCaseRequest {
  learnerId: string;
  courseId: string;
  flagTypeId: string;
  assignedTo: string;
  description: string;
  organizationId?: string;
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
  flagType: string | {
    flagTypeId?: string;
    id?: string;
    name?: string;
    label?: string;
  };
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

export interface UpdateCaseRequest {
  learnerId?: string;
  courseId?: string;
  flagTypeId?: string;
  assignedTo?: string;
  description?: string;
  status?: "open" | "in_progress" | "resolved" | "closed";
  note?: string;
  organizationId?: string;
}

export interface AddNoteRequest {
  content: string;
}

export interface CaseHistoryNote {
  noteId: string;
  caseId: string;
  userId: string;
  user: {
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  noteType: "flag_raised" | "status_change" | "note" | "note_added" | "reviewed";
  content: string;
  previousStatus: string | null;
  newStatus: string | null;
  createdAt: string;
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
  static async updateCase(caseId: string, data: UpdateCaseRequest): Promise<Case> {
    const response = await httpClient.put<{ data: Case }>(`/cases/${caseId}`, data);
    return response.data.data;
  }

  // Add a note to a case
  static async addNoteToCase(caseId: string, data: AddNoteRequest): Promise<void> {
    await httpClient.post(`/cases/${caseId}/notes`, data);
  }

  // Get case history/notes timeline
  static async getCaseHistory(caseId: string): Promise<CaseHistoryNote[]> {
    const response = await httpClient.get<{ data: CaseHistoryNote[] }>(`/cases/${caseId}/history`);
    return response.data.data || [];
  }

  // Delete a case
  static async deleteCase(caseId: string): Promise<void> {
    await httpClient.delete(`/cases/${caseId}`);
  }
}

