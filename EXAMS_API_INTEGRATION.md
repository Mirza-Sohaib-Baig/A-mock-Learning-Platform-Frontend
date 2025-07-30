# Exams API Integration

## Overview
This document describes the integration of the exams listing page with the backend API, including both listing and editing functionality.

## API Endpoints
- **GET** `/api/exams` - Fetch exams with pagination, search, and filtering
- **GET** `/api/exams/practicum/{examId}` - Fetch specific exam details
- **GET** `/api/exams/practicum/{examId}/complete` - Fetch complete exam data for editing
- **PATCH** `/api/exams/practicum/{examId}/details` - Update exam details
- **PATCH** `/api/exams/practicum/{examId}/problem` - Update exam problem
- **PATCH** `/api/exams/practicum/{examId}/rubric` - Update exam rubric
- **POST** `/api/exams/practicum/{examId}/publish` - Publish exam
- **DELETE** `/api/exams/{examId}` - Delete exam
- **POST** `/api/exams/{examId}/duplicate` - Duplicate exam

## Features Implemented

### 1. Data Fetching
- ✅ React Query integration for efficient data fetching and caching
- ✅ Automatic refetching and cache invalidation
- ✅ Loading states with skeleton components
- ✅ Error handling with retry functionality

### 2. Search & Filtering
- ✅ **Search**: Real-time search across exam titles and descriptions
- ✅ **Exam Type Filter**: practicum, proctored, practice_assignment
- ✅ **Exam Category Filter**: final, midterm, quiz, assignment, practical, project, homework
- ✅ **Status Filter**: draft, published, scheduled, archived
- ✅ **Clear Filters**: One-click filter reset

### 3. Pagination
- ✅ Page-based pagination with configurable limit (default: 10)
- ✅ Previous/Next navigation
- ✅ Page count display
- ✅ Results count display

### 4. Actions
- ✅ **Edit**: Navigate to exam edit page with pre-populated data
- ✅ **Duplicate**: Create a copy of an exam
- ✅ **Delete**: Remove exam with confirmation
- ✅ **Create**: Navigate to exam creation page

### 5. Edit Functionality
- ✅ **Exam Details Tab**: Edit basic exam information
- ✅ **Assessment Tab**: Edit problem content with rich text editor
- ✅ **Rubrics Tab**: Edit grading rubric with rich text editor
- ✅ **Preview Tab**: Review all changes before publishing
- ✅ **Data Persistence**: All changes are saved to the backend
- ✅ **Loading States**: Proper loading indicators during API calls
- ✅ **Error Handling**: User-friendly error messages

### 6. UI Components
- ✅ **Exam Cards**: Display exam information with status badges
- ✅ **Loading Skeletons**: Realistic loading states
- ✅ **Error States**: User-friendly error messages
- ✅ **Empty States**: Helpful messages when no exams found
- ✅ **Status Badges**: Color-coded status indicators

## URL Structure

### Creation
- `/exams/practicum` - Create new practicum exam
- `/exams/proctored` - Create new proctored exam
- `/exams/practice_assignment` - Create new practice assignment

### Editing
- `/exams/practicum/{examId}` - Edit existing practicum exam
- `/exams/proctored/{examId}` - Edit existing proctored exam
- `/exams/practice_assignment/{examId}` - Edit existing practice assignment

## API Response Structure

```typescript
{
  "code": 200,
  "status": "success",
  "message": "Exams retrieved successfully",
  "data": {
    "items": [
      {
        "examId": "uuid",
        "title": "CS101 Midterm Examination",
        "description": "Introduction to Computer Science (CS101)",
        "examType": "practicum",
        "examCategory": "midterm",
        "duration": 120,
        "examScore": 100,
        "passingScore": 40,
        "examDate": "2025-03-10T10:10:00.000Z",
        "maxAttempts": 1,
        "status": "published",
        "instructorId": "uuid",
        "courseId": "uuid",
        "isActive": true,
        "createdAt": "2025-01-15T10:00:00Z",
        "updatedAt": "2025-01-15T10:00:00Z"
      }
    ],
    "total": 45,
    "page": 1,
    "limit": 10
  }
}
```

