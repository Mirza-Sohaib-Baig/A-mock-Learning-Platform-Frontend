# Hierarchical Progress API Integration

## Overview

Integrated the new comprehensive hierarchical progress API (`GET /courses/{courseId}/progress`) that provides complete distributed progress tracking for courses, modules, and lessons. This API provides a better data structure that matches the UI hierarchy and gives explicit completion status for both modules and lessons.

## New API Endpoint

### Endpoint

```
GET /courses/{courseId}/progress
```

### Response Structure

```typescript
{
  success: boolean;
  message: string;
  data: {
    courseId: string;
    userId: string;
    courseTitle: string;
    overallCompletionStatus: 'not_started' | 'in_progress' | 'completed' | 'failed';
    overallProgressPercentage: number; // 0-100
    totalModules: number;
    totalLessons: number;
    completedModules: number;
    completedLessons: number;
    inProgressLessons: number;
    notStartedLessons: number;
    totalTimeSpent: number; // seconds
    estimatedTotalTime?: number; // seconds
    firstAccessed?: Date;
    lastAccessed?: Date;
    completedAt?: Date;
    modules: [
      {
        moduleSlug: string;
        moduleTitle: string;
        completionStatus: 'not_started' | 'in_progress' | 'completed' | 'failed';
        progressPercentage: number; // 0-100
        totalLessons: number;
        completedLessons: number;
        inProgressLessons: number;
        notStartedLessons: number;
        timeSpent: number; // seconds
        lessons: [
          {
            lessonSlug: string;
            lessonTitle: string;
            moduleSlug: string;
            completionStatus: 'not_started' | 'in_progress' | 'completed' | 'failed';
            progressPercentage: number; // 0-100
            timeSpent: number; // seconds
            firstAccessed?: Date;
            lastAccessed?: Date;
            completedAt?: Date;
            score?: number;
            passed?: boolean;
          }
        ];
      }
    ];
  }
}
```

## Benefits Over Previous APIs

### 1. **Hierarchical Structure**

- **Old**: Flat list of lessons only
- **New**: Nested modules containing lessons, matching UI structure

### 2. **Explicit Module Status**

- **Old**: Had to manually calculate module completion by checking all lessons
- **New**: API directly provides `moduleCompletionStatus`

### 3. **Explicit Lesson Status per Module**

- **Old**: Lessons were in a flat array, had to match them to modules
- **New**: Lessons are nested within their parent modules

### 4. **Comprehensive Metadata**

- Course-level, module-level, and lesson-level progress percentages
- Time spent at each level
- Access timestamps at lesson level

## Implementation Details

### 1. Type Definitions (`src/services/course-progress-api.ts`)

Added new TypeScript interfaces:

```typescript
export interface HierarchicalLessonProgress {
  lessonSlug: string;
  lessonTitle: string;
  moduleSlug: string;
  completionStatus: "not_started" | "in_progress" | "completed" | "failed";
  progressPercentage: number;
  timeSpent: number;
  firstAccessed?: string;
  lastAccessed?: string;
  completedAt?: string;
  score?: number;
  passed?: boolean;
}

export interface HierarchicalModuleProgress {
  moduleSlug: string;
  moduleTitle: string;
  completionStatus: "not_started" | "in_progress" | "completed" | "failed";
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
  overallCompletionStatus:
    | "not_started"
    | "in_progress"
    | "completed"
    | "failed";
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
}
```

### 2. API Service Method

Added new method to `CourseProgressAPI` class:

```typescript
async getHierarchicalProgress(courseId: string): Promise<HierarchicalCourseProgress> {
  console.log('🔍 Fetching hierarchical progress for course:', courseId);

  const response = await httpClient.get<any>(
    `/courses/${courseId}/progress`
  );

  console.log('✅ Hierarchical progress API response:', response.data);

  const data = response.data.data || response.data;

  if (!data) {
    console.error('❌ No data received from hierarchical progress API');
    throw new Error('No progress data received');
  }

  console.log('📊 Hierarchical progress data:', {
    courseId: data.courseId,
    totalModules: data.totalModules,
    totalLessons: data.totalLessons,
    completedModules: data.completedModules,
    completedLessons: data.completedLessons,
    modulesCount: data.modules?.length,
    overallStatus: data.overallCompletionStatus
  });

  return data as HierarchicalCourseProgress;
}
```

### 3. Context Integration (`src/app/course-content/_contexts/unified-progress-context.tsx`)

#### Added State Management

