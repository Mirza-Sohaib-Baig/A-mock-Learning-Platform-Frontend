import { HierarchicalCourseProgress, HierarchicalFileProgress, HierarchicalLessonProgress } from "@/services/course-progress-api";

export interface ResumeTarget {
  moduleSlug: string;
  lessonSlug: string;
  filePath: string;
  fileIndex: number;
  reason: 'last_accessed' | 'next_incomplete' | 'first_available';
}

export interface CourseManifest {
  modules: Array<{
    slug: string;
    title: string;
    isLocked?: boolean;
    lessons: Array<{
      slug: string;
      title: string;
      isLocked?: boolean;
      files: Array<{
        path: string;
        title: string;
        type: string;
        id?: string;
        isLocked?: boolean;
      }>;
    }>;
  }>;
}

/**
 * Determines the best resume point for a course based on progress data
 * Priority: Saved position (currentLessonSlug/currentModuleSlug/currentFilePath) > Next incomplete file > Last accessed file > First available file
 */
export function getResumeTarget(
  progress: HierarchicalCourseProgress | null,
  manifest: CourseManifest
): ResumeTarget | null {
  if (!progress || !manifest) {
    return getFirstAvailableTarget(manifest);
  }

  console.log("🎯 Calculating resume target with progress data:", {
    hasProgress: !!progress,
    totalModules: progress.modules?.length,
    totalLessons: progress.totalLessons,
    completedLessons: progress.completedLessons,
    lastAccessed: progress.lastAccessed,
    currentLessonSlug: progress.currentLessonSlug,
    currentModuleSlug: progress.currentModuleSlug,
    currentFilePath: progress.currentFilePath,
  });

  // 0. HIGHEST PRIORITY: Use saved position from backend (currentLessonSlug, currentModuleSlug, currentFilePath)
  if (progress.currentLessonSlug && progress.currentModuleSlug) {
    console.log("🎯 Attempting to restore saved position:", {
      moduleSlug: progress.currentModuleSlug,
      lessonSlug: progress.currentLessonSlug,
      filePath: progress.currentFilePath,
    });

    // Find the module and lesson in the manifest
    const targetModule = manifest.modules.find(
      (m) => m.slug === progress.currentModuleSlug
    );
    const targetLesson = targetModule?.lessons.find(
      (l) => l.slug === progress.currentLessonSlug
    );

    if (targetModule && targetLesson) {
      // 🔒 SECURITY CHECK: Verify the saved position is unlocked before using it
      const isModuleLocked = targetModule.isLocked || false;
      const isLessonLocked = targetLesson.isLocked || false;
      
      // Check if lesson is unlocked using progress data
      const progressModule = progress.modules?.find(m => m.moduleSlug === progress.currentModuleSlug);
      const progressLesson = progressModule?.lessons?.find(l => l.lessonSlug === progress.currentLessonSlug);
      
      // Check if previous lessons/modules are completed (unlock check)
      const isUnlocked = isLessonUnlocked(progressLesson, progressModule, progress);
      
      console.log("🔍 Saved position lock check:", {
        moduleSlug: progress.currentModuleSlug,
        lessonSlug: progress.currentLessonSlug,
        isModuleLocked,
        isLessonLocked,
        isUnlocked,
        hasProgressModule: !!progressModule,
        hasProgressLesson: !!progressLesson,
      });

      // If the saved position is locked, skip it and fall through to other methods
      if (isModuleLocked || isLessonLocked || !isUnlocked) {
        console.warn("⚠️ Saved position is locked, skipping and finding next unlocked content:", {
          moduleSlug: progress.currentModuleSlug,
          lessonSlug: progress.currentLessonSlug,
          isModuleLocked,
          isLessonLocked,
          isUnlocked,
        });
        // Don't return - fall through to find next unlocked content
      } else {
        // Saved position is unlocked, use it
        let targetFile = targetLesson.files[0]; // Default to first file

        // If currentFilePath is provided, try to find that specific file
        if (progress.currentFilePath) {
          const filePath = progress.currentFilePath;
          const foundFile = targetLesson.files.find(
            (f) => f.path === filePath || f.path.endsWith(filePath)
          );
          if (foundFile && !foundFile.isLocked) {
            targetFile = foundFile;
          } else {
            // Try to extract filename from path and match
            const fileName = filePath.split("/").pop()?.replace(/\.(html|pdf|mp4)$/, "") || "";
            const foundFileByName = targetLesson.files.find(
              (f) => !f.isLocked && (
                f.title.toLowerCase().includes(fileName.toLowerCase()) ||
                f.path.toLowerCase().includes(fileName.toLowerCase())
              )
            );
            if (foundFileByName) {
              targetFile = foundFileByName;
            }
          }
        }

        // Make sure the target file itself is not locked
        if (targetFile.isLocked) {
          console.warn("⚠️ Target file is locked, using first unlocked file in lesson");
          const unlockedFile = targetLesson.files.find(f => !f.isLocked);
          if (unlockedFile) {
            targetFile = unlockedFile;
          } else {
            console.warn("⚠️ No unlocked files in saved lesson, falling back to other methods");
            // Fall through to other methods
          }
        }

        // Calculate file index
        let fileIndex = 0;
        let currentIndex = 0;
        for (const module of manifest.modules) {
          for (const lesson of module.lessons) {
            for (const file of lesson.files) {
              if (
                module.slug === progress.currentModuleSlug &&
                lesson.slug === progress.currentLessonSlug &&
                file.path === targetFile.path
              ) {
                fileIndex = currentIndex;
                break;
              }
              currentIndex++;
            }
            if (fileIndex > 0) break;
          }
          if (fileIndex > 0) break;
        }

        const savedPositionTarget: ResumeTarget = {
          moduleSlug: progress.currentModuleSlug,
          lessonSlug: progress.currentLessonSlug,
          filePath: targetFile.path,
          fileIndex: fileIndex,
          reason: 'last_accessed', // Using saved position
        };

        console.log("✅ Resume target: Saved position from backend (unlocked)", savedPositionTarget);
        return savedPositionTarget;
      }
    } else {
      console.warn("⚠️ Saved position not found in manifest, falling back to other methods");
    }
  }

  // 1. Try to find the next incomplete file
  const nextIncompleteTarget = getNextIncompleteFileTarget(progress, manifest);
  if (nextIncompleteTarget) {
    console.log("✅ Resume target: Next incomplete file", nextIncompleteTarget);
    return nextIncompleteTarget;
  }

  // 2. Try to find the most recently accessed file (if no incomplete files)
  const lastAccessedTarget = getLastAccessedFileTarget(progress);
  if (lastAccessedTarget) {
    console.log("✅ Resume target: Last accessed file", lastAccessedTarget);
    return lastAccessedTarget;
  }

  // 3. Fallback to first available file
  const firstAvailableTarget = getFirstAvailableTarget(manifest);
  console.log("✅ Resume target: First available file", firstAvailableTarget);
  return firstAvailableTarget;
}

