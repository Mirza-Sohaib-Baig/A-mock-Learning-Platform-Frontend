// Resource format utilities for Digital Ocean integration

export const FILE_SIZE_LIMITS = {
  image: 5 * 1024 * 1024,      // 5MB
  pdf: 50 * 1024 * 1024,       // 50MB  
  audio: 100 * 1024 * 1024,    // 100MB
  document: 20 * 1024 * 1024,  // 20MB
  video: 500 * 1024 * 1024,    // 500MB
};

export const ALLOWED_MIME_TYPES = {
  pdf: ['application/pdf'],
  video: ['video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/webm'],
  audio: ['audio/mp3', 'audio/wav', 'audio/ogg', 'audio/mpeg', 'audio/x-wav'],
  document: [
    'application/msword', 
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    'application/rtf'
  ],
  image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
};

/**
 * Determines if a resource format should use Digital Ocean single-file storage
 * vs the traditional attachments system
 */
export const isSingleFileFormat = (format: string): boolean => {
  return ['pdf', 'video', 'audio', 'document'].includes(format.toLowerCase());
};

/**
 * Determines if a resource format uses multiple files (attachments system)
 */
export const isMultiFileFormat = (format: string): boolean => {
  return ['image'].includes(format.toLowerCase());
};

/**
 * Determines if a resource format is text-based (no files)
 */
export const isTextFormat = (format: string): boolean => {
  return ['article', 'link', 'other'].includes(format.toLowerCase());
};

/**
 * Gets the appropriate file size limit for a format
 */
export const getFileSizeLimit = (format: string): number => {
  const formatLower = format.toLowerCase();
  return FILE_SIZE_LIMITS[formatLower as keyof typeof FILE_SIZE_LIMITS] || 10 * 1024 * 1024; // 10MB default
};

/**
 * Gets allowed MIME types for a format
 */
export const getAllowedMimeTypes = (format: string): string[] => {
  const formatLower = format.toLowerCase();
  return ALLOWED_MIME_TYPES[formatLower as keyof typeof ALLOWED_MIME_TYPES] || [];
};

/**
 * Validates if a file is allowed for a specific format
 */
export const validateFileForFormat = (file: File, format: string): { valid: boolean; error?: string } => {
  const allowedTypes = getAllowedMimeTypes(format);
  const sizeLimit = getFileSizeLimit(format);
  
  // Check MIME type
  if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `File type ${file.type} is not allowed for ${format} format. Allowed types: ${allowedTypes.join(', ')}`
    };
  }
  
  // Check file size
  if (file.size > sizeLimit) {
    const limitMB = Math.round(sizeLimit / (1024 * 1024));
    const fileSizeMB = Math.round(file.size / (1024 * 1024));
    return {
      valid: false,
      error: `File size ${fileSizeMB}MB exceeds the limit of ${limitMB}MB for ${format} format`
    };
  }
  
  return { valid: true };
};

/**
 * Gets the Digital Ocean bucket name for resources
 */
export const getResourcesBucketName = (): string => {
  return 'stellar-resources'; // This should match the backend bucket name
};