```typescript
const [hierarchicalProgress, setHierarchicalProgress] =
  useState<HierarchicalCourseProgress | null>(null);
const [isHierarchicalProgressLoading, setIsHierarchicalProgressLoading] =
  useState(false);
const hierarchicalProgressRef = React.useRef<HierarchicalCourseProgress | null>(
  null
);
```

#### Added Fetch Function

```typescript
const fetchHierarchicalProgress = useCallback(async () => {
  if (!courseId) return;

  console.log("🔍 fetchHierarchicalProgress called for course:", courseId);
  setIsHierarchicalProgressLoading(true);
  try {
    const progress = await courseProgressAPI.getHierarchicalProgress(courseId);
    hierarchicalProgressRef.current = progress;
    setHierarchicalProgress(progress);
    console.log("✅ Hierarchical progress state updated successfully");
  } catch (err: any) {
    console.error("❌ Error fetching hierarchical progress:", err);
    setError(err.message || "Failed to fetch hierarchical progress");
  } finally {
    setIsHierarchicalProgressLoading(false);
  }
}, [courseId]);
```

#### Updated Context Interface

```typescript
interface UnifiedProgressContextType {
  // ... existing properties

  // Hierarchical progress (from NEW progress API)
  hierarchicalProgress: HierarchicalCourseProgress | null;
  isHierarchicalProgressLoading: boolean;

  // Actions
  refreshHierarchicalProgress: () => Promise<void>;
  // ... other actions
}
```

#### Auto-Fetch on Mount

```typescript
useEffect(() => {
  if (courseId) {
    fetchDetailedProgress();
    fetchHierarchicalProgress(); // NEW
  }
}, [courseId, fetchDetailedProgress, fetchHierarchicalProgress]);
```

### 4. Sidebar Integration (`src/app/course-content/_components/course-content-sidebar.tsx`)

#### Access Hierarchical Progress

```typescript
const hierarchicalProgress = unifiedProgress?.hierarchicalProgress;
```

#### Priority-Based Data Usage

The sidebar now uses a **cascading fallback strategy**:

1. **BEST**: Hierarchical Progress API (explicit module & lesson status)
2. **FALLBACK 1**: Detailed Progress API (flat lesson list)
3. **FALLBACK 2**: Summary API (only started lessons)

#### Module Completion Check

```typescript
let moduleCompleted = false;

if (hierarchicalProgress?.modules) {
  // BEST: Use hierarchical progress API (has explicit module completion status)
  const moduleProgress = hierarchicalProgress.modules.find((m: any) => m.moduleSlug === module.slug);
  if (moduleProgress) {
    moduleCompleted = moduleProgress.completionStatus === 'completed';
    console.log('✅ Sidebar - Module completion from hierarchical API:', {
      moduleSlug: module.slug,
      completionStatus: moduleProgress.completionStatus,
      moduleCompleted,
      totalLessons: moduleProgress.totalLessons,
      completedLessons: moduleProgress.completedLessons
    });
  }
} else if (detailedProgress?.unifiedLessons && ...) {
  // FALLBACK 1: Calculate from lesson list
  // ...
} else if (unifiedProgress?.courseProgress?.lessonProgress && ...) {
  // FALLBACK 2: Use summary API
  // ...
}
```

#### Lesson Completion Check

```typescript
let isCompleted = false;

if (hierarchicalProgress?.modules) {
  // BEST: Use hierarchical progress API
  const moduleProgress = hierarchicalProgress.modules.find((m: any) => m.moduleSlug === module.slug);
  if (moduleProgress) {
    const lessonProgress = moduleProgress.lessons.find((l: any) => l.lessonSlug === lesson.slug);
    if (lessonProgress) {
      isCompleted = lessonProgress.completionStatus === 'completed';
      console.log('✅ Sidebar - Lesson completion from hierarchical API:', {
        lessonSlug: lesson.slug,
        moduleSlug: module.slug,
        completionStatus: lessonProgress.completionStatus,
        isCompleted
      });
    }
  }
} else if (detailedProgress?.unifiedLessons && ...) {
  // FALLBACK 1
  // ...
} else if (unifiedProgress?.courseProgress?.lessonProgress && ...) {
  // FALLBACK 2
  // ...
}
```

#### Real-Time Updates

Added hierarchical progress to `useMemo` dependencies to ensure sidebar re-renders when progress updates:

