# Sidebar Real-Time Update Fix

## Problem

The course content sidebar was not updating in real-time when progress changed (e.g., when completing a lesson). Users had to reload the page to see updated completion statuses, locked/unlocked lessons, and checkmarks in the sidebar.

## Root Cause

The sidebar's `processedModules` useMemo was not properly detecting when `detailedProgress` was updated because:

1. **Object Reference Not Changing**: When `fetchDetailedProgress()` was called, it had conditional logic that would skip updates if certain conditions weren't met, keeping the same object reference.
2. **Stale Data**: The sidebar's dependency array wasn't detecting changes in the progress data effectively.
3. **Missing Force Update Mechanism**: There was no reliable way to force the sidebar to re-render when progress was updated.

## Solution

### 1. Added Timestamp to Progress Updates (`unified-progress-context.tsx`)

**Changes:**

- Added `_timestamp` property to `detailedProgress` object to create a new object reference on every update
- Removed conditional logic that was preventing updates
- Always update `detailedProgress` when `fetchDetailedProgress()` is called

```typescript
// Before: Conditional update that could skip changes
if (progress && progress.unifiedLessons && progress.unifiedLessons.length > 0) {
  setDetailedProgress(progress);
} else {
  console.warn("⚠️ Skipping progress update - keeping existing data");
}

// After: Always update with timestamp to ensure new object reference
const updatedProgress = { ...progress, _timestamp: Date.now() };
detailedProgressRef.current = updatedProgress;
setDetailedProgress(updatedProgress);
```

### 2. Added `hierarchicalProgress` to Context Interface

Added `hierarchicalProgress: any | null` to the `UnifiedProgressContextType` interface to maintain compatibility with sidebar code that references it (even though it's currently null).

### 3. Enhanced Sidebar Dependency Detection (`course-content-sidebar.tsx`)

**Changes:**

- Added `detailedProgress?._timestamp` to the useMemo dependency array
- This ensures the sidebar re-computes whenever progress is updated
- Added console log to track when sidebar re-computes

```typescript
}, [
  courseContent,
  activeFileIndex,
  detailedProgress,
  detailedProgress?._timestamp, // ✨ NEW: Watch for timestamp changes
  // ... other dependencies
]);
```

### 4. Explicit Progress Refresh in Content Components

**Reading Component (`reading-content.tsx`):**

- Added explicit call to `refreshDetailedProgress()` after marking lesson as complete
- This ensures the sidebar gets the latest data immediately

```typescript
await markAsCompleted(undefined, undefined, timeSpent);

// Explicitly refresh detailed progress to ensure sidebar updates
console.log("🔄 Explicitly refreshing detailed progress after completion");
await refreshDetailedProgress();
```

**Video Component (`video-content.tsx`):**

- Added explicit call to `refreshDetailedProgress()` after video completion
- Applied to both regular video and MUX video handlers
- Made handlers async to properly await the refresh

```typescript
await markAsCompleted();

// Explicitly refresh detailed progress to ensure sidebar updates
console.log(
  "🔄 Explicitly refreshing detailed progress after video completion"
);
await refreshDetailedProgress();
```

## How It Works

### Flow After Completing a Lesson:

1. **User clicks "Next" or video ends**

   - Reading: `handleNext()` → `markAsCompleted()`
   - Video: `handleVideoEnd()` → `markAsCompleted()`

2. **Progress Update**

   - `markAsCompleted()` → `updateLessonProgress()` in context
   - API call to update progress on backend
   - `refreshDetailedProgress()` is called (both from context and explicitly)

3. **Context Updates**

   - `fetchDetailedProgress()` fetches fresh data
   - Creates new object with timestamp: `{ ...progress, _timestamp: Date.now() }`
   - Calls `setDetailedProgress(updatedProgress)`

4. **Sidebar Detects Change**

   - Sidebar's `processedModules` useMemo dependency array includes `detailedProgress?._timestamp`
   - Timestamp change triggers re-computation
   - Sidebar re-renders with updated completion statuses, locks, and checkmarks

5. **Visual Updates**
   - ✅ Completed lessons show green checkmarks
   - 🔓 Next lessons become unlocked
   - 🔒 Future lessons remain locked
   - All updates happen **without page reload**

## Key Changes Summary

| File                           | Change                                    | Purpose                    |
| ------------------------------ | ----------------------------------------- | -------------------------- |
| `unified-progress-context.tsx` | Add `_timestamp` to progress updates      | Force new object reference |
| `unified-progress-context.tsx` | Remove conditional update logic           | Always update progress     |
| `unified-progress-context.tsx` | Add `hierarchicalProgress` to interface   | Sidebar compatibility      |
| `course-content-sidebar.tsx`   | Add `_timestamp` to dependencies          | Detect progress changes    |
| `reading-content.tsx`          | Explicit `refreshDetailedProgress()` call | Ensure immediate update    |
| `video-content.tsx`            | Explicit `refreshDetailedProgress()` call | Ensure immediate update    |
| `video-content.tsx`            | Make video handlers async                 | Allow await on refresh     |

## Testing

### To verify the fix works:

1. **Open course content page**
2. **Complete a lesson** (reading or video)
3. **Check sidebar immediately** - should update without reload:
   - Completed lesson shows ✅ green checkmark
   - Next lesson becomes unlocked (no 🔒 lock icon)
   - Module shows checkmark if all lessons completed

### Console Logs to Watch:

- `🔄 Sidebar - Re-computing processedModules with timestamp: [timestamp]` - Sidebar is updating
- `✅ Detailed progress state updated successfully with timestamp: [timestamp]` - Context updated
- `🔄 Explicitly refreshing detailed progress after completion` - Component triggered refresh

## Benefits

1. **Real-Time Updates**: Sidebar updates immediately without page reload
2. **Better UX**: Users see progress reflected instantly
3. **Reliable Detection**: Timestamp ensures React always detects changes
4. **Explicit Control**: Manual refresh calls ensure updates happen when needed
5. **Debugging**: Console logs help track update flow

## Technical Notes

### Why Timestamp Instead of Key?

Initially considered adding a `key` prop to force sidebar re-mount, but this would:

- ❌ Reset expanded/collapsed state of modules and lessons
- ❌ Lose scroll position
- ❌ Create jarring UX with full re-mount

Using timestamp in the object:

- ✅ Keeps component state (expanded/collapsed)
- ✅ Only re-computes the affected useMemo
- ✅ Smooth update without visual disruption

### Double Refresh Strategy

The fix uses both:

1. **Automatic refresh**: Context's `updateLessonProgress()` calls `refreshDetailedProgress()`
2. **Explicit refresh**: Components call `refreshDetailedProgress()` after completion

This redundancy ensures updates happen even if one mechanism fails.

## Future Improvements

Consider:

1. Using React Query's cache invalidation for automatic updates
2. WebSocket-based real-time progress updates
3. Optimistic UI updates (show changes before API confirms)
4. Throttle/debounce progress updates to reduce API calls
5. Add loading state in sidebar during progress updates

## Related Files

- `src/app/course-content/_contexts/unified-progress-context.tsx`
- `src/app/course-content/_components/course-content-sidebar.tsx`
- `src/app/course-content/_components/reading-content.tsx`
- `src/app/course-content/_components/video-content.tsx`
- `src/app/course-content/_components/course-content-page-wrapper.tsx`
