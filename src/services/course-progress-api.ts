import { httpClient } from "@/config/http-client";

// Types based on the user's API response examples
export interface LessonProgressSummary {
  timeSpent: number;
  lastAccessed: string;
  completionStatus: 'not_started' | 'in_progress' | 'completed';
  progressPercentage: number;
}

export interface CourseProgressSummary {
  courseId: string;
  overallProgress: string;
  overallCompletionStatus: 'not_started' | 'in_progress' | 'completed';
  overallSuccessStatus: 'unknown' | 'passed' | 'failed';
  totalLessons: number;
  completedLessons: number;
  inProgressLessons: number;
  notStartedLessons: number;
  totalTimeSpent: number;
  currentLesson: string;
  currentModule: string;
  contentProgress: Record<string, any>;
  lessonProgress: Record<string, LessonProgressSummary>;
  activeSessions: number;
  firstAccessed: string;
  lastAccessed: string;
  completedAt?: string;
  // Pre-assessment fields
  preAssessmentRequired?: boolean;
  preAssessmentCompleted?: boolean;
  preAssessmentExamId?: string;
  // Post-assessment fields
  postAssessmentRequired?: boolean;
  postAssessmentCompleted?: boolean;
  postAssessmentExamId?: string;
}

export interface LessonDetail {
  lessonSlug: string;
  lessonTitle: string;
  moduleSlug: string;
  completionStatus: 'not_started' | 'in_progress' | 'completed';
  progressPercentage: number;
  timeSpent: number;
  lastAccessed?: string;
}

export interface ModuleDetail {
  moduleSlug: string;
  moduleTitle: string;
  completionStatus: 'not_started' | 'in_progress' | 'completed';
  progressPercentage: number;
  totalLessons: number;
  completedLessons: number;
  inProgressLessons: number;
  notStartedLessons: number;
  timeSpent: number;
  lessons: LessonDetail[];
}

// Unified Progress API Response Structure
// This matches the actual API response from /unified-progress/courses/${courseId}/lessons
export interface UnifiedProgressLessonDetail {
  lessonSlug: string;
  timeSpent: number;
  lastAccessed: string;
  completionStatus: 'not_started' | 'in_progress' | 'completed';
  progressPercentage: number;
}

export interface UnifiedProgressResponse {
  courseId: string;
  lessons: UnifiedProgressLessonDetail[]; // API returns lessons as array
}

// Legacy interface for backward compatibility
export interface CourseProgressDetail {
  courseId: string;
  userId: string;
  courseTitle: string;
  overallCompletionStatus: 'not_started' | 'in_progress' | 'completed';
  overallProgressPercentage: number;
  totalModules: number;
  totalLessons: number;
  completedModules: number;
  completedLessons: number;
  inProgressLessons: number;
  notStartedLessons: number;
  totalTimeSpent: number;
  estimatedTotalTime?: number;
  firstAccessed: string;
  lastAccessed: string;
  completedAt?: string;
  modules: ModuleDetail[];
  // Add the unified progress data
  unifiedLessons?: UnifiedProgressLessonDetail[];
  // Pre-assessment fields
  preAssessmentRequired?: boolean;
  preAssessmentCompleted?: boolean;
  preAssessmentExamId?: string;
  // Post-assessment fields
  postAssessmentRequired?: boolean;
  postAssessmentCompleted?: boolean;
  postAssessmentExamId?: string;
}

// NEW: Comprehensive Hierarchical Progress API Types
// GET /courses/{courseId}/progress
export interface HierarchicalFileProgress {
  filePath: string;
  fileTitle: string;
  fileType: 'lecture' | 'video' | 'quiz' | 'assignment' | 'reading';
  completionStatus: 'not_started' | 'in_progress' | 'completed' | 'failed';
  progressPercentage: number;
  timeSpent: number;
  lastAccessed?: string;
  completed?: boolean;
}

export interface HierarchicalLessonProgress {
  lessonSlug: string;
  lessonTitle: string;
  moduleSlug: string;
  completionStatus: 'not_started' | 'in_progress' | 'completed' | 'failed';
  progressPercentage: number;
  timeSpent: number;
  firstAccessed?: string;
  lastAccessed?: string;
  completedAt?: string;
  score?: number;
  passed?: boolean;
  files?: HierarchicalFileProgress[];
}

