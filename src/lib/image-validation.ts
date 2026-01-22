/**
 * Image validation utilities for file uploads
 */

export interface ImageValidationResult {
  isValid: boolean;
  error?: string;
}

export interface ImageDimensions {
  width: number;
  height: number;
}

/**
 * Validates image file type
 */
export function validateImageType(file: File): ImageValidationResult {
  const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];
  const allowedExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.webp'];
  
  const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
  const isValidType = allowedTypes.includes(file.type) || allowedExtensions.includes(fileExtension);
  
  if (!isValidType) {
    return {
      isValid: false,
      error: 'Invalid file type. Allowed types: PNG, JPG, JPEG, GIF, WebP'
    };
  }
  
  return { isValid: true };
}

/**
 * Validates image file size (max 5MB)
 */
export function validateImageSize(file: File, maxSizeMB: number = 5): ImageValidationResult {
  const maxSizeBytes = maxSizeMB * 1024 * 1024; // Convert MB to bytes
  
  if (file.size > maxSizeBytes) {
    return {
      isValid: false,
      error: `File size exceeds maximum allowed size of ${maxSizeMB}MB`
    };
  }
  
  return { isValid: true };
}

/**
 * Validates image dimensions
 * @param file - The image file to validate
 * @param expectedWidth - Expected width in pixels
 * @param expectedHeight - Expected height in pixels
 * @returns Promise with validation result
 */
export function validateImageDimensions(
  file: File,
  expectedWidth: number,
  expectedHeight: number
): Promise<ImageValidationResult> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      
      if (img.width !== expectedWidth || img.height !== expectedHeight) {
        resolve({
          isValid: false,
          error: `Image dimensions must be exactly ${expectedWidth}x${expectedHeight} pixels. Current dimensions: ${img.width}x${img.height}`
        });
      } else {
        resolve({ isValid: true });
      }
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({
        isValid: false,
        error: 'Failed to load image for validation'
      });
    };
    
    img.src = url;
  });
}

/**
 * Gets image dimensions without validation
 */
export function getImageDimensions(file: File): Promise<ImageDimensions> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({
        width: img.width,
        height: img.height
      });
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };
    
    img.src = url;
  });
}

/**
 * Comprehensive image validation
 * Validates type, size, and dimensions
 */
export async function validateImage(
  file: File,
  expectedWidth: number,
  expectedHeight: number,
  maxSizeMB: number = 5
): Promise<ImageValidationResult> {
  // Validate file type
  const typeValidation = validateImageType(file);
  if (!typeValidation.isValid) {
    return typeValidation;
  }
  
  // Validate file size
  const sizeValidation = validateImageSize(file, maxSizeMB);
  if (!sizeValidation.isValid) {
    return sizeValidation;
  }
  
  // Validate dimensions
  const dimensionValidation = await validateImageDimensions(file, expectedWidth, expectedHeight);
  if (!dimensionValidation.isValid) {
    return dimensionValidation;
  }
  
  return { isValid: true };
}
