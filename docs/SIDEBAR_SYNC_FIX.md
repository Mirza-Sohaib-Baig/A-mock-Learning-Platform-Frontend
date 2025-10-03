# Sidebar Progress Synchronization Fix

## Problem

The course content sidebar was not properly syncing with the API progress responses. Specifically:

- Lessons that were marked as "completed" in the API response were still showing as "locked" in the sidebar
- Example: `lesson-1-2` with `completionStatus: "completed"` was displaying with a lock icon

## Root Cause

The sidebar's lesson locking logic depends on `detailedProgress.unifiedLessons` array to determine which lessons should be unlocked. However, there were two issues:

1. **Data Format Mismatch**: The API endpoint `/unified-progress/courses/${courseId}/lessons` can return lesson progress in two formats:

   - As an array: `lessons: [{lessonSlug: "lesson-1-1", ...}, ...]`
   - As an object: `lessons: {"lesson-1-1": {...}, "lesson-1-2": {...}}`

   The code was only handling the array format, causing the object format to fail silently.

2. **Missing Fallback**: When the lessons API endpoint failed or returned unexpected data, there was no fallback mechanism to use the summary API data (`/unified-progress/courses/${courseId}/summary`), which was working correctly.

## Solution

### 1. Enhanced Data Format Handling in `course-progress-api.ts`

Updated the `getCourseProgress()` method to handle both array and object formats:

```typescript
// Handle both array and object formats
let lessonsArray: UnifiedProgressLessonDetail[] = [];

if (Array.isArray(unifiedData.lessons)) {
  // If lessons is already an array, use it directly
  lessonsArray = unifiedData.lessons;
} else if (unifiedData.lessons && typeof unifiedData.lessons === "object") {
  // If lessons is an object (like lessonProgress in summary API), convert to array
  lessonsArray = Object.entries(unifiedData.lessons).map(
    ([lessonSlug, progress]: [string, any]) => ({
      lessonSlug,
      timeSpent: progress.timeSpent || 0,
      lastAccessed: progress.lastAccessed || "",
      completionStatus: progress.completionStatus || "not_started",
      progressPercentage: progress.progressPercentage || 0,
    })
  );
}
```

### 2. Added Fallback Mechanism in `unified-progress-context.tsx`

Enhanced the `fetchDetailedProgress()` function with multiple fallback strategies:

**Fallback Strategy 1**: If `unifiedLessons` is empty after fetching, populate it from the summary API data:

```typescript
if (!progress.unifiedLessons || progress.unifiedLessons.length === 0) {
  if (courseProgress?.lessonProgress) {
    progress.unifiedLessons = Object.entries(courseProgress.lessonProgress).map(...);
  }
}
```

**Fallback Strategy 2**: If the lessons API call fails entirely, create detailed progress from summary API:

```typescript
catch (err: any) {
  // Create fallback progress from courseProgress.lessonProgress
  const fallbackProgress: CourseProgressDetail = {
    ...courseProgress,
    unifiedLessons: Object.entries(courseProgress.lessonProgress).map(...)
  };
  setDetailedProgress(fallbackProgress);
}
```

## API Endpoints Involved

### Summary API

- **Endpoint**: `/unified-progress/courses/${courseId}/summary`
- **Purpose**: Provides overall course progress and lesson-level progress for started lessons
- **Data Structure**:
  ```json
  {
    "lessonProgress": {
      "lesson-1-1": {
        "completionStatus": "completed",
        "progressPercentage": 100,
        "timeSpent": 117,
        "lastAccessed": "2025-09-30T12:53:58.743Z"
      },
      "lesson-1-2": {
        "completionStatus": "completed",
        ...
      }
    }
  }
  ```

### Lessons API

- **Endpoint**: `/unified-progress/courses/${courseId}/lessons`
- **Purpose**: Provides detailed progress for all lessons (including not_started)
- **Data Structure** (Updated):
  ```json
  {
    "code": 200,
    "status": "success",
    "message": "Success",
    "data": {
      "courseId": "f8082382-6b7b-4684-91b2-8f416f1e0f98",
      "lessons": [
        {
          "lessonSlug": "lesson-1-1",
          "timeSpent": 1,
          "lastAccessed": "2025-09-30T13:53:36.517Z",
          "completionStatus": "in_progress",
          "progressPercentage": 1
        }
      ]
    }
  }
  ```
- **Note**: The API now consistently returns lessons as an **array** (no longer as object)

## Sidebar Locking Logic

The sidebar uses strict sequential locking:

1. **First lesson** of the first module is always unlocked
2. **Subsequent lessons** require the previous lesson to be `completed` (not just `in_progress`)
3. **Module locking**: All lessons in a module must be completed before the next module unlocks

The locking check uses `detailedProgress.unifiedLessons` to find the previous lesson's completion status:

```typescript
const previousLessonProgress = detailedProgress.unifiedLessons.find(
  (l) => l.lessonSlug === previousLesson.slug
);
const isLocked = previousLessonProgress?.completionStatus !== "completed";
```

## Files Modified

1. **`src/services/course-progress-api.ts`**

   - Enhanced `getCourseProgress()` to handle both array and object lesson formats
   - Added comprehensive logging for debugging

2. **`src/app/course-content/_contexts/unified-progress-context.tsx`**
   - Added fallback to populate `unifiedLessons` from summary API if lessons API returns empty
   - Added error handling with fallback to create detailed progress from summary API
   - Added dependency on `courseProgress` in the callback

## Testing

To verify the fix works:

1. **Check Browser Console** for logs:

   - `"📊 Processed lessons array:"` - should show all lessons with their completion status
   - `"🔍 DEBUG LESSON-1-2 LOCKING:"` - should show the previous lesson is completed
   - `"✅ Mapped progress data:"` - should show correct lesson counts

2. **Verify Sidebar Behavior**:

   - Completed lessons should show a green checkmark (no lock icon)
   - Lessons that follow a completed lesson should be unlocked
   - Clicking on a completed lesson should work (even if technically "locked" by sequential rules)

3. **Test API Responses**:
   - Summary API should return lesson progress as expected
   - Lessons API can return either format (array or object)
   - If lessons API fails, fallback should use summary API data

## Benefits

1. **Robust Data Handling**: Works with multiple API response formats
2. **Graceful Degradation**: Falls back to summary API if lessons API fails
3. **Better Debugging**: Comprehensive console logging for troubleshooting
4. **User Experience**: Lessons properly unlock based on actual completion status

## Future Improvements

Consider:

1. Standardizing the API response format (prefer array over object for lessons)
2. Adding unit tests for the data transformation logic
3. Implementing a progress cache to reduce API calls
4. Adding visual indicators for different lesson states (completed, in_progress, locked)