export interface HierarchicalModuleProgress {
  moduleSlug: string;
  moduleTitle: string;
  completionStatus: 'not_started' | 'in_progress' | 'completed' | 'failed';
  progressPercentage: number;
  totalLessons: number;
  completedLessons: number;
  inProgressLessons: number;
  notStartedLessons: number;
  timeSpent: number;
  lessons: HierarchicalLessonProgress[];
}

export interface HierarchicalCourseProgress {
  courseId: string;
  userId: string;
  courseTitle: string;
  overallCompletionStatus: 'not_started' | 'in_progress' | 'completed' | 'failed';
  overallProgressPercentage: number;
  totalModules: number;
  totalLessons: number;
  completedModules: number;
  completedLessons: number;
  inProgressLessons: number;
  notStartedLessons: number;
  totalTimeSpent: number;
  estimatedTotalTime?: number;
  firstAccessed?: string;
  lastAccessed?: string;
  completedAt?: string;
  modules: HierarchicalModuleProgress[];
  // Position restoration fields (NEW)
  currentLessonSlug?: string;
  currentModuleSlug?: string;
  currentFilePath?: string | null;
  // Pre-assessment fields
  preAssessmentRequired?: boolean;
  preAssessmentCompleted?: boolean;
  preAssessmentExamId?: string;
  // Post-assessment fields
  postAssessmentRequired?: boolean;
  postAssessmentCompleted?: boolean;
  postAssessmentExamId?: string;
}

export interface ProgressUpdateRequest {
  courseId: string;
  lessonSlug: string;
  moduleSlug: string;
  completionStatus?: 'not_started' | 'in_progress' | 'completed';
  progressPercentage?: number;
  timeSpent?: number;
  score?: number;
  passed?: boolean;
  completedAt?: string; // ISO 8601 timestamp when lesson is completed
}

export interface ApiResponse<T> {
  code: number;
  status: string;
  message: string;
  data: {
    success: boolean;
    message?: string;
    data: T;
  };
}

// Course Progress API Service
export class CourseProgressAPI {
  private baseUrl = '/unified-progress';

  // Summary API - tells the progress of the learner in the particular course lesson wise
  // Only shows lessons that have been started by the user
  async getCourseSummary(courseId: string): Promise<CourseProgressSummary> {
    const response = await httpClient.get<ApiResponse<CourseProgressSummary>>(
      `${this.baseUrl}/courses/${courseId}/summary`
    );
    return response.data.data.data;
  }

