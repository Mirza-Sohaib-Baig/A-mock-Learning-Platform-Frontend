# Sidebar Sync Diagnostic Guide

## Step 1: Check Console Logs

Open your browser console (F12) and look for these specific logs **in order**:

### A. API Response Logs

Look for these logs that show the API is returning correct data:

```
🔍 Raw API response:
```

**Expected**: Should show the full API response with lesson-1-1 as "completed"

```
✅ Lessons data is an array: 7 lessons
```

**Expected**: Should confirm lessons are in array format

```
📊 Processed lessons array:
```

**Expected**: Should list all 7 lessons with their status. lesson-1-1 should show `status: "completed"`

### B. Progress Context Logs

```
✅ UnifiedProgressProvider - Detailed progress fetched:
```

**Expected**: Should show:

- `unifiedLessonsCount: 7`
- `unifiedLessons` array with lesson-1-1 as completed

### C. Wrapper Component Logs

```
📦 Wrapper - Unified progress data:
```

**Expected**: Should show:

- `hasProgress: true`
- `unifiedLessonsCount: 7`
- `unifiedLessons` array with correct statuses

```
🔄 Wrapper - Progress data updated:
```

**Expected**: Should fire when progress changes, showing the updated lessons

### D. Sidebar Component Logs

```
🔍 Sidebar - Progress Data Check:
```

**Expected**: Should show:

- `hasDetailedProgress: true`
- `unifiedLessonsCount: 7`
- `unifiedLessons` array with lesson-1-1 completed

```
🔍 DEBUG LESSON-1-2 LOCKING:
```

**Expected**: Should show:

- `previousLessonSlug: "lesson-1-1"`
- `previousLessonStatus: "completed"`
- `previousLessonCompleted: true`
- `isLocked: false` ← **THIS IS KEY!**

## Step 2: Identify the Break Point

Based on which logs you see, identify where the data flow breaks:

### Scenario A: API logs show correct data, but Wrapper logs don't

**Problem**: UnifiedProgressContext isn't passing data to wrapper
**Solution**: The context might not be updating. Try refreshing the page.

### Scenario B: Wrapper logs show correct data, but Sidebar logs don't

**Problem**: Data isn't being passed as props to sidebar
**Solution**: React might not be re-rendering. Check if `progress` prop is changing.

### Scenario C: Sidebar logs show correct data, but lesson is still locked

**Problem**: The locking logic has a bug or the manifest lesson slug doesn't match
**Solution**: Check the `🔍 DEBUG LESSON-1-2 LOCKING` log for details.

## Step 3: Manual Refresh Test

If you don't see the logs updating:

1. Open browser console
2. Run this command:

   ```javascript
   // Force refresh all progress
   location.reload();
   ```

3. After page loads, immediately check if the logs show updated data

## Step 4: Check Network Tab

1. Open DevTools → Network tab
2. Filter by "unified-progress"
3. Find the `/unified-progress/courses/{courseId}/lessons` request
4. Click on it and check the Response tab
5. Verify it shows:
   ```json
   {
     "data": {
       "lessons": [
         {
           "lessonSlug": "lesson-1-1",
           "completionStatus": "completed"
         }
       ]
     }
   }
   ```

## Step 5: Report Back

Copy and paste **ALL** the console logs that match the patterns above, especially:

1. `📦 Wrapper - Unified progress data:`
2. `🔍 Sidebar - Progress Data Check:`
3. `🔍 DEBUG LESSON-1-2 LOCKING:`

This will help identify exactly where the data flow is breaking.

## Quick Fix to Try

If the logs show the data is correct but the sidebar isn't updating:

1. Open browser console
2. Clear local storage:

   ```javascript
   localStorage.clear();
   sessionStorage.clear();
   ```

3. Hard refresh (Ctrl+Shift+R or Cmd+Shift+R)

4. Navigate back to the course

## Expected Working State

When everything is working correctly, you should see:

1. ✅ `lesson-1-1` with a green checkmark, no lock
2. ✅ `lesson-1-2` with NO lock icon, clickable (cursor is normal pointer, not cross)
3. ✅ Console shows `isLocked: false` for lesson-1-2

## Still Not Working?

If you've followed all steps and it's still not working, please provide:

1. **Screenshots** of:

   - The console logs (all of them)
   - The Network tab showing the API response
   - The sidebar showing the locked lesson

2. **Console Output**: Copy-paste all logs that start with 📦, 🔍, ✅, 🔄

3. **Browser Info**: Chrome/Firefox/Safari version
4. **Any errors**: Red errors in console