/**
 * Finds the most recently accessed file across all lessons
 */
function getLastAccessedFileTarget(progress: HierarchicalCourseProgress): ResumeTarget | null {
  let latestFile: HierarchicalFileProgress | null = null;
  let latestLesson: HierarchicalLessonProgress | null = null;
  let latestModuleSlug = '';

  // Find the most recently accessed file across all modules and lessons
  // BUT: Only consider unlocked files
  for (const module of progress.modules || []) {
    // Skip locked modules
    if (module.isLocked) {
      continue;
    }
    
    for (const lesson of module.lessons || []) {
      // Skip locked lessons
      if (lesson.isLocked) {
        continue;
      }
      
      if (lesson.files && lesson.files.length > 0) {
        for (const file of lesson.files) {
          // Skip locked files
          if (file.isLocked) {
            continue;
          }
          
          if (file.lastAccessed) {
            const fileTime = new Date(file.lastAccessed).getTime();
            const latestTime = latestFile ? new Date(latestFile.lastAccessed!).getTime() : 0;
            
            if (fileTime > latestTime) {
              latestFile = file;
              latestLesson = lesson;
              latestModuleSlug = module.moduleSlug;
            }
          }
        }
      }
    }
  }

  if (latestFile && latestLesson) {
    return {
      moduleSlug: latestModuleSlug,
      lessonSlug: latestLesson.lessonSlug,
      filePath: latestFile.filePath,
      fileIndex: 0, // Will be calculated by caller
      reason: 'last_accessed'
    };
  }

  return null;
}