  // Progress API - tells about all the lessons in the system and their progress
  // Shows all lessons including not_started ones
  async getCourseProgress(courseId: string): Promise<CourseProgressDetail> {
    const response = await httpClient.get<any>(
      `${this.baseUrl}/courses/${courseId}/lessons`
    );
    
    // Handle the new API response structure: response.data.data (not response.data.data.data)
    const unifiedData = response.data.data || response.data;
    console.log('🔍 Raw API response:', response.data);
    console.log('✅ Unified progress API response:', unifiedData);
    
    // Extract lessons array from the response
    let lessonsArray: UnifiedProgressLessonDetail[] = [];
    
    if (!unifiedData) {
      console.error('❌ No unified data received from API');
      lessonsArray = [];
    } else if (Array.isArray(unifiedData.lessons)) {
      // Current API returns lessons as an array - use it directly
      lessonsArray = unifiedData.lessons;
      console.log('✅ Lessons data is an array:', lessonsArray.length, 'lessons');
    } else if (unifiedData.lessons && typeof unifiedData.lessons === 'object') {
      // Fallback: If lessons is an object (legacy format), convert to array
      console.warn('⚠️ Lessons in object format, converting to array');
      lessonsArray = Object.entries(unifiedData.lessons).map(([lessonSlug, progress]: [string, any]) => ({
        lessonSlug,
        timeSpent: progress.timeSpent || 0,
        lastAccessed: progress.lastAccessed || '',
        completionStatus: progress.completionStatus || 'not_started',
        progressPercentage: progress.progressPercentage || 0
      }));
      
      // Sort lessons by slug to ensure proper order (lesson-1-1, lesson-1-2, etc.)
      lessonsArray.sort((a, b) => {
        const extractNumbers = (slug: string) => {
          const match = slug.match(/lesson-(\d+)-(\d+)/);
          return match ? [parseInt(match[1]), parseInt(match[2])] : [0, 0];
        };
        const [moduleA, lessonA] = extractNumbers(a.lessonSlug);
        const [moduleB, lessonB] = extractNumbers(b.lessonSlug);
        if (moduleA !== moduleB) return moduleA - moduleB;
        return lessonA - lessonB;
      });
      
      console.log('✅ Converted lessons object to array:', lessonsArray.length, 'lessons (sorted)');
    } else {
      console.error('❌ Lessons data is neither array nor object, using empty array');
    }
    
    console.log('📊 Processed lessons array:', lessonsArray.map(l => ({
      slug: l.lessonSlug,
      status: l.completionStatus,
      progress: l.progressPercentage
    })));
    
    // Map the unified progress response to our expected structure
    const mappedData: CourseProgressDetail = {
      courseId: unifiedData.courseId,
      userId: '', // Not provided by unified API
      courseTitle: '', // Not provided by unified API
      overallCompletionStatus: 'in_progress', // Default, could be calculated
      overallProgressPercentage: 0, // Default, could be calculated
      totalModules: 0, // Will be calculated from course manifest
      totalLessons: lessonsArray.length,
      completedModules: 0, // Will be calculated
      completedLessons: lessonsArray.filter(l => l.completionStatus === 'completed').length,
      inProgressLessons: lessonsArray.filter(l => l.completionStatus === 'in_progress').length,
      notStartedLessons: lessonsArray.filter(l => l.completionStatus === 'not_started').length,
      totalTimeSpent: lessonsArray.reduce((total, lesson) => total + lesson.timeSpent, 0),
      firstAccessed: '', // Not provided by unified API
      lastAccessed: '', // Not provided by unified API
      modules: [], // Empty since unified API doesn't provide module structure
      unifiedLessons: lessonsArray // Store the actual lesson data
    };
    
    console.log('✅ Mapped progress data:', {
      totalLessons: mappedData.totalLessons,
      completedLessons: mappedData.completedLessons,
      inProgressLessons: mappedData.inProgressLessons,
      unifiedLessonsCount: mappedData.unifiedLessons?.length
    });
    return mappedData;
  }

  // Update API - updates the progress of the lessons in the course
  async updateLessonProgress(request: ProgressUpdateRequest): Promise<void> {
    await httpClient.put(`${this.baseUrl}/lessons/update`, request);
  }

  // NEW: Hierarchical Progress API - Complete distributed progress (modules and lessons)
  // GET /courses/{courseId}/progress
  async getHierarchicalProgress(courseId: string): Promise<HierarchicalCourseProgress> {
    console.log('🔍 Fetching hierarchical progress for course:', courseId);
    
    const response = await httpClient.get<any>(
      `/courses/${courseId}/progress`,
      {
        // Handle 304 responses properly - axios will use cache if available
        headers: {
          'Cache-Control': 'no-cache', // Force fresh request on initial load
        },
        validateStatus: (status) => {
          // Accept both 200 (OK) and 304 (Not Modified) responses
          return status === 200 || status === 304;
        },
      }
    );
    
    console.log('✅ Hierarchical progress API response:', {
      status: response.status,
      hasData: !!response.data,
      dataKeys: response.data ? Object.keys(response.data) : [],
      fullData: JSON.stringify(response.data, null, 2),
    });
    
    // Backend returns: { success: true, message: "...", data: {...} }
    // httpClient wraps it, so we need to access response.data.data
    // If response.data.data exists, use it; otherwise fall back to response.data
    let data = response.data;
    
    // Handle the backend response structure: { code, status, message, data: {...} }
    if (response.data?.data) {
      console.log('📦 Found nested data.data, using it');
      console.log('📦 data.data structure:', {
        hasData: !!response.data.data,
        dataKeys: response.data.data ? Object.keys(response.data.data) : [],
        dataType: typeof response.data.data,
        isArray: Array.isArray(response.data.data),
        sample: JSON.stringify(response.data.data, null, 2).substring(0, 500),
      });
      data = response.data.data;
    } else if (response.data) {
      console.log('📦 Using response.data directly');
      data = response.data;
    }
    
    if (!data) {
      console.error('❌ No data received from hierarchical progress API');
      throw new Error('No progress data received');
    }
    
    // Log the actual structure of data before accessing properties
    console.log('📊 Hierarchical progress data (parsed):', {
      courseId: data.courseId,
      totalModules: data.totalModules,
      totalLessons: data.totalLessons,
      completedModules: data.completedModules,
      completedLessons: data.completedLessons,
      modulesCount: data.modules?.length,
      modulesKeys: data.modules ? Object.keys(data.modules[0] || {}) : [],
      overallStatus: data.overallCompletionStatus,
      currentLessonSlug: data.currentLessonSlug,
      currentModuleSlug: data.currentModuleSlug,
      currentFilePath: data.currentFilePath,
      fullDataKeys: Object.keys(data),
      firstModule: data.modules?.[0],
      // Add raw data inspection
      rawDataSample: JSON.stringify(data, null, 2).substring(0, 1000),
    });
    
    return data as HierarchicalCourseProgress;
  }

