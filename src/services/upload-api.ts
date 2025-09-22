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
    try {
      const response = await httpClient.post('/upload/init', data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
      });
      // Handle the wrapped response structure
      return response.data.data || response.data;
    } catch (error: any) {
      // Extract error message from the API response
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error?.message || 
                          error.message || 
                          'Failed to initialize upload';
      
      // Re-throw with the proper error message
      throw new Error(errorMessage);
    }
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