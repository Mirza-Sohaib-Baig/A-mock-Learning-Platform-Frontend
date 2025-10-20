import { httpClient } from "@/config/http-client";

export interface SCORMUploadRequest {
  file: File;
  courseType?: "self-paced" | "instructor-led";
  saveAsDraft?: boolean;
  publishImmediately?: boolean;
}

export interface SCORMValidationResult {
  isValid: boolean;
  scormVersion: string;
  errors: string[];
  preview: {
    title: string;
    totalModules: number;
    totalLessons: number;
    scormMetadata: {
      identifier: string;
      version: string;
      xmlns?: string;
      "xmlns:imsmd"?: string;
      "xmlns:adlcp"?: string;
      "xmlns:xsi"?: string;
      "xsi:schemaLocation"?: string;
      metadata?: any;
      organizations?: any;
      resources?: any;
    };
  };
}

export interface SCORMUploadResponse {
  importId: string;
  validationResult?: SCORMValidationResult;
}

export interface SCORMApiResponse<T> {
  code: number;
  status: string;
  message: string;
  data: T;
}

export interface SCORMImportStatus {
  importId: string;
  status: "pending" | "validating" | "extracting" | "processing" | "completed" | "failed" | "cancelled";
  progress: number;
  totalFiles?: number;
  currentFileNumber?: number;
  currentFileName?: string | null;
  errorMessage: string | null;
  courseId: string | null;
  bucketUrl?: string | null;
  logs: Array<{
    level: string;
    message: string;
    timestamp: string;
  }>;
}

export interface SCORMCompleteAcceptedResponse {
  importId: string;
  status: "processing" | "pending" | "validating" | "extracting" | "completed" | "failed" | "cancelled";
  message: string;
}

export interface SCORMImportDetails {
  importId: string;
  courseId: string | null;
  originalFilename: string;
  fileSize: number;
  scormVersion: string;
  importStatus: string;
  importSettings: {
    courseType: string;
    saveAsDraft: boolean;
    publishImmediately: boolean;
  };
  validationErrors: string[];
  importPreview: {
    title: string;
    description: string;
    totalModules: number;
    totalLessons: number;
    estimatedDuration: number;
  };
  importedBy: string;
  importedAt: string;
  completedAt: string | null;
  errorMessage: string | null;
  bucketUrl: string | null;
  attachmentId: string | null;
  updatedAt: string;
}

export interface SCORMRecentImport {
  importId: string;
  courseTitle: string;
  description: string;
  importedAt: string;
  importedBy: string;
  status: string;
  courseId: string | null;
  totalModules: number;
  totalLessons: number;
  scormVersion: string;
  moduleHighlights: string[];
}

class SCORMImportService {
  private baseUrl = "/scorm-import";

  async uploadSCORMPackage(request: SCORMUploadRequest): Promise<SCORMUploadResponse> {
    const formData = new FormData();
    formData.append("file", request.file);
    
    if (request.courseType) {
      formData.append("courseType", request.courseType);
    }
    
    if (request.saveAsDraft !== undefined) {
      formData.append("saveAsDraft", request.saveAsDraft.toString());
    }
    
    if (request.publishImmediately !== undefined) {
      formData.append("publishImmediately", request.publishImmediately.toString());
    }

    const response = await httpClient.post<SCORMApiResponse<SCORMUploadResponse>>(`${this.baseUrl}/upload`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data.data;
  }

  async completeImport(importId: string): Promise<SCORMCompleteResponse> {
    const response = await httpClient.post<SCORMApiResponse<SCORMCompleteAcceptedResponse> | SCORMCompleteAcceptedResponse>(`${this.baseUrl}/${importId}/complete`);
    // Support both wrapped and direct responses
    const data = (response as any).data?.data ?? (response as any).data;
    return data as SCORMCompleteAcceptedResponse;
  }

  async getImportStatus(importId: string): Promise<SCORMImportStatus> {
    const response = await httpClient.get<SCORMApiResponse<SCORMImportStatus> | SCORMImportStatus>(`${this.baseUrl}/${importId}/status`);
    const data = (response as any).data?.data ?? (response as any).data;
    return data as SCORMImportStatus;
  }

  async getRecentImports(limit: number = 10): Promise<SCORMRecentImport[]> {
    const response = await httpClient.get<SCORMApiResponse<SCORMRecentImport[]>>(`${this.baseUrl}/recent`, {
      params: { limit },
    });
    return response.data.data;
  }

  async getImportDetails(importId: string): Promise<SCORMImportDetails> {
    const response = await httpClient.get<SCORMApiResponse<SCORMImportDetails>>(`${this.baseUrl}/${importId}`);
    return response.data.data;
  }

  async cancelImport(importId: string): Promise<void> {
    await httpClient.delete(`${this.baseUrl}/${importId}`);
  }

  async getAllImports(limit: number = 50, offset: number = 0): Promise<{
    imports: SCORMImportDetails[];
    total: number;
  }> {
    const response = await httpClient.get<SCORMApiResponse<{
      imports: SCORMImportDetails[];
      total: number;
    }>>(`${this.baseUrl}/admin/all`, {
      params: { limit, offset },
    });
    return response.data.data;
  }
}

export const scormImportService = new SCORMImportService();
