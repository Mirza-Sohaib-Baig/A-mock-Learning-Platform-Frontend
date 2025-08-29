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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params;
    
    // Find the course by ID
    const course = mockCourses.find(c => c.courseId === courseId);
    
    if (!course) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(course);
  } catch (error) {
    console.error('Error in course detail API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
