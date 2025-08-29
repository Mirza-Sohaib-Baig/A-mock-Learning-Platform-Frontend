import { NextRequest, NextResponse } from 'next/server';

// Mock data for demonstration - replace with actual database operations
const mockFavorites = new Map<string, boolean>();

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params;
    const body = await request.json();
    
    // Get current favorite status
    const currentStatus = mockFavorites.get(courseId) || false;
    
    // Toggle the status
    const newStatus = !currentStatus;
    mockFavorites.set(courseId, newStatus);
    
    // Mock user ID - in real app, get from JWT token
    const userId = "user-123";
    
    const response = {
      isFavorited: newStatus,
      action: newStatus ? 'added_to_favorites' : 'removed_from_favorites',
      courseId,
      userId,
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error in favorite toggle API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params;
    
    // Get current favorite status
    const isFavorited = mockFavorites.get(courseId) || false;
    
    const response = {
      isFavorited,
      courseId
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error in favorite status API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
