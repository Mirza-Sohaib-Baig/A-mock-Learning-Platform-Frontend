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
  // Generic video upload service used for both course content and resource videos
  uploadVideo: async (
    courseId: string, // Can be actual courseId or identifier like 'resources'
    file: File, 
    metadata: VideoUploadMetadata,
    bucketName: string, // Target bucket (e.g., course bucket or stellar-resources)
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
    if (!uploadId) {
      console.error('❌ No uploadId in response:', response);
      throw new Error('No uploadId received from server');
    }
    
    if (!fileKey) {
      console.error('❌ No fileKey in response:', response);
      throw new Error('No fileKey received from server');
    }
    
    if (!chunkUrls || !Array.isArray(chunkUrls) || chunkUrls.length === 0) {
      console.error('❌ Invalid chunkUrls in response:', response);
      throw new Error(`Invalid response from server: chunkUrls is ${chunkUrls}. Expected array of ${totalChunks} URLs.`);
    }
    
    if (chunkUrls.length !== totalChunks) {
      console.error(`❌ Chunk URL count mismatch. Expected: ${totalChunks}, Got: ${chunkUrls.length}`);
      throw new Error(`Chunk URL count mismatch. Expected ${totalChunks} URLs, got ${chunkUrls.length}`);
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
      
      // Enhanced chunk upload with comprehensive debugging
      const uploadChunk = async (chunk: UploadChunk): Promise<string> => {
        
        const formData = new FormData();
        formData.append('chunk', chunk.data);
        formData.append('partNumber', chunk.partNumber.toString());
        formData.append('uploadId', uploadId);
        formData.append('fileKey', fileKey);
        formData.append('bucketName', bucketName);

        try {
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

          // Comprehensive response debugging
          
          // Check if response indicates an error (accept both 200 OK and 201 Created)
          if (response.status !== 200 && response.status !== 201) {
            console.error(`❌ Chunk ${chunk.partNumber} - HTTP Error: ${response.status}`);
            throw new Error(`Chunk upload failed with status ${response.status}`);
          }
          
          // Extract ETag from the response with detailed debugging
          const etag = response.data.ETag || response.data.etag || response.data.data?.ETag;
          
          if (!etag) {
            console.error(`❌ Chunk ${chunk.partNumber} - No ETag in response:`, response.data);
            throw new Error(`No ETag received for chunk ${chunk.partNumber}. Response: ${JSON.stringify(response.data)}`);
          }
          
          // Validate ETag format (should be quoted hex string)
          if (!etag.match(/^"[a-fA-F0-9]+"$/)) {
            console.warn(`⚠️ Chunk ${chunk.partNumber} - Unusual ETag format: ${etag}`);
          }
          
          return etag;
          
        } catch (error: any) {
          console.error(`❌ Chunk ${chunk.partNumber} upload failed:`, error);
          
          // Log additional error details
          if (error.response) {
            console.error(`❌ Chunk ${chunk.partNumber} - Response Status: ${error.response.status}`);
            console.error(`❌ Chunk ${chunk.partNumber} - Response Data:`, error.response.data);
            console.error(`❌ Chunk ${chunk.partNumber} - Response Headers:`, error.response.headers);
          }
          
          throw new Error(`Chunk ${chunk.partNumber} upload failed: ${error.message}`);
        }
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

    // Complete upload with debugging
    
    // Validate all parts have ETags
    const invalidParts = parts.filter(p => !p.ETag);
    if (invalidParts.length > 0) {
      console.error(`❌ Invalid parts found (missing ETags):`, invalidParts);
      throw new Error(`${invalidParts.length} parts are missing ETags. Cannot complete upload.`);
    }
    
    // Ensure parts are sorted by part number
    const sortedParts = parts.sort((a, b) => a.PartNumber - b.PartNumber);
    
    try {
      await uploadApi.completeUpload({
        uploadId,
        fileKey,
        parts: sortedParts,
        bucketName,
      });
      
      
    } catch (error: any) {
      console.error(`❌ Complete upload failed:`, error);
      if (error.response) {
        console.error(`❌ Complete upload - Response Status: ${error.response.status}`);
        console.error(`❌ Complete upload - Response Data:`, error.response.data);
      }
      throw new Error(`Failed to complete multipart upload: ${error.message}`);
    }

    return fileKey;
  },

  // Abort upload if needed
  abortUpload: async (uploadId: string, fileKey: string): Promise<void> => {
    await uploadApi.abortUpload({ uploadId, fileKey });
  }
};