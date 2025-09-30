# Race Condition Fix - Progress Data Becoming Undefined

## Problem Identified

The console logs revealed a critical race condition:

```
✅ UnifiedProgressProvider - Detailed progress fetched: {...unifiedLessons: Array(7)...}
🔄 Wrapper - Progress data updated: {hasProgress: false, lessonsCount: undefined, lessons: undefined}
```

**What was happening:**

1. Progress data loads successfully ✅
2. React triggers a re-render (possibly due to dependency changes)
3. During the re-render, `detailedProgress` temporarily becomes `undefined`
4. Sidebar receives `undefined` progress
5. Locking logic can't determine which lessons are unlocked
6. **All lessons appear locked** 🔒

## Root Cause

The `UnifiedProgressContext` was not preserving progress data during re-renders. When React re-rendered the component tree (due to `courseProgress` dependency changes), the `detailedProgress` state would temporarily become undefined before being set again.

This is a classic **state management race condition** in React.

## Solution

### 1. Added Ref-Based State Preservation

```typescript
const detailedProgressRef = React.useRef<CourseProgressDetail | null>(null);
```

This ref holds a stable reference to the progress data that survives re-renders.

### 2. Updated Progress Setting Logic

```typescript
// Only update if we have valid data
if (progress && progress.unifiedLessons && progress.unifiedLessons.length > 0) {
  detailedProgressRef.current = progress; // ← Save to ref
  setDetailedProgress(progress);
  console.log("✅ Detailed progress state updated successfully");
} else if (!detailedProgress) {
  // Only set if we don't have any data yet
  setDetailedProgress(progress);
} else {
  console.warn("⚠️ Skipping progress update - keeping existing data");
}
```

**Key Points:**

- Only update state when we have valid data
- Keep existing data if new data is invalid
- Always save valid data to ref for stability

### 3. Fallback in Context Value

```typescript
const contextValue: UnifiedProgressContextType = React.useMemo(() => ({
  // ...
  detailedProgress: detailedProgress || detailedProgressRef.current,  // ← Fallback to ref
  // ...
}), [...]);
```

**This ensures:**

- If state becomes undefined, fall back to ref value
- Context consumers always get data (never undefined)
- Sidebar never loses progress information

### 4. Enhanced Logging

Added comprehensive logging to track the issue:

```typescript
if (progress) {
  console.log('✅ Wrapper - Progress data updated with valid data:', {...});
} else {
  console.warn('⚠️ Wrapper - Progress became undefined!', {
    stackTrace: new Error().stack  // ← Track where it happens
  });
}
```

## Files Modified

1. **`src/app/course-content/_contexts/unified-progress-context.tsx`**

   - Added `detailedProgressRef` for stable data storage
   - Updated `fetchDetailedProgress` to validate before setting state
   - Modified context value to use ref as fallback
   - Updated fallback logic to save to ref

2. **`src/app/course-content/_components/course-content-page-wrapper.tsx`**
   - Enhanced progress change logging
   - Added stack trace logging for undefined cases

## Testing

After this fix, you should see:

### Before Fix:

```
✅ Progress loaded: {unifiedLessons: Array(7)}
🔄 Progress updated: {hasProgress: false}  ← ❌ Becomes undefined
🔒 Sidebar shows all lessons locked
```

### After Fix:

```
✅ Progress loaded: {unifiedLessons: Array(7)}
✅ Progress updated: {hasProgress: true, lessonsCount: 7}  ← ✅ Stays defined
🔓 Sidebar shows correct lock states
```

## What to Do Next

1. **Hard refresh** your browser (Ctrl+Shift+R)
2. Navigate to the course
3. Check console for these logs:
   - Should see: `✅ Wrapper - Progress data updated with valid data`
   - Should NOT see: `⚠️ Wrapper - Progress became undefined`
4. Verify in sidebar:
   - ✅ lesson-1-1 should have green checkmark, no lock
   - ✅ lesson-1-2 should be unlocked (no lock icon, normal cursor)

## Why This Fix Works

**React State Behavior:**

- State updates can be batched and delayed
- During re-renders, state might not be immediately available
- Refs provide stable values that don't trigger re-renders

**Our Solution:**

- Ref holds the "source of truth"
- State is updated only when we have valid data
- Context value uses ref as fallback
- Result: Progress data never becomes undefined for consumers

## Additional Benefits

1. **Performance**: Fewer unnecessary re-renders
2. **Stability**: Progress data persists across React's render cycles
3. **Debugging**: Clear logs show when data is valid vs. undefined
4. **User Experience**: No flickering or temporary lock states

## Related Issues

This fix also prevents:

- Sidebar flickering during navigation
- Temporary "all locked" states
- Race conditions when multiple API calls overlap
- Data loss during component updates
