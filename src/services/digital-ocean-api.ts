import { httpClient } from "@/config/http-client";

export interface ApiResponse<T> {
  code: number;
  status: string;
  message: string;
  data: T;
}

export interface FileUploadResponse {
  url: string;
  path: string;
  size: number;
}

export interface FileContent {
  content: string;
  contentType: string;
  lastModified: string;
}

// Upload file content to Digital Ocean
export async function uploadFile(
    courseId: string, 
    path: string, 
    content: string,
    fileTitle: string,
    contentType: string = 'text/html',
    fileType?: string,
    makePublic: boolean = false // Add this parameter
  ): Promise<ApiResponse<FileUploadResponse>> {
    const response = await httpClient.post(`/learner/courses/${courseId}/files`, {
      path,
      content,
      contentType,
      fileTitle,
      fileType,
      makePublic // Add this to the request body
    }, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  }

// Get file content from Digital Ocean
export async function getFile(
  courseId: string, 
  path: string
): Promise<ApiResponse<FileContent>> {
  const response = await httpClient.get(`/learner/courses/${courseId}/files/${encodeURIComponent(path)}`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
  return response.data;
}

// Add delete function to your frontend service
export async function deleteFile(courseId: string, filePath: string): Promise<ApiResponse<void>> {
  const response = await httpClient.delete(`/learner/courses/${courseId}/files/${encodeURIComponent(filePath)}`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
  return response.data;
}

// Add this new function to your digital-ocean-api.ts
export async function renameFile(
  courseId: string, 
  oldPath: string, 
  newPath: string, 
  content: string, 
  title: string
): Promise<ApiResponse<FileUploadResponse>> {
  try {
    // 1. Upload the new file with new path
    await uploadFile(courseId, newPath, content, title);
    
    // 2. Delete the old file
    await deleteFile(courseId, oldPath);
    
    return { code: 200, status: 'success', message: 'File renamed successfully', data: { url: '', path: newPath, size: 0 } };
  } catch (error) {
    // If upload fails, don't delete the old file
    console.error('Failed to rename file:', error);
    throw error;
  }
}

// List files in a course bucket
export async function listFiles(
  courseId: string, 
  prefix?: string
): Promise<ApiResponse<string[]>> {
  const params = prefix ? { prefix } : {};
  const response = await httpClient.get(`/learner/courses/${courseId}/files`, {
    params,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
  return response.data;
} 