  // Helper method to find the last accessed lesson from summary
  getLastAccessedLesson(summary: CourseProgressSummary): string | null {
    if (!summary.lessonProgress) return null;
    
    let lastLesson = null;
    let lastAccessedTime = new Date(0);
    
    Object.entries(summary.lessonProgress).forEach(([lessonSlug, progress]) => {
      if (progress.lastAccessed) {
        const accessedTime = new Date(progress.lastAccessed);
        if (accessedTime > lastAccessedTime) {
          lastAccessedTime = accessedTime;
          lastLesson = lessonSlug;
        }
      }
    });
    
    return lastLesson;
  }

  // Helper method to find the next lesson to unlock
  getNextLessonToUnlock(progress: CourseProgressDetail): string | null {
    // Add defensive checks
    if (!progress) {
      console.warn('CourseProgressAPI.getNextLessonToUnlock: No progress data', progress);
      return null;
    }

    // STRICT SEQUENTIAL: Use unified lessons data if available
    if (progress.unifiedLessons && Array.isArray(progress.unifiedLessons)) {
      for (let i = 0; i < progress.unifiedLessons.length; i++) {
        const lesson = progress.unifiedLessons[i];
        
        // Find the first lesson that is NOT completed
        if (lesson.completionStatus !== 'completed') {
          // First lesson is always unlocked
          if (i === 0) {
            console.log('STRICT: First lesson to unlock:', lesson.lessonSlug);
            return lesson.lessonSlug;
          }
          
          // STRICT: Check if previous lesson is completed
          const previousLesson = progress.unifiedLessons[i - 1];
          if (previousLesson.completionStatus === 'completed') {
            console.log('STRICT: Next lesson to unlock:', lesson.lessonSlug, 'because previous is completed');
            return lesson.lessonSlug;
          }
          
          // If previous lesson is not completed, cannot unlock this lesson
          console.log('STRICT: Cannot unlock', lesson.lessonSlug, 'because previous lesson not completed');
          return null;
        }
      }
      
      console.log('STRICT: All lessons completed');
      return null; // All lessons completed
    }

    // Fallback to module-based logic
    if (progress.modules && Array.isArray(progress.modules)) {
      for (const module of progress.modules) {
        if (!module || !module.lessons || !Array.isArray(module.lessons)) {
          continue;
        }

        for (const lesson of module.lessons) {
          if (lesson.completionStatus === 'not_started') {
            // Check if previous lesson is completed
            const moduleIndex = progress.modules.findIndex(m => m.moduleSlug === module.moduleSlug);
            const lessonIndex = module.lessons.findIndex(l => l.lessonSlug === lesson.lessonSlug);
            
            // First lesson of first module is always unlocked
            if (moduleIndex === 0 && lessonIndex === 0) {
              return lesson.lessonSlug;
            }
            
            // Check if previous lesson is completed
            if (lessonIndex > 0) {
              const previousLesson = module.lessons[lessonIndex - 1];
              if (previousLesson.completionStatus === 'completed') {
                return lesson.lessonSlug;
              }
            } else if (moduleIndex > 0) {
              // First lesson of a module - check if previous module is completed
              const previousModule = progress.modules[moduleIndex - 1];
              if (previousModule && previousModule.lessons && Array.isArray(previousModule.lessons)) {
                const allPreviousLessonsCompleted = previousModule.lessons.every(
                  l => l.completionStatus === 'completed'
                );
                if (allPreviousLessonsCompleted) {
                  return lesson.lessonSlug;
                }
              }
            }
            
            // If we reach here, this lesson is locked
            return null;
          }
        }
      }
    }
    
    return null; // All lessons completed
  }

