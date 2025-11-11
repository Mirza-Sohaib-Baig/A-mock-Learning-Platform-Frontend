# Pre-Assessment Booking Backend Specification

## Problem Statement

Pre-assessments should be available for learners to take **anytime without requiring timeslots**. Currently, the booking creation endpoint (`POST /exams/bookings`) requires a `timeslotId`, which prevents pre-assessments from being started when no timeslots are configured.

## Current Behavior

- The `POST /exams/bookings` endpoint requires `timeslotId` to be a valid UUID
- Pre-assessments cannot be started without timeslots
- Frontend attempts to create bookings with empty `timeslotId` for pre-assessments, but backend rejects them

## Required Changes

### 1. Modify Booking Creation Endpoint

**Endpoint:** `POST /exams/bookings`

**Change Required:**
- Allow `timeslotId` to be **optional/null/empty** when the exam being booked is a pre-assessment
- For pre-assessments (`examCategory === "pre_assessment"`), create the booking without requiring a timeslot
- For regular exams, continue to require `timeslotId` as before

### 2. Implementation Details

**Request Body Structure:**
```typescript
{
  courseId: string;        // Required
  timeslotId: string;      // Required for regular exams, optional for pre-assessments
  examId?: string;        // Optional
}
```

**Validation Logic:**
1. When `examId` is provided, fetch the exam to check its `examCategory`
2. If `examCategory === "pre_assessment"`:
   - Allow `timeslotId` to be null, empty, or undefined
   - Create booking without a timeslot association
   - Set booking status to "confirmed" (or appropriate status for immediate access)
3. If `examCategory` is anything else (regular exam):
   - Require `timeslotId` to be a valid UUID (existing validation)
   - Continue with existing booking creation logic

**Database Considerations:**
- The `timeslotId` field in the bookings table should allow NULL for pre-assessment bookings
- Ensure foreign key constraints allow NULL for `timeslotId` when applicable

### 3. Code Example (Pseudocode)

```typescript
// In your booking creation controller/service

async createBooking(bookingData: {
  courseId: string;
  timeslotId: string;
  examId?: string;
}) {
  let examCategory: string | null = null;
  
  // If examId is provided, fetch exam to check category
  if (bookingData.examId) {
    const exam = await Exam.findById(bookingData.examId);
    examCategory = exam?.examCategory;
  }
  
  // For pre-assessments, timeslotId is optional
  const isPreAssessment = examCategory === "pre_assessment";
  
  if (!isPreAssessment) {
    // Regular exams require timeslotId
    if (!bookingData.timeslotId || !isValidUUID(bookingData.timeslotId)) {
      throw new BadRequestError("timeslotId is required and must be a valid UUID");
    }
    
    // Validate timeslot exists and is available
    const timeslot = await Timeslot.findById(bookingData.timeslotId);
    if (!timeslot || timeslot.status !== "available") {
      throw new BadRequestError("Timeslot is not available");
    }
  }
  
  // Create booking
  const booking = await Booking.create({
    userId: currentUser.id,
    courseId: bookingData.courseId,
    examId: bookingData.examId,
    timeslotId: isPreAssessment ? null : bookingData.timeslotId, // NULL for pre-assessments
    status: "confirmed", // Pre-assessments should be immediately available
    // ... other fields
  });
  
  return booking;
}
```

### 4. Database Migration (if needed)

If your database schema doesn't allow NULL for `timeslotId`:

```sql
-- Example migration (adjust for your database)
ALTER TABLE exam_bookings 
ALTER COLUMN timeslot_id DROP NOT NULL;

-- Or if you need to keep existing bookings valid:
ALTER TABLE exam_bookings 
MODIFY COLUMN timeslot_id VARCHAR(36) NULL;
```

### 5. API Response

The response should remain the same structure:

```json
{
  "code": 200,
  "status": "success",
  "message": "Booking created successfully",
  "data": {
    "id": "booking-uuid",
    "userId": "user-uuid",
    "courseId": "course-uuid",
    "examId": "exam-uuid",
    "timeslotId": null,  // NULL for pre-assessments
    "status": "confirmed",
    "createdAt": "2025-01-20T10:00:00Z",
    "updatedAt": "2025-01-20T10:00:00Z"
  }
}
```

### 6. Error Handling

**For Pre-Assessments:**
- If `timeslotId` is empty/null/undefined → **Allow it** (this is the new behavior)
- If `courseId` is missing → Return 400 Bad Request
- If `examId` is provided but exam doesn't exist → Return 404 Not Found
- If user is not enrolled in the course → Return 403 Forbidden

**For Regular Exams:**
- If `timeslotId` is missing/invalid → Return 400 Bad Request (existing behavior)
- All other validations remain the same

### 7. Testing Requirements

**Test Cases to Verify:**

1. ✅ **Pre-assessment without timeslot:**
   - Request: `POST /exams/bookings` with `{ courseId: "...", examId: "pre-assessment-id", timeslotId: "" }`
   - Expected: Booking created successfully with `timeslotId: null`

2. ✅ **Pre-assessment with null timeslot:**
   - Request: `POST /exams/bookings` with `{ courseId: "...", examId: "pre-assessment-id", timeslotId: null }`
   - Expected: Booking created successfully with `timeslotId: null`

3. ✅ **Pre-assessment without timeslotId field:**
   - Request: `POST /exams/bookings` with `{ courseId: "...", examId: "pre-assessment-id" }`
   - Expected: Booking created successfully with `timeslotId: null`

4. ✅ **Regular exam without timeslot (should fail):**
   - Request: `POST /exams/bookings` with `{ courseId: "...", examId: "regular-exam-id", timeslotId: "" }`
   - Expected: 400 Bad Request - "timeslotId is required"

5. ✅ **Regular exam with valid timeslot (existing behavior):**
   - Request: `POST /exams/bookings` with `{ courseId: "...", examId: "regular-exam-id", timeslotId: "valid-uuid" }`
   - Expected: Booking created successfully (existing behavior maintained)

### 8. Additional Considerations

- **Booking Status:** Pre-assessment bookings should be set to "confirmed" status immediately since they don't require scheduling
- **Start Exam Endpoint:** The `POST /exams/attempt/start` endpoint should work with bookings that have `timeslotId: null` for pre-assessments
- **Backward Compatibility:** Ensure existing bookings with timeslots continue to work normally

### 9. Frontend Integration

The frontend is already prepared for this change. It will:
- Send requests with empty `timeslotId` for pre-assessments
- Handle the booking creation response
- Start the exam using the created booking

**No frontend changes needed** - just backend support for optional `timeslotId` for pre-assessments.

---

## Summary

**What to change:**
- Make `timeslotId` optional in `POST /exams/bookings` when booking a pre-assessment
- Allow `timeslotId` to be null/empty for pre-assessment bookings
- Ensure database schema supports NULL `timeslotId`
- Maintain existing validation for regular exams

**Priority:** High - This is blocking pre-assessment functionality

**Estimated Impact:** Low risk - Only affects pre-assessments, regular exams unchanged



