import { NextRequest, NextResponse } from 'next/server';

// Mock data for demonstration - replace with actual database queries
const mockCourses = [
  {
    courseId: "1",
    title: "JavaScript Fundamentals",
    description: "Learn the basics of JavaScript programming language",
    imageUrl: "/images/course-js.jpg",
    duration: 120,
    level: "Beginner",
    language: "English",
    deliveryMode: "Online",
    bucketUrl: "https://example.com/course-js",
    githubRepoUrl: "https://github.com/example/js-fundamentals",
    dateCreated: "2024-01-15T00:00:00Z",
    updatedAt: "2024-01-15T00:00:00Z",
    instructor: {
      userId: "instructor-1",
      firstName: "John",
      lastName: "Doe",
      email: "john.doe@example.com"
    },
    isFavorited: false,
    enrollment: {
      enrollmentId: "enrollment-1",
      enrollmentStatus: "active",
      enrollmentDate: "2024-01-20T00:00:00Z",
      progressPercentage: 65
    },
    rating: {
      averageRating: 4.5,
      ratingCount: 128
    },
    popularity: {
      enrollmentCount: 1250
    }
  },
  {
    courseId: "2",
    title: "React Development",
    description: "Build modern web applications with React",
    imageUrl: "/images/course-react.jpg",
    duration: 180,
    level: "Intermediate",
    language: "English",
    deliveryMode: "Online",
    bucketUrl: "https://example.com/course-react",
    githubRepoUrl: "https://github.com/example/react-dev",
    dateCreated: "2024-01-10T00:00:00Z",
    updatedAt: "2024-01-10T00:00:00Z",
    instructor: {
      userId: "instructor-2",
      firstName: "Jane",
      lastName: "Smith",
      email: "jane.smith@example.com"
    },
    isFavorited: true,
    rating: {
      averageRating: 4.8,
      ratingCount: 89
    },
    popularity: {
      enrollmentCount: 890
    }
  },
  {
    courseId: "3",
    title: "Python for Data Science",
    description: "Master Python programming for data analysis and machine learning",
    imageUrl: "/images/course-python.jpg",
    duration: 240,
    level: "Advanced",
    language: "English",
    deliveryMode: "Hybrid",
    bucketUrl: "https://example.com/course-python",
    githubRepoUrl: "https://github.com/example/python-ds",
    dateCreated: "2024-01-05T00:00:00Z",
    updatedAt: "2024-01-05T00:00:00Z",
    instructor: {
      userId: "instructor-3",
      firstName: "Mike",
      lastName: "Johnson",
      email: "mike.johnson@example.com"
    },
    isFavorited: false,
    rating: {
      averageRating: 4.9,
      ratingCount: 156
    },
    popularity: {
      enrollmentCount: 2100
    }
  }
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Extract query parameters
    const tab = searchParams.get('tab') || 'all-available';
    const search = searchParams.get('search') || '';
    const level = searchParams.get('level');
    const language = searchParams.get('language');
    const deliveryMode = searchParams.get('deliveryMode');
    const instructorId = searchParams.get('instructorId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 100);
    const sortBy = searchParams.get('sortBy') || 'dateCreated';
    const sortOrder = searchParams.get('sortOrder') || 'DESC';

    // Filter courses based on tab
    let filteredCourses = [...mockCourses];

    switch (tab) {
      case 'enrolled':
        // Filter to only show enrolled courses
        filteredCourses = filteredCourses.filter(course => course.enrollment);
        break;
      
      case 'favorites':
        // Filter to only show favorited courses
        filteredCourses = filteredCourses.filter(course => course.isFavorited);
        break;
      
      case 'popular':
        // Sort by enrollment count (popularity)
        filteredCourses.sort((a, b) => (b.popularity?.enrollmentCount || 0) - (a.popularity?.enrollmentCount || 0));
        break;
      
      case 'top-rated':
        // Filter to only show courses with ratings and sort by rating
        filteredCourses = filteredCourses.filter(course => course.rating);
        filteredCourses.sort((a, b) => (b.rating?.averageRating || 0) - (a.rating?.averageRating || 0));
        break;
      
      default:
        // 'all-available' - show all courses
        break;
    }

    // Apply search filter
    if (search) {
      filteredCourses = filteredCourses.filter(course =>
        course.title.toLowerCase().includes(search.toLowerCase()) ||
        course.description.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Apply level filter
    if (level) {
      filteredCourses = filteredCourses.filter(course => course.level === level);
    }

    // Apply language filter
    if (language) {
      filteredCourses = filteredCourses.filter(course => course.language === language);
    }

    // Apply delivery mode filter
    if (deliveryMode) {
      filteredCourses = filteredCourses.filter(course => course.deliveryMode === deliveryMode);
    }

    // Apply instructor filter
    if (instructorId) {
      filteredCourses = filteredCourses.filter(course => course.instructor.userId === instructorId);
    }

    // Apply sorting
    filteredCourses.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'title':
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case 'dateCreated':
          aValue = new Date(a.dateCreated).getTime();
          bValue = new Date(b.dateCreated).getTime();
          break;
        case 'duration':
          aValue = a.duration;
          bValue = b.duration;
          break;
        case 'level':
          aValue = a.level;
          bValue = b.level;
          break;
        case 'rating':
          aValue = a.rating?.averageRating || 0;
          bValue = b.rating?.averageRating || 0;
          break;
        case 'popularity':
        case 'enrollmentCount':
          aValue = a.popularity?.enrollmentCount || 0;
          bValue = b.popularity?.enrollmentCount || 0;
          break;
        default:
          aValue = new Date(a.dateCreated).getTime();
          bValue = new Date(b.dateCreated).getTime();
      }

      if (sortOrder === 'ASC') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    // Apply pagination
    const total = filteredCourses.length;
    const totalPages = Math.ceil(total / limit);
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedCourses = filteredCourses.slice(startIndex, endIndex);

    // Calculate pagination info
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    const response = {
      courses: paginatedCourses,
      page,
      limit,
      total,
      totalPages,
      hasNextPage,
      hasPrevPage
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error in learner courses API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