  // Helper method to check if a lesson is unlocked
  // Note: This function needs the manifest data to determine lesson order when no progress exists
  // It should be called from the wrapper component which has access to both progress and manifest
  isLessonUnlocked(progress: CourseProgressDetail, targetLessonSlug: string, manifest?: any): boolean {
    // Add defensive checks
    if (!progress) {
      console.warn('CourseProgressAPI.isLessonUnlocked: No progress data', progress);
      // When no progress data, check manifest to see if it's the first lesson
      if (manifest) {
        const isFirstLesson = this.isFirstLessonInManifest(targetLessonSlug, manifest);
        console.log('STRICT: No progress data, checking manifest:', { targetLessonSlug, isFirstLesson });
        return isFirstLesson;
      }
      return false;
    }

    // STRICT SEQUENTIAL: Use manifest to determine lesson order, then check progress
    // The progress API only returns lessons that have been started, not all lessons
    // So we need to use the manifest to determine the full lesson order
    if (manifest) {
      const { lessonOrder, lessonIndex } = this.getLessonOrderFromManifest(targetLessonSlug, manifest);
      
      // First lesson is always unlocked
      if (lessonIndex === 0) {
        console.log('STRICT: First lesson from manifest, unlocking:', targetLessonSlug);
        return true;
      }
      
      // For other lessons: check if previous lesson in the manifest order is completed
      if (lessonIndex > 0 && lessonOrder.length > lessonIndex) {
        const previousLessonSlug = lessonOrder[lessonIndex - 1];
        
        // Check if previous lesson is completed in the progress data
        const previousLessonProgress = progress.unifiedLessons?.find(l => l.lessonSlug === previousLessonSlug);
        
        if (previousLessonProgress && previousLessonProgress.completionStatus === 'completed') {
          console.log('STRICT: Previous lesson completed from progress, unlocking:', {
            targetLessonSlug,
            lessonIndex,
            previousLessonSlug,
            previousLessonStatus: previousLessonProgress.completionStatus
          });
          return true;
        } else {
          console.log('STRICT: Previous lesson not completed, locking:', {
            targetLessonSlug,
            lessonIndex,
            previousLessonSlug,
            previousLessonFound: !!previousLessonProgress,
            previousLessonStatus: previousLessonProgress?.completionStatus || 'not found in progress'
          });
          return false;
        }
      }
      
      // Can't determine lesson order, lock by default
      console.warn('STRICT: Cannot determine lesson index, locking by default:', targetLessonSlug);
      return false;
    }
    
    // FALLBACK: If no manifest, use unified lessons data (old logic)
    // Only unlock lessons in strict order - previous lesson MUST be completed
    if (progress.unifiedLessons && Array.isArray(progress.unifiedLessons)) {
      // If unifiedLessons is empty (newly imported course with no progress), lock all
      if (progress.unifiedLessons.length === 0) {
        console.warn('STRICT: No progress data and no manifest provided, locking all lessons');
        return false;
      }
      
      // Find the lesson in the progress data
      const lessonIndex = progress.unifiedLessons.findIndex(l => l.lessonSlug === targetLessonSlug);
      
      if (lessonIndex !== -1) {
        // If lesson is in progress data, check if it's started or completed
        const lesson = progress.unifiedLessons[lessonIndex];
        if (lesson.completionStatus === 'in_progress' || lesson.completionStatus === 'completed') {
          console.log('STRICT: Lesson has progress, unlocking:', targetLessonSlug);
          return true;
        }
        
        // Check if previous lesson is completed
        if (lessonIndex > 0) {
          const previousLesson = progress.unifiedLessons[lessonIndex - 1];
          const isUnlocked = previousLesson.completionStatus === 'completed';
          console.log('STRICT: Sequential lesson check:', {
            targetLessonSlug,
            previousLessonSlug: previousLesson.lessonSlug,
            previousLessonStatus: previousLesson.completionStatus,
            isUnlocked
          });
          return isUnlocked;
        }
        
        // First lesson in progress data
        return true;
      } else {
        // Lesson not in progress data - it hasn't been started
        // Without manifest, we can't determine if it should be unlocked
        console.warn('STRICT: Lesson not in progress data and no manifest, locking:', targetLessonSlug);
        return false;
      }
    }

    // Fallback to module-based logic if unified lessons not available
    if (progress.modules && Array.isArray(progress.modules)) {
      for (const module of progress.modules) {
        if (!module || !module.lessons || !Array.isArray(module.lessons)) {
          continue;
        }

        const lessonIndex = module.lessons.findIndex(l => l.lessonSlug === targetLessonSlug);
        if (lessonIndex !== -1) {
          const lesson = module.lessons[lessonIndex];
          
          // If lesson is already started or completed, it's unlocked
          if (lesson.completionStatus !== 'not_started') {
            return true;
          }
          
          const moduleIndex = progress.modules.findIndex(m => m.moduleSlug === module.moduleSlug);
          
          // First lesson of first module is always unlocked
          if (moduleIndex === 0 && lessonIndex === 0) {
            return true;
          }
          
          // Check if previous lesson is completed
          if (lessonIndex > 0) {
            const previousLesson = module.lessons[lessonIndex - 1];
            return previousLesson.completionStatus === 'completed';
          } else if (moduleIndex > 0) {
            // First lesson of a module - check if previous module is completed
            const previousModule = progress.modules[moduleIndex - 1];
            if (previousModule && previousModule.lessons && Array.isArray(previousModule.lessons)) {
              return previousModule.lessons.every(l => l.completionStatus === 'completed');
            }
          }
          
          return false;
        }
      }
    }
    
    // Last resort: check manifest if provided
    if (manifest) {
      const isFirstLesson = this.isFirstLessonInManifest(targetLessonSlug, manifest);
      console.log('STRICT: Fallback to manifest check:', { targetLessonSlug, isFirstLesson });
      return isFirstLesson;
    }
    
    console.warn('Could not determine lesson unlock status, locking by default:', targetLessonSlug);
    return false; // Default to LOCKED if we can't determine (changed from true)
  }

