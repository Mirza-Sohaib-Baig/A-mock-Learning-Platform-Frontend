# Exam Duplicate Functionality Implementation

## Overview

This document describes the implementation of the exam duplicate functionality with a proper confirmation dialog, similar to the delete functionality pattern.

## Features Implemented

### 1. Duplicate Confirmation Dialog

**File:** `src/app/(dashboard)/exams/_components/duplicate-exam-dialog.tsx`

A reusable confirmation dialog component that:
- Shows a copy icon and clear messaging
- Displays the exam title in the confirmation message
- Has proper loading states with spinner
- Uses consistent styling with the delete dialog
- Prevents accidental duplications

```typescript
interface DuplicateExamDialogProps {
  exam: Exam | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isLoading?: boolean;
}
```

### 2. Enhanced Exam Listing Page

**File:** `src/app/(dashboard)/exams/page.tsx`

Updated to use the new duplicate confirmation dialog:
- Added state management for duplicate dialog open/close
- Improved error handling
- Better user experience with loading states
- Consistent pattern with delete functionality

**Key Changes:**
```typescript
// Before: Direct API call
const handleDuplicate = async (exam: Exam) => {
  try {
    await duplicateExamMutation.mutateAsync(exam.id);
  } catch (error) {
    console.error("Failed to duplicate exam:", error);
  }
};

// After: Proper confirmation dialog
const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);
const [examToDuplicate, setExamToDuplicate] = useState<Exam | null>(null);

const handleDuplicate = (exam: Exam) => {
  setExamToDuplicate(exam);
  setDuplicateDialogOpen(true);
};

const handleDuplicateConfirm = async () => {
  if (examToDuplicate) {
    try {
      await duplicateExamMutation.mutateAsync(examToDuplicate.id);
      setDuplicateDialogOpen(false);
      setExamToDuplicate(null);
    } catch (error) {
      // Error handling
    }
  }
};
```

### 3. Improved Exam Card Component

**File:** `src/app/(dashboard)/exams/_components/exam-card.tsx`

Enhanced with:
- Loading state for duplicate button
- Disabled state for all buttons during duplicate operation
- Visual feedback with spinner animation
- Better accessibility and user experience

```typescript
interface ExamCardProps {
  exam: Exam;
  onEdit?: (exam: Exam) => void;
  onDuplicate?: (exam: Exam) => void;
  onDelete?: (exam: Exam) => void;
  isDeleting?: boolean;
  isDuplicating?: boolean; // New prop for loading state
}
```

### 4. Enhanced Error Handling

**File:** `src/hooks/use-exams.ts`

Improved error handling with specific error messages:
- Authentication errors (401/403)
- Not found errors (404)
- Conflict errors (409) - for exams in invalid state
- Validation errors (422) - for configuration issues
- Generic error fallback

```typescript
onError: (error: any) => {
  console.error("Failed to duplicate exam:", error);
  
  if (error?.response?.status === 401 || error?.response?.status === 403) {
    toast.error("Authentication failed. Please sign in again.");
  } else if (error?.response?.status === 404) {
    toast.error("Exam not found. It may have been deleted.");
  } else if (error?.response?.status === 409) {
    toast.error("Cannot duplicate exam. It may be in an invalid state.");
  } else if (error?.response?.status === 422) {
    toast.error("Cannot duplicate exam. Please check the exam configuration.");
  } else {
    toast.error(error?.response?.data?.message || "Failed to duplicate exam. Please try again.");
  }
}
```

## API Integration

### Duplicate Exam Endpoint

**Endpoint:** `POST /api/exams/:examId/duplicate`
**Authorization:** `Bearer YOUR_JWT_TOKEN`
**Content-Type:** `application/json`

**Implementation:** `src/services/exams-api.ts`
```typescript
static async duplicateExam(examId: string): Promise<ApiResponse<ExamApiResponse>> {
  const response = await httpClient.post(`/exams/${examId}/duplicate`);
  return response.data;
}
```

## User Experience Flow

1. **User clicks Duplicate button** on an exam card
2. **Confirmation dialog opens** with exam title and explanation
3. **User confirms duplication** by clicking "Duplicate Exam"
4. **Loading state shows** with spinner and "Duplicating..." text
5. **API call is made** to duplicate the exam
6. **Success/Error feedback** is shown via toast notification
7. **Dialog closes** and exam list refreshes on success
8. **Error handling** keeps dialog open if duplication fails

## What Gets Duplicated

The duplicate functionality creates a copy of the exam with:
- All exam settings and configurations
- Questions and answer options
- Rubrics and grading criteria
- Problem definitions and requirements
- Duration, passing scores, and other metadata

**Note:** The duplicated exam will typically:
- Have a new ID
- Be in "draft" status
- Have "(Copy)" appended to the title
- Maintain all original content and settings

## Error Scenarios Handled

1. **Authentication Errors (401/403)**
   - Shows "Authentication failed" message
   - User is redirected to signin page

2. **Not Found Errors (404)**
   - Shows "Exam not found" message
   - Suggests exam may have been deleted

3. **Conflict Errors (409)**
   - Shows "Cannot duplicate exam" message
   - Explains exam may be in invalid state

4. **Validation Errors (422)**
   - Shows configuration error message
   - Suggests checking exam configuration

5. **Network/Server Errors**
   - Shows generic error message
   - Logs detailed error for debugging

## Benefits

1. **Better UX**: Professional confirmation dialog instead of direct action
2. **Consistent Design**: Matches the delete functionality pattern
3. **Error Prevention**: Clear messaging prevents accidental duplications
4. **Loading States**: Visual feedback during operations
5. **Accessibility**: Proper ARIA labels and keyboard navigation
6. **Error Handling**: Comprehensive error scenarios covered
7. **Maintainability**: Reusable component and clean code structure

## Testing Recommendations

1. **Test Duplicate Flow**: Verify confirmation dialog appears and works correctly
2. **Test Loading States**: Ensure buttons are disabled and spinner shows during duplication
3. **Test Error Scenarios**: Test with various error responses (401, 404, 409, 422, 500)
4. **Test Accessibility**: Verify keyboard navigation and screen reader compatibility
5. **Test Edge Cases**: Test with network failures and slow connections
6. **Test UI States**: Verify dialog closes properly on success and stays open on error
7. **Test Data Integrity**: Verify duplicated exam contains all original data
8. **Test Status Changes**: Verify duplicated exam is in correct status (draft)

## Future Enhancements

1. **Custom Duplicate Options**: Allow users to choose what to duplicate
2. **Bulk Duplicate**: Add support for duplicating multiple exams at once
3. **Duplicate Templates**: Create exam templates for quick duplication
4. **Duplicate History**: Track and display duplication history
5. **Advanced Permissions**: Role-based duplicate permissions
6. **Duplicate Preview**: Show preview of what will be duplicated
7. **Smart Naming**: Auto-generate better names for duplicated exams 