/**
 * Finds the next incomplete file in the course sequence
 */
function getNextIncompleteFileTarget(
  progress: HierarchicalCourseProgress,
  manifest: CourseManifest
): ResumeTarget | null {
  console.log("🔍 getNextIncompleteFileTarget - Starting search:", {
    manifestModules: manifest.modules.length,
    progressModules: progress.modules?.length
  });

  // Go through modules and lessons in order
  for (const manifestModule of manifest.modules) {
    const progressModule = progress.modules?.find(m => m.moduleSlug === manifestModule.slug);
    
    console.log(`🔍 Processing module: ${manifestModule.slug}`, {
      hasProgressModule: !!progressModule,
      manifestLessons: manifestModule.lessons.length,
      progressLessons: progressModule?.lessons?.length || 0
    });
    
    for (const manifestLesson of manifestModule.lessons) {
      const progressLesson = progressModule?.lessons?.find(l => l.lessonSlug === manifestLesson.slug);
      
      console.log(`🔍 Processing lesson: ${manifestLesson.slug}`, {
        hasProgressLesson: !!progressLesson,
        completionStatus: progressLesson?.completionStatus,
        filesCount: progressLesson?.files?.length || 0
      });
      
      // Check if lesson is unlocked (previous lesson completed or first lesson)
      const isUnlocked = isLessonUnlocked(progressLesson, progressModule, progress);
      console.log(`🔓 Lesson ${manifestLesson.slug} unlocked:`, isUnlocked);
      
      if (!isUnlocked) {
        console.log(`🔒 Skipping locked lesson: ${manifestLesson.slug}`);
        continue;
      }

      // Find the first incomplete file in this lesson
      for (let fileIndex = 0; fileIndex < manifestLesson.files.length; fileIndex++) {
        const manifestFile = manifestLesson.files[fileIndex];
        
        // Check if this file is completed
        const fileProgress = progressLesson?.files?.find(f => 
          f.filePath === manifestFile.path || f.fileTitle === manifestFile.title
        );
        
        console.log(`🔍 Checking file: ${manifestFile.path}`, {
          hasFileProgress: !!fileProgress,
          isCompleted: fileProgress?.completed,
          completionStatus: fileProgress?.completionStatus,
          progressPercentage: fileProgress?.progressPercentage
        });
        
        // A file is incomplete if:
        // 1. No progress data exists for it, OR
        // 2. It's not completed (completed: false), OR
        // 3. It's not started (completionStatus: 'not_started'), OR
        // 4. It's in progress but not fully completed (completionStatus: 'in_progress' and progressPercentage < 100)
        const isFileCompleted = fileProgress && 
          (fileProgress.completed === true || 
           (fileProgress.completionStatus === 'completed') ||
           (fileProgress.completionStatus === 'in_progress' && fileProgress.progressPercentage >= 100));
        
        if (!isFileCompleted) {
          console.log(`✅ Found incomplete file: ${manifestFile.path} in lesson ${manifestLesson.slug}`, {
            reason: !fileProgress ? 'no_progress_data' : 
                   fileProgress.completionStatus === 'not_started' ? 'not_started' :
                   fileProgress.completionStatus === 'in_progress' ? 'in_progress' : 'not_completed'
          });
      return {
            moduleSlug: manifestModule.slug,
            lessonSlug: manifestLesson.slug,
            filePath: manifestFile.path,
            fileIndex,
            reason: 'next_incomplete'
          };
        }
      }
      
      console.log(`✅ All files completed in lesson: ${manifestLesson.slug}`);
    }
  }

  console.log("❌ No incomplete files found");
  return null;
}