  // Helper to check if a lesson is the first lesson in the manifest
  private isFirstLessonInManifest(targetLessonSlug: string, manifest: any): boolean {
    if (!manifest || !manifest.modules || !Array.isArray(manifest.modules)) {
      return false;
    }
    
    const firstModule = manifest.modules[0];
    if (!firstModule || !firstModule.lessons || !Array.isArray(firstModule.lessons)) {
      return false;
    }
    
    const firstLesson = firstModule.lessons[0];
    if (!firstLesson) {
      return false;
    }
    
    return firstLesson.slug === targetLessonSlug;
  }

  // Helper to get lesson order from manifest
  private getLessonOrderFromManifest(targetLessonSlug: string, manifest: any): { lessonOrder: string[], lessonIndex: number } {
    const lessonOrder: string[] = [];
    
    if (!manifest || !manifest.modules || !Array.isArray(manifest.modules)) {
      return { lessonOrder, lessonIndex: -1 };
    }
    
    // Build ordered list of all lesson slugs
    manifest.modules.forEach((module: any) => {
      if (module.lessons && Array.isArray(module.lessons)) {
        module.lessons.forEach((lesson: any) => {
          lessonOrder.push(lesson.slug);
        });
      }
    });
    
    const lessonIndex = lessonOrder.indexOf(targetLessonSlug);
    
    return { lessonOrder, lessonIndex };
  }
}

// Export singleton instance
export const courseProgressAPI = new CourseProgressAPI();

