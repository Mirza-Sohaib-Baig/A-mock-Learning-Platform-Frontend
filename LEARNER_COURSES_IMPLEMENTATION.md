# Learner Courses Implementation

This document describes the implementation of the enhanced Learner Courses API and frontend integration for the Stellar LMS frontend.

## Overview

The learner courses system has been implemented with a tab-based filtering approach that provides five main views:
- **All Available Courses** - Shows all published courses
- **Enrolled Courses** - Shows only courses the user is enrolled in
- **Popular Courses** - Shows courses sorted by enrollment count
- **Top Rated** - Shows courses sorted by average rating
- **Favorites** - Shows only courses favorited by the user

## API Endpoints

### Main Courses Endpoint
- **GET** `/api/learner/courses` - Main endpoint with tab-based filtering
- **GET** `/api/learner/courses/stats` - Course statistics
- **GET** `/api/learner/courses/[courseId]` - Single course details
- **POST** `/api/learner/courses/[courseId]/favorite` - Toggle favorite status
- **GET** `/api/learner/courses/[courseId]/favorite/status` - Get favorite status

### Query Parameters
- `tab` - Course view type (`all-available`, `enrolled`, `popular`, `top-rated`, `favorites`)
- `search` - Search term for course title/description
- `level` - Course level filter
- `language` - Course language filter
- `deliveryMode` - Course delivery mode
- `page` - Page number for pagination
- `limit` - Items per page (max 100)
- `sortBy` - Sort field
- `sortOrder` - Sort order (ASC/DESC)

## Frontend Components

### 1. Tab Management (`use-tab-management.ts`)
- Manages the active tab state
- Provides tab configuration with API values
- Handles search functionality

### 2. Course Management (`use-course-management.ts`)
- Fetches courses based on active tab
- Handles favorite toggling
- Transforms API data to display format

### 3. Course Grid (`course-grid.tsx`)
- Displays courses in a responsive grid
- Passes active tab to course cards
- Handles loading and error states

### 4. Course Card (`course-card.tsx`)
- Displays individual course information
- Shows tab-specific content (enrollment progress, ratings, popularity)
- Handles favorite toggling

### 5. Empty State (`empty-state.tsx`)
- Shows appropriate messages for different tab states
- Handles courses, favorites, enrolled, and search variants

## Data Flow

1. **User selects a tab** → `useTabManagement` updates active tab
2. **Tab change triggers API call** → `useCourseManagement` fetches data with new tab parameter
3. **API returns filtered data** → Data is transformed and stored in state
4. **UI updates** → Course grid displays tab-specific information
5. **User interactions** → Favorite toggling, search, etc. trigger new API calls

## Key Features

### Tab-Specific Display
- **Enrolled Courses**: Shows progress bars and enrollment dates
- **Top Rated**: Displays rating information prominently
- **Popular Courses**: Shows enrollment counts
- **Favorites**: Indicates favorite status

### Search and Filtering
- Real-time search across course titles and descriptions
- Filter by level, language, and delivery mode
- Pagination support for large datasets

### Responsive Design
- Mobile-first approach
- Adaptive grid layout
- Touch-friendly interactions

## Mock Data

The current implementation uses mock data for demonstration purposes. The mock data includes:
- 3 sample courses with realistic information
- Tab-specific data (enrollments, ratings, popularity)
- Proper API response structure

## Integration Points

### Authentication
- All API endpoints require authentication (JWT tokens)
- User-specific data (enrollments, favorites) is filtered by user ID

### State Management
- Uses React Query for server state management
- Optimistic updates for better UX
- Automatic cache invalidation

### Error Handling
- Comprehensive error states
- User-friendly error messages
- Retry mechanisms

## Future Enhancements

### Backend Integration
- Replace mock data with actual database queries
- Implement proper user authentication
- Add real-time updates for course data

### Additional Features
- Course enrollment functionality
- Progress tracking
- Course recommendations
- Social features (reviews, comments)

### Performance Optimizations
- Implement infinite scroll
- Add course image caching
- Optimize API response times

## Testing

### Manual Testing
1. Navigate to `/courses` in the learner dashboard
2. Test tab switching between all available views
3. Verify search functionality works across tabs
4. Test favorite toggling
5. Check responsive design on different screen sizes

### API Testing
1. Test all endpoints with different parameters
2. Verify tab filtering works correctly
3. Check pagination functionality
4. Test error handling

## Deployment Notes

### Environment Variables
- Ensure proper CORS configuration
- Set up authentication middleware
- Configure database connections

### Database Schema
- Courses table with all required fields
- User-course relationships for enrollments
- Favorite course mappings
- Rating and review systems

## Troubleshooting

### Common Issues
1. **Empty results**: Check if the tab parameter is correct
2. **Authentication errors**: Verify JWT token validity
3. **Loading states**: Check API response times
4. **Favorite toggling**: Ensure proper cache invalidation

### Debug Information
- Check browser console for API errors
- Verify API endpoint responses
- Monitor network requests in dev tools

## Conclusion

The learner courses implementation provides a robust, user-friendly interface for course discovery and management. The tab-based approach simplifies navigation while providing rich functionality for different course views. The system is designed to be easily extensible for future enhancements and integrates seamlessly with the existing LMS architecture.
