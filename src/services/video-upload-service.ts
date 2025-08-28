import { uploadApi } from './upload-api';
import { httpClient } from '@/config/http-client'; // Fix import path

const CHUNK_SIZE = 10 * 1024 * 1024; // 10MB chunks

interface VideoUploadMetadata {
  title: string;
  path: string;
  fileType: string;
}

interface UploadProgress {
  overall: number;
  chunks: Array<{
    partNumber: number;
    progress: number;
    status: 'pending' | 'uploading' | 'completed' | 'error';
  }>;
}

interface UploadChunk {
  partNumber: number;
  data: Blob;
  url: string;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  progress: number;
}

export const videoUploadService = {
  uploadVideo: async (
    courseId: string, 
    file: File, 
    metadata: VideoUploadMetadata,
    bucketName: string, // Add this parameter
    onProgress?: (uploadProgress: UploadProgress) => void
  ): Promise<string> => {
    const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
    
    // Initialize upload with the actual bucket name
    const response = await uploadApi.initUpload({
      fileName: file.name,
      contentType: file.type,
      chunkCount: totalChunks,
      bucketName: bucketName
    });

    // Remove .data since uploadApi.initUpload now returns the correct structure
    const { uploadId, fileKey, chunkUrls = [] } = response || {};

    // Add validation
    if (!chunkUrls || !Array.isArray(chunkUrls) || chunkUrls.length === 0) {
      console.error('Response structure:', response);
      throw new Error(`Invalid response from server: chunkUrls is ${chunkUrls}. Expected array of ${totalChunks} URLs.`);
    }

    // Create chunks
    const chunks: UploadChunk[] = [];
    for (let i = 0; i < totalChunks; i++) {
      const start = i * CHUNK_SIZE;
      const end = Math.min(start + CHUNK_SIZE, file.size);
      const data = file.slice(start, end);
      
      if (!chunkUrls[i]) {
        throw new Error(`Missing chunk URL for index ${i}`);
      }
      
      chunks.push({
        partNumber: i + 1,
        data,
        url: chunkUrls[i],
        status: 'pending' as const,
        progress: 0
      });
    }

    // Upload chunks with progress tracking
    const parts: { PartNumber: number; ETag: string }[] = [];
    const concurrencyLimit = 3;

    for (let i = 0; i < chunks.length; i += concurrencyLimit) {
      const batch = chunks.slice(i, i + concurrencyLimit);
      
      // Replace the direct upload with backend proxy
      const uploadChunk = async (chunk: UploadChunk): Promise<string> => {
        const formData = new FormData();
        formData.append('chunk', chunk.data);
        formData.append('partNumber', chunk.partNumber.toString());
        formData.append('uploadId', uploadId);
        formData.append('fileKey', fileKey);
        formData.append('bucketName', bucketName);

        const response = await httpClient.post('/upload/chunk', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (progressEvent) => {
            const progress = progressEvent.total 
              ? Math.round((progressEvent.loaded * 100) / progressEvent.total)
              : 0;
            
            chunk.progress = progress;
            chunk.status = 'uploading';
            
            if (onProgress) {
              onProgress({
                overall: Math.round((chunks.reduce((sum, c) => sum + c.progress, 0) / chunks.length)),
                chunks: [...chunks]
              });
            }
          }
        });

        // Add debugging to see the response structure
        console.log('Chunk upload response:', response.data);
        
        // Extract ETag from the response
        const etag = response.data.ETag || response.data.etag || response.data.data?.ETag;
        
        if (!etag) {
          throw new Error(`No ETag received for chunk ${chunk.partNumber}`);
        }
        
        return etag;
      };

      // Replace the XMLHttpRequest upload logic with the backend proxy
      const batchPromises = batch.map(async (chunk) => {
        try {
          const etag = await uploadChunk(chunk);
          chunk.status = 'completed';
          return { PartNumber: chunk.partNumber, ETag: etag }; // Return with ETag
        } catch (error) {
          chunk.status = 'error';
          throw new Error(`Upload failed for chunk ${chunk.partNumber}`);
        }
      });

      const batchResults = await Promise.all(batchPromises);
      parts.push(...batchResults); // This now includes ETags
    }

    // Complete upload
    await uploadApi.completeUpload({
      uploadId,
      fileKey,
      parts,
      bucketName, // add
    });

    return fileKey;
  },

  // Abort upload if needed
  abortUpload: async (uploadId: string, fileKey: string): Promise<void> => {
    await uploadApi.abortUpload({ uploadId, fileKey });
  }
};