## Query Parameters

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `page` | number | Page number (default: 1) | `?page=2` |
| `limit` | number | Items per page (default: 10) | `?limit=20` |
| `search` | string | Search in title and description | `?search=CS101` |
| `examType` | string | Filter by exam type | `?examType=practicum` |
| `examCategory` | string | Filter by category | `?examCategory=midterm` |
| `status` | string | Filter by status | `?status=published` |
| `courseId` | string | Filter by course ID | `?courseId=uuid` |
| `instructorId` | string | Filter by instructor ID | `?instructorId=uuid` |

## Files Modified/Created

### New Files
- `src/services/exams-api.ts` - API service for exams
- `src/hooks/use-exams.ts` - React Query hooks for exams
- `src/app/(dashboard)/exams/_components/exam-status-badge.tsx` - Status badge component
- `src/app/(dashboard)/exams/[type]/[id]/page.tsx` - Edit exam page

### Modified Files
- `src/app/(dashboard)/exams/page.tsx` - Main exams listing page
- `src/app/(dashboard)/exams/_components/exam-card.tsx` - Exam card component
- `src/types/exam.ts` - Updated exam types and conversion functions
- `src/types/exam-type.ts` - Updated exam type enum

## Testing

### Manual Testing Checklist
- [ ] Load exams page and verify data displays
- [ ] Test search functionality with various terms
- [ ] Test all filter combinations
- [ ] Test pagination navigation
- [ ] Test edit, duplicate, and delete actions
- [ ] Test error states (network errors)
- [ ] Test loading states
- [ ] Test empty states
- [ ] Test clear filters functionality
- [ ] **Edit Functionality Tests:**
  - [ ] Click edit button on an exam
  - [ ] Verify exam data is pre-populated in all tabs
  - [ ] Test editing exam details and saving
  - [ ] Test editing assessment content and saving
  - [ ] Test editing rubric content and saving
  - [ ] Test navigation between tabs
  - [ ] Test publishing edited exam
  - [ ] Verify changes are reflected in the listing

### API Testing
```bash
# Basic request
curl "http://localhost:3000/api/exams"

# With search
curl "http://localhost:3000/api/exams?search=CS101"

# With filters
curl "http://localhost:3000/api/exams?examType=practicum&examCategory=midterm&status=published"

# With pagination
curl "http://localhost:3000/api/exams?page=2&limit=5"

# Get specific exam for editing
curl "http://localhost:3000/api/exams/practicum/{examId}"

# Get complete exam data
curl "http://localhost:3000/api/exams/practicum/{examId}/complete"
```

## Error Handling

### Network Errors
- Display user-friendly error message
- Provide retry button
- Log detailed error for debugging

### API Errors
- Handle 4xx and 5xx status codes
- Display appropriate error messages
- Maintain UI state during errors

### Loading States
- Show skeleton loading during initial load
- Disable actions during mutations
- Provide visual feedback for all async operations

## Performance Optimizations

### React Query
- 5-minute stale time for exam data
- 10-minute garbage collection time
- Automatic background refetching
- Optimistic updates for mutations

### UI Optimizations
- Debounced search (500ms delay)
- Skeleton loading for better perceived performance
- Efficient re-renders with proper key props

## Future Enhancements

### Potential Improvements
- [ ] Advanced filtering with date ranges
- [ ] Bulk actions (delete multiple, duplicate multiple)
- [ ] Export functionality (CSV, PDF)
- [ ] Sorting options (by date, title, status)
- [ ] Real-time updates with WebSocket
- [ ] Offline support with service workers
- [ ] Advanced search with filters
- [ ] Exam templates and quick creation
- [ ] **Edit Enhancements:**
  - [ ] Auto-save functionality
  - [ ] Version history
  - [ ] Collaborative editing
  - [ ] Rich text editor improvements
  - [ ] File upload support

### API Enhancements
- [ ] Add sorting parameters
- [ ] Add date range filtering
- [ ] Add bulk operations endpoints
- [ ] Add export endpoints
- [ ] Add real-time notifications
- [ ] Add version control endpoints 