/**
 * Gets the first available file (first file of first lesson)
 */
function getFirstAvailableTarget(manifest: CourseManifest): ResumeTarget | null {
  if (!manifest || !manifest.modules || manifest.modules.length === 0) {
    return null;
  }

  const firstModule = manifest.modules[0];
  if (!firstModule.lessons || firstModule.lessons.length === 0) {
    return null;
  }

  const firstLesson = firstModule.lessons[0];
  if (!firstLesson.files || firstLesson.files.length === 0) {
    return null;
  }

  const firstFile = firstLesson.files[0];
      
      return {
    moduleSlug: firstModule.slug,
    lessonSlug: firstLesson.slug,
    filePath: firstFile.path,
    fileIndex: 0,
    reason: 'first_available'
  };
}

/**
 * Checks if a lesson is unlocked based on progress
 */
function isLessonUnlocked(
  progressLesson: HierarchicalLessonProgress | undefined,
  progressModule: any,
  progress: HierarchicalCourseProgress | null
): boolean {
  console.log(`🔓 isLessonUnlocked called for lesson: ${progressLesson?.lessonSlug}`, {
    hasProgressLesson: !!progressLesson,
    hasProgressModule: !!progressModule,
    hasProgress: !!progress,
    progressModulesCount: progress?.modules?.length || 0
  });

  // If no progress data, only unlock if it's the first lesson (fallback)
  if (!progress || !progress.modules) {
    console.log("❌ No progress data, returning false");
    return false;
  }

  // First lesson of first module is always unlocked
  if (progressModule && progress.modules?.[0] && 
      progressModule.moduleSlug === progress.modules[0].moduleSlug &&
      progressLesson && progressModule.lessons?.[0] &&
      progressLesson.lessonSlug === progressModule.lessons[0].lessonSlug) {
    console.log("✅ First lesson of first module - unlocked");
    return true;
  }

  // If lesson has progress (started or completed), it's unlocked
  // But only if it's not the first lesson (first lesson is handled above)
  if (progressLesson && progressLesson.completionStatus !== 'not_started') {
    console.log(`✅ Lesson has progress (${progressLesson.completionStatus}) - unlocked`);
    return true;
  }

  // Check if previous lesson is completed
  if (progressModule?.lessons) {
    const lessonIndex = progressModule.lessons.findIndex((l: any) => l.lessonSlug === progressLesson?.lessonSlug);
    console.log(`🔍 Lesson index in module: ${lessonIndex}`);
    
    if (lessonIndex > 0) {
      const previousLesson = progressModule.lessons[lessonIndex - 1];
      console.log(`🔍 Previous lesson: ${previousLesson.lessonSlug}, status: ${previousLesson.completionStatus}`);
      
      const isPreviousCompleted = previousLesson.completionStatus === 'completed';
      console.log(`🔓 Previous lesson completed: ${isPreviousCompleted}`);
      return isPreviousCompleted;
    } else if (lessonIndex === 0) {
      // This is the first lesson of a module - check if previous module is completed
      const moduleIndex = progress.modules.findIndex((m: any) => m.moduleSlug === progressModule.moduleSlug);
      console.log(`🔍 Module index: ${moduleIndex}`);
      
      if (moduleIndex > 0) {
        const previousModule = progress.modules[moduleIndex - 1];
        console.log(`🔍 Previous module: ${previousModule.moduleSlug}, status: ${previousModule.completionStatus}`);
        
        const isPreviousModuleCompleted = previousModule.completionStatus === 'completed';
        console.log(`🔓 Previous module completed: ${isPreviousModuleCompleted}`);
        return isPreviousModuleCompleted;
      }
    }
  }

  console.log("❌ Lesson is locked");
  return false;
}

