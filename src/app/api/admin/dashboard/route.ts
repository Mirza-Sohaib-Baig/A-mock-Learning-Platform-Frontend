import { NextRequest, NextResponse } from "next/server";

// Mock admin dashboard data
const mockDashboardData = {
  metrics: {
    totalUsers: 2847,
    totalRevenue: 75400,
    totalSales: 2020,
    averageRevenuePerUser: 42.75,
    revenueByMembership: 12400,
    churnRate: 7.2,
  },
  coursePopularity: [
    {
      courseId: "1",
      courseName: "Advanced JavaScript",
      enrollmentCount: 450,
      revenue: 13500,
      rating: 4.8,
    },
    {
      courseId: "2",
      courseName: "React Fundamentals",
      enrollmentCount: 380,
      revenue: 11400,
      rating: 4.7,
    },
    {
      courseId: "3",
      courseName: "Node.js Backend Development",
      enrollmentCount: 320,
      revenue: 9600,
      rating: 4.6,
    },
    {
      courseId: "4",
      courseName: "Python for Data Science",
      enrollmentCount: 280,
      revenue: 8400,
      rating: 4.9,
    },
    {
      courseId: "5",
      courseName: "Machine Learning Basics",
      enrollmentCount: 250,
      revenue: 7500,
      rating: 4.5,
    },
  ],
  recentCourses: [
    {
      id: "1",
      title: "Advanced JavaScript",
      instructor: "John Doe",
      createdAt: "2024-01-15T00:00:00Z",
      enrollmentCount: 450,
      status: "active" as const,
    },
    {
      id: "2",
      title: "React Fundamentals",
      instructor: "Jane Smith",
      createdAt: "2024-01-14T00:00:00Z",
      enrollmentCount: 380,
      status: "active" as const,
    },
    {
      id: "3",
      title: "Node.js Backend Development",
      instructor: "Mike Johnson",
      createdAt: "2024-01-13T00:00:00Z",
      enrollmentCount: 320,
      status: "active" as const,
    },
    {
      id: "4",
      title: "Python for Data Science",
      instructor: "Sarah Wilson",
      createdAt: "2024-01-12T00:00:00Z",
      enrollmentCount: 280,
      status: "active" as const,
    },
    {
      id: "5",
      title: "Machine Learning Basics",
      instructor: "David Brown",
      createdAt: "2024-01-11T00:00:00Z",
      enrollmentCount: 250,
      status: "active" as const,
    },
  ],
  totalCourses: 25,
  activeUsers: 2150,
  monthlyRevenue: 18500,
};

// GET /api/admin/dashboard - Get admin dashboard data
export async function GET(request: NextRequest) {
  try {
    // Check authentication (you can implement proper auth check here)
    // Temporarily disabled for debugging
    // const authHeader = request.headers.get('authorization');
    // if (!authHeader || !authHeader.startsWith('Bearer ')) {
    //   return NextResponse.json(
    //     {
    //       success: false,
    //       message: 'Authentication required'
    //     },
    //     { status: 401 }
    //   );
    // }

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    return NextResponse.json({
      success: true,
      data: mockDashboardData,
      message: "Dashboard data retrieved successfully",
    });
  } catch (error) {
    console.error("Error in admin dashboard API:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
