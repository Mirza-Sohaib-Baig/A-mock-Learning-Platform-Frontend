# Backend: Course Progress Reset Endpoint

## Request from Frontend

The frontend has a **TESTING ONLY** button to reset course progress. Currently, it falls back to resetting lessons individually, but a dedicated endpoint would be more efficient.

## Required Endpoint

**DELETE** `/unified-progress/courses/:courseId/reset`

### Purpose
Reset all progress for a specific course for the current authenticated user.

### Behavior
- Delete or reset all progress records for the course
- Should reset:
  - All lesson progress to `not_started`
  - All progress percentages to `0`
  - All time spent to `0`
  - Clear completion timestamps
  - Reset hierarchical progress data

### Response
- **200 OK**: Success
  ```json
  {
    "success": true,
    "message": "Course progress reset successfully"
  }
  ```

### Security
- Should only allow users to reset their own progress
- Verify `courseId` exists and user has access
- Consider adding admin-only flag if needed for production

### Current Fallback
If this endpoint doesn't exist (404), the frontend will:
1. Get all lessons from the course manifest
2. Call `PUT /unified-progress/lessons/update` for each lesson individually
3. Set each lesson to `not_started` with 0% progress

This works but is less efficient than a single DELETE call.

## Implementation Notes

- This is a **testing/debugging feature** - consider restricting to development/staging environments
- The frontend button is clearly marked as "TEST" to indicate it's not for production use
- If implementing, ensure it doesn't affect other users' progress or course data


