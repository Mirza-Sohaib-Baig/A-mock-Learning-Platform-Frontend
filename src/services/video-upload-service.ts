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
    
    console.log(`🎬 Starting video upload for: ${file.name}`);
    console.log(`📊 File size: ${file.size} bytes (${(file.size / (1024 * 1024)).toFixed(2)} MB)`);
    console.log(`📦 Total chunks: ${totalChunks}`);
    console.log(`🪣 Target bucket: ${bucketName}`);
    
    // Initialize upload with the actual bucket name
    const response = await uploadApi.initUpload({
      fileName: file.name,
      contentType: file.type,
      chunkCount: totalChunks,
      bucketName: bucketName
    });

    console.log(`🚀 Upload initialized:`, response);

    // Remove .data since uploadApi.initUpload now returns the correct structure
    const { uploadId, fileKey, chunkUrls = [] } = response || {};

    console.log(`🆔 Upload ID: ${uploadId}`);
    console.log(`🔑 File Key: ${fileKey}`);
    console.log(`🔗 Chunk URLs count: ${chunkUrls?.length}`);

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

    console.log(`📤 Starting chunk uploads with concurrency limit: ${concurrencyLimit}`);

    for (let i = 0; i < chunks.length; i += concurrencyLimit) {
      const batch = chunks.slice(i, i + concurrencyLimit);
      console.log(`📦 Processing batch ${Math.floor(i / concurrencyLimit) + 1}/${Math.ceil(chunks.length / concurrencyLimit)} - Chunks: ${batch.map(c => c.partNumber).join(', ')}`);
      
      // Enhanced chunk upload with comprehensive debugging
      const uploadChunk = async (chunk: UploadChunk): Promise<string> => {
        console.log(`🚀 Starting chunk ${chunk.partNumber} upload - Size: ${chunk.data.size} bytes`);
        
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
          console.log(`✅ Chunk ${chunk.partNumber} - Status: ${response.status} ${response.status === 201 ? '(Created)' : '(OK)'}`);
          console.log(`📦 Chunk ${chunk.partNumber} - Response:`, response.data);
          
          // Check if response indicates an error (accept both 200 OK and 201 Created)
          if (response.status !== 200 && response.status !== 201) {
            console.error(`❌ Chunk ${chunk.partNumber} - HTTP Error: ${response.status}`);
            throw new Error(`Chunk upload failed with status ${response.status}`);
          }
          
          // Extract ETag from the response with detailed debugging
          const etag = response.data.ETag || response.data.etag || response.data.data?.ETag;
          console.log(`🏷️ Chunk ${chunk.partNumber} - ETag: ${etag}`);
          
          if (!etag) {
            console.error(`❌ Chunk ${chunk.partNumber} - No ETag in response:`, response.data);
            throw new Error(`No ETag received for chunk ${chunk.partNumber}. Response: ${JSON.stringify(response.data)}`);
          }
          
          // Validate ETag format (should be quoted hex string)
          if (!etag.match(/^"[a-fA-F0-9]+"$/)) {
            console.warn(`⚠️ Chunk ${chunk.partNumber} - Unusual ETag format: ${etag}`);
          }
          
          console.log(`✅ Chunk ${chunk.partNumber} completed successfully with ETag: ${etag}`);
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
      console.log(`✅ Batch completed - Parts: ${batchResults.map(r => `${r.PartNumber}:${r.ETag}`).join(', ')}`);
      parts.push(...batchResults); // This now includes ETags
    }

    // Complete upload with debugging
    console.log(`🏁 Completing multipart upload with ${parts.length} parts`);
    console.log(`📋 Parts summary:`, parts.map(p => ({ part: p.PartNumber, etag: p.ETag })));
    
    // Validate all parts have ETags
    const invalidParts = parts.filter(p => !p.ETag);
    if (invalidParts.length > 0) {
      console.error(`❌ Invalid parts found (missing ETags):`, invalidParts);
      throw new Error(`${invalidParts.length} parts are missing ETags. Cannot complete upload.`);
    }
    
    // Ensure parts are sorted by part number
    const sortedParts = parts.sort((a, b) => a.PartNumber - b.PartNumber);
    console.log(`📊 Sorted parts:`, sortedParts.map(p => ({ part: p.PartNumber, etag: p.ETag })));
    
    try {
      await uploadApi.completeUpload({
        uploadId,
        fileKey,
        parts: sortedParts,
        bucketName,
      });
      
      console.log(`✅ Multipart upload completed successfully for fileKey: ${fileKey}`);
      console.log(`🎉 Video upload process completed successfully!`);
      console.log(`📊 Final stats - File: ${file.name}, Size: ${(file.size / (1024 * 1024)).toFixed(2)} MB, Chunks: ${parts.length}`);
      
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