```typescript
useMemo(() => {
  // ... process modules and lessons
}, [
  courseContent,
  activeFileIndex,
  unifiedProgress?.courseProgress,
  detailedProgress,
  detailedProgress?.unifiedLessons,
  hierarchicalProgress, // NEW
  // Force re-render when lesson statuses change
  JSON.stringify(detailedProgress?.unifiedLessons?.map(...)),
  JSON.stringify(hierarchicalProgress?.modules?.map(...)), // NEW
  isLessonUnlocked
]);
```

## Expected Behavior

### 1. **Module Status Display**

- ✅ Green checkmark appears on module when `completionStatus === 'completed'`
- 🔒 Lock icon appears on module when previous module is not completed
- Module is **disabled** (cursor: not-allowed) when locked

### 2. **Lesson Status Display**

- ✅ Green checkmark appears on lesson when `completionStatus === 'completed'`
- 🔒 Lock icon appears on lesson when previous lesson is not completed
- 📘 First lesson of an unlocked module is always accessible

### 3. **Real-Time Updates**

- Sidebar automatically updates when:
  - Lesson is completed
  - Module is completed
  - Progress API data changes
- No page reload required

### 4. **Strict Sequential Learning**

- Must complete Lesson 1-1 before accessing Lesson 1-2
- Must complete Lesson 1-2 before accessing Lesson 1-3
- Must complete ALL lessons in Module 1 before Module 2 unlocks
- Must complete ALL lessons in Module 2 before Module 3 unlocks

## Console Logs for Debugging

The implementation includes comprehensive logging:

- `🔍 Fetching hierarchical progress for course:` - API call initiated
- `✅ Hierarchical progress API response:` - Raw API response
- `📊 Hierarchical progress data:` - Processed data summary
- `✅ Sidebar - Module completion from hierarchical API:` - Module status from API
- `✅ Sidebar - Lesson completion from hierarchical API:` - Lesson status from API
- `🔍 Sidebar - Progress Data Check:` - Current progress state in sidebar

## Testing

### 1. **Module Status Testing**

```
1. Complete all lessons in Module 1
2. Check console: "Module completion from hierarchical API" should show completed: true
3. Check UI: Green checkmark should appear on Module 1
4. Check UI: Module 2 should unlock (no lock icon, no cross cursor)
```

### 2. **Lesson Status Testing**

```
1. Complete Lesson 3-1
2. Check console: "Lesson completion from hierarchical API" should show completed: true
3. Check UI: Green checkmark should appear on Lesson 3-1
4. Check UI: Lesson 3-2 should unlock
```

### 3. **Real-Time Update Testing**

```
1. Open course content page
2. Complete a lesson
3. Wait 1-2 seconds
4. Check sidebar - should update WITHOUT page reload
5. Check console: Should see "Hierarchical progress state updated successfully"
```

## Backward Compatibility

The implementation maintains **full backward compatibility**:

- If hierarchical API fails, falls back to detailed progress API
- If detailed progress API fails, falls back to summary API
- Existing functionality continues to work without interruption
- Old API endpoints remain functional

## Files Modified

1. `src/services/course-progress-api.ts`

   - Added hierarchical progress types
   - Added `getHierarchicalProgress()` method

2. `src/app/course-content/_contexts/unified-progress-context.tsx`

   - Added hierarchical progress state
   - Added fetch function
   - Updated context interface
   - Added to context value

3. `src/app/course-content/_components/course-content-sidebar.tsx`
   - Access hierarchical progress from context
   - Priority-based data usage (hierarchical > detailed > summary)
   - Updated module completion logic
   - Updated lesson completion logic
   - Updated `useMemo` dependencies for real-time updates

## Next Steps

1. **Test the API**: Verify the API endpoint returns data in the expected format
2. **Monitor Console Logs**: Check that hierarchical progress is being fetched and used
3. **Verify UI Behavior**: Ensure checkmarks and lock icons display correctly
4. **Test Real-Time Updates**: Confirm sidebar updates without page reload

## Troubleshooting

### Issue: Hierarchical progress is null

**Check:**

- Is the API endpoint `/courses/{courseId}/progress` returning data?
- Check console for "Fetching hierarchical progress" log
- Check for any error logs

### Issue: Still seeing old behavior

**Check:**

- Console logs - which data source is being used?
- If seeing "from unifiedLessons" or "from summary", hierarchical API may have failed
- Check network tab for API call status

### Issue: Sidebar not updating in real-time

**Check:**

- Is hierarchical progress in `useMemo` dependencies?
- Are the JSON.stringify dependencies correctly stringifying module/lesson data?
- Check console for "Hierarchical progress state updated successfully"

---

**Implementation Date**: September 30, 2025
**Status**: ✅ Complete and Ready for Testing
