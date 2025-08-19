import { httpClient } from "@/config/http-client";

export interface InitUploadRequest {
  fileName: string;
  contentType: string;
  chunkCount: number;
  bucketName?: string;
}

export interface InitUploadResponse {
  uploadId: string;
  fileKey: string;
  chunkUrls: string[];
}

export interface CompleteUploadRequest {
  uploadId: string;
  fileKey: string;
  parts: { PartNumber: number; ETag: string }[];
  bucketName: string;
}

export interface AbortUploadRequest {
  uploadId: string;
  fileKey: string;
}

export const uploadApi = {
  // Initialize multipart upload
  initUpload: async (data: InitUploadRequest): Promise<InitUploadResponse> => {
    const response = await httpClient.post('/upload/init', data, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
      },
    });
    // Handle the wrapped response structure
    return response.data.data || response.data;
  },

  // Complete multipart upload
  completeUpload: async (data: CompleteUploadRequest): Promise<void> => {
    await httpClient.post('/upload/complete', data, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
      },
    });
  },

  // Abort multipart upload
  abortUpload: async (data: AbortUploadRequest): Promise<void> => {
    await httpClient.post('/upload/abort', data, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
      },
    });
  },
}; 