/**
 * Finds the global index of a file within all course content
 */
export function findFileGlobalIndex(
  target: ResumeTarget,
  manifest: CourseManifest
): number {
  let globalIndex = 0;

  for (const module of manifest.modules) {
    for (const lesson of module.lessons) {
      for (let fileIndex = 0; fileIndex < lesson.files.length; fileIndex++) {
        const file = lesson.files[fileIndex];
        
        if (module.slug === target.moduleSlug &&
            lesson.slug === target.lessonSlug &&
            file.path === target.filePath) {
          return globalIndex;
        }
        
        globalIndex++;
      }
    }
  }

  return -1; // File not found
}

/**
 * Gets detailed information about a resume target
 */
export function getResumeTargetInfo(
  target: ResumeTarget,
  manifest: CourseManifest,
  progress: HierarchicalCourseProgress | null
): {
  moduleTitle: string;
  lessonTitle: string;
  fileTitle: string;
  fileType: string;
  isCompleted: boolean;
  progressPercentage: number;
  lastAccessed?: string;
} | null {
  const module = manifest.modules.find(m => m.slug === target.moduleSlug);
  if (!module) return null;

  const lesson = module.lessons.find(l => l.slug === target.lessonSlug);
  if (!lesson) return null;

  const file = lesson.files.find(f => f.path === target.filePath);
  if (!file) return null;

  // Get progress information
  const progressModule = progress?.modules?.find(m => m.moduleSlug === target.moduleSlug);
  const progressLesson = progressModule?.lessons?.find(l => l.lessonSlug === target.lessonSlug);
  const fileProgress = progressLesson?.files?.find(f => f.filePath === target.filePath);
  
  return {
    moduleTitle: module.title,
    lessonTitle: lesson.title,
    fileTitle: file.title,
    fileType: file.type,
    isCompleted: fileProgress?.completed || false,
    progressPercentage: fileProgress?.progressPercentage || 0,
    lastAccessed: fileProgress?.lastAccessed
  };
}

/**
 * Validates that a resume target is valid and accessible
 */
export function validateResumeTarget(
  target: ResumeTarget,
  manifest: CourseManifest,
  progress: HierarchicalCourseProgress | null
): { isValid: boolean; reason?: string } {
  // Check if module exists
  const module = manifest.modules.find(m => m.slug === target.moduleSlug);
  if (!module) {
    return { isValid: false, reason: 'Module not found' };
  }

  // Check if lesson exists
  const lesson = module.lessons.find(l => l.slug === target.lessonSlug);
  if (!lesson) {
    return { isValid: false, reason: 'Lesson not found' };
  }

  // Check if file exists
  const file = lesson.files.find(f => f.path === target.filePath);
  if (!file) {
    return { isValid: false, reason: 'File not found' };
  }

  // Check if lesson is unlocked
  const progressModule = progress?.modules?.find(m => m.moduleSlug === target.moduleSlug);
  const progressLesson = progressModule?.lessons?.find(l => l.lessonSlug === target.lessonSlug);
  
  if (!isLessonUnlocked(progressLesson, progressModule, progress)) {
    return { isValid: false, reason: 'Lesson is locked' };
  }

  return { isValid: true };
}

/**
 * Finds the next lesson to complete based on progress data
 * This is a compatibility function for the existing page component
 */
