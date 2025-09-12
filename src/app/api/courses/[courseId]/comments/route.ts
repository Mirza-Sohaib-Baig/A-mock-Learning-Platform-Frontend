import { Comment, CreateCommentRequest } from '@/types/comment';
import { NextRequest, NextResponse } from 'next/server';

// Mock data for demonstration - replace with actual database queries
const mockComments: Comment[] = [
  {
    commentId: "1",
    courseId: "670406d0-b3bd-4d60-9611-efdd68f85d88",
    content: "This career guide gave me a clearer idea of what roles suit my personality. Super helpful!",
    userId: "user-1",
    isActive: true,
    isEdited: false,
    editedAt: null,
    likesCount: 2,
    dislikesCount: 0,
    repliesCount: 0,
    isLikedByCurrentUser: false,
    isDislikedByCurrentUser: false,
    createdAt: "2024-01-15T10:30:00Z",
    updatedAt: "2024-01-15T10:30:00Z",
    userInfo: {
      firstName: "John",
      lastName: "Doe",
      imageUrl: "https://github.com/shadcn.png"
    }
  },
  {
    commentId: "2",
    courseId: "670406d0-b3bd-4d60-9611-efdd68f85d88",
    content: "Loved the personality test! It was a great way to understand my strengths and weaknesses.",
    userId: "user-2",
    isActive: true,
    isEdited: false,
    editedAt: null,
    likesCount: 5,
    dislikesCount: 0,
    repliesCount: 0,
    isLikedByCurrentUser: false,
    isDislikedByCurrentUser: false,
    createdAt: "2024-01-16T14:20:00Z",
    updatedAt: "2024-01-16T14:20:00Z",
    userInfo: {
      firstName: "Jane",
      lastName: "Doe",
      imageUrl: "https://github.com/IrtizaShipare.png"
    }
  }
];

// Helper function to extract user info from JWT token
function getUserFromToken(request: NextRequest): { userId: string; firstName: string; lastName: string; email: string } | null {
  // In a real implementation, you would:
  // 1. Extract the JWT token from the Authorization header
  // 2. Verify and decode the token
  // 3. Extract user information from the token payload
  
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  
  // For now, return mock user data
  // In production, decode the JWT token here
  return {
    userId: "current-user-123",
    firstName: "Current",
    lastName: "User",
    email: "current.user@example.com"
  };
}

// POST /api/courses/[courseId]/comments - Create a new comment
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params;
    
    // Check authentication
    const user = getUserFromToken(request);
    if (!user) {
      return NextResponse.json(
        { 
          code: 401, 
          status: "error", 
          message: "Authentication required" 
        },
        { status: 401 }
      );
    }
    
    // Parse request body
    const body: CreateCommentRequest = await request.json();
    const { content, metadata } = body;
    
    // Validate required fields
    if (!content || typeof content !== 'string') {
      return NextResponse.json(
        { 
          code: 400, 
          status: "error", 
          message: "Content is required and must be a string" 
        },
        { status: 400 }
      );
    }
    
    // Validate content length
    if (content.length < 1 || content.length > 2000) {
      return NextResponse.json(
        { 
          code: 400, 
          status: "error", 
          message: "Content must be between 1 and 2000 characters" 
        },
        { status: 400 }
      );
    }
    
    // Create new comment
    const newComment: Comment = {
      commentId: Date.now().toString(),
      courseId,
      content: content.trim(),
      userId: user.userId,
      isActive: true,
      isEdited: false,
      editedAt: null,
      likesCount: 0,
      dislikesCount: 0,
      repliesCount: 0,
      isLikedByCurrentUser: false,
      isDislikedByCurrentUser: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      userInfo: {
        firstName: user.firstName,
        lastName: user.lastName,
        imageUrl: `https://ui-avatars.com/api/?name=${user.firstName}+${user.lastName}&background=random`
      }
    };
    
    // Add to mock data (in real implementation, save to database)
    mockComments.push(newComment);
    
    return NextResponse.json({
      code: 201,
      status: "success",
      message: "Success",
      data: newComment
    }, { status: 201 });
    
  } catch (error) {
    console.error('Error in create comment API:', error);
    return NextResponse.json(
      { 
        code: 500, 
        status: "error", 
        message: "Internal server error" 
      },
      { status: 500 }
    );
  }
}

// GET /api/courses/[courseId]/comments - Get comments for a course
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params;
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '10')));
    const sortBy = searchParams.get('sortBy') || 'most_recent';
    const search = searchParams.get('search') || '';
    
    // Check authentication
    const user = getUserFromToken(request);
    if (!user) {
      return NextResponse.json(
        { 
          code: 401, 
          status: "error", 
          message: "Authentication required" 
        },
        { status: 401 }
      );
    }
    
    // Filter comments by courseId
    let filteredComments = mockComments.filter(comment => comment.courseId === courseId);
    
    // Apply search filter if provided
    if (search.trim()) {
      const searchTerm = search.toLowerCase();
      filteredComments = filteredComments.filter(comment => 
        comment.content.toLowerCase().includes(searchTerm) ||
        comment.userInfo.firstName.toLowerCase().includes(searchTerm) ||
        comment.userInfo.lastName.toLowerCase().includes(searchTerm)
      );
    }
    
    // Sort comments based on sortBy parameter
    filteredComments.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        
        case 'most_liked':
          // Sort by likes descending, then by creation date descending
          if (b.likesCount !== a.likesCount) {
            return b.likesCount - a.likesCount;
          }
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        
        case 'most_recent':
        default:
          // Sort by updatedAt descending, then by createdAt descending
          const aUpdated = new Date(a.updatedAt).getTime();
          const bUpdated = new Date(b.updatedAt).getTime();
          if (bUpdated !== aUpdated) {
            return bUpdated - aUpdated;
          }
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
    
    // Paginate results
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedComments = filteredComments.slice(startIndex, endIndex);
    
    const total = filteredComments.length;
    const totalPages = Math.ceil(total / limit);
    
    return NextResponse.json({
      code: 200,
      status: "success",
      message: "Success",
      data: {
        comments: paginatedComments,
        total,
        page,
        limit,
        totalPages
      }
    });
    
  } catch (error) {
    console.error('Error in get comments API:', error);
    return NextResponse.json(
      { 
        code: 500, 
        status: "error", 
        message: "Internal server error" 
      },
      { status: 500 }
    );
  }
}