export function findNextLessonToComplete(
  courseProgress: any,
  allContentItems: any[],
  progress: any,
  callId: string,
  hierarchicalProgress: HierarchicalCourseProgress | null
): { lessonSlug: string; fileIndex: number; reason: string } | null {
  console.log(`🎯 findNextLessonToComplete [${callId}] called with:`, {
    hasCourseProgress: !!courseProgress,
    hasAllContentItems: !!allContentItems,
    allContentItemsCount: allContentItems?.length,
    hasProgress: !!progress,
    hasHierarchicalProgress: !!hierarchicalProgress,
  });

  if (!allContentItems || allContentItems.length === 0) {
    console.warn(`⚠️ findNextLessonToComplete [${callId}] - No content items available`);
    return null;
  }

  // Create a mock manifest from allContentItems for compatibility
  const mockManifest: CourseManifest = {
    modules: []
  };

  // Group content items by module and lesson
  const moduleMap = new Map<string, any>();
  
  allContentItems.forEach((item, index) => {
    if (item.lesson) {
      const moduleSlug = item.lesson.moduleSlug || 'default-module';
      const lessonSlug = item.lesson.slug;
      
      if (!moduleMap.has(moduleSlug)) {
        moduleMap.set(moduleSlug, {
          slug: moduleSlug,
          title: `Module ${moduleSlug}`,
          lessons: new Map()
        });
      }
      
      const module = moduleMap.get(moduleSlug);
      if (!module.lessons.has(lessonSlug)) {
        module.lessons.set(lessonSlug, {
          slug: lessonSlug,
          title: item.lesson.title || `Lesson ${lessonSlug}`,
          files: []
        });
      }
      
      const lesson = module.lessons.get(lessonSlug);
      lesson.files.push({
        path: item.file?.path || item.id,
        title: item.title,
        type: item.type,
        id: item.id
      });
    }
  });

  // Convert maps to arrays
  mockManifest.modules = Array.from(moduleMap.values()).map(module => ({
    ...module,
    lessons: Array.from(module.lessons.values())
  }));

  console.log(`📋 findNextLessonToComplete [${callId}] - Created mock manifest:`, {
    modulesCount: mockManifest.modules.length,
    totalLessons: mockManifest.modules.reduce((sum, m) => sum + m.lessons.length, 0),
    totalFiles: mockManifest.modules.reduce((sum, m) => 
      sum + m.lessons.reduce((lessonSum, l) => lessonSum + l.files.length, 0), 0)
  });

  // Use the main resume target function
  const resumeTarget = getResumeTarget(hierarchicalProgress, mockManifest);
  
  if (resumeTarget) {
    console.log(`✅ findNextLessonToComplete [${callId}] - Found resume target:`, {
      moduleSlug: resumeTarget.moduleSlug,
      lessonSlug: resumeTarget.lessonSlug,
      filePath: resumeTarget.filePath,
      reason: resumeTarget.reason
    });

    // Find the global index of the resume target
    const globalIndex = findFileGlobalIndex(resumeTarget, mockManifest);
    
    if (globalIndex !== -1) {
      console.log(`🎯 findNextLessonToComplete [${callId}] - Returning result:`, {
        lessonSlug: resumeTarget.lessonSlug,
        fileIndex: globalIndex,
        reason: resumeTarget.reason
      });
      
      return {
        lessonSlug: resumeTarget.lessonSlug,
        fileIndex: globalIndex,
        reason: resumeTarget.reason
      };
    } else {
      console.warn(`⚠️ findNextLessonToComplete [${callId}] - Could not find global index for resume target`);
    }
  } else {
    console.warn(`⚠️ findNextLessonToComplete [${callId}] - No resume target found`);
  }

  // Fallback: return first available lesson
  const firstLesson = allContentItems.find(item => item.lesson);
  if (firstLesson) {
    console.log(`🔄 findNextLessonToComplete [${callId}] - Using fallback to first lesson:`, {
      lessonSlug: firstLesson.lesson.slug,
      fileIndex: 0,
      reason: 'first_available'
  });
  
  return {
      lessonSlug: firstLesson.lesson.slug,
      fileIndex: 0,
      reason: 'first_available'
    };
  }

  console.error(`❌ findNextLessonToComplete [${callId}] - No valid lesson found`);
  return null;
}