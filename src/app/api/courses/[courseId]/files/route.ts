import { NextRequest, NextResponse } from 'next/server';

// Mock data for demonstration - replace with actual database queries
const mockFiles = [
  {
    id: "1",
    courseId: "670406d0-b3bd-4d60-9611-efdd68f85d88",
    path: "module-1/lesson-1/lecture.json",
    title: "Introduction to JavaScript",
    content: '{"title": "Introduction to JavaScript", "content": "Learn the basics of JavaScript programming language"}',
    contentType: "application/json",
    fileType: "json",
    size: 1024,
    lastModified: "2024-01-15T00:00:00Z",
    isPublic: false
  },
  {
    id: "2", 
    courseId: "670406d0-b3bd-4d60-9611-efdd68f85d88",
    path: "module-1/lesson-1/assignment.pdf",
    title: "JavaScript Assignment 1",
    content: "PDF content here...",
    contentType: "application/pdf",
    fileType: "pdf",
    size: 2048,
    lastModified: "2024-01-16T00:00:00Z",
    isPublic: true
  }
];

// GET /api/courses/[courseId]/files - List files in a course
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params;
    const { searchParams } = new URL(request.url);
    const prefix = searchParams.get('prefix') || '';
    
    // Filter files by courseId and optional prefix
    let filteredFiles = mockFiles.filter(file => file.courseId === courseId);
    
    if (prefix) {
      filteredFiles = filteredFiles.filter(file => file.path.startsWith(prefix));
    }
    
    // Return just the file paths for listing
    const filePaths = filteredFiles.map(file => file.path);
    
    return NextResponse.json({
      success: true,
      data: filePaths
    });
  } catch (error) {
    console.error('Error in list files API:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/courses/[courseId]/files - Upload a new file
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params;
    const body = await request.json();
    
    const { path, content, contentType, fileTitle, fileType, makePublic } = body;
    
    // Validate required fields
    if (!path || !content || !fileTitle) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: path, content, fileTitle' },
        { status: 400 }
      );
    }
    
    // Create new file entry
    const newFile = {
      id: Date.now().toString(),
      courseId,
      path,
      title: fileTitle,
      content,
      contentType: contentType || 'text/plain',
      fileType: fileType || 'txt',
      size: content.length,
      lastModified: new Date().toISOString(),
      isPublic: makePublic || false
    };
    
    // Add to mock data (in real implementation, save to database)
    mockFiles.push(newFile);
    
    return NextResponse.json({
      success: true,
      data: {
        id: newFile.id,
        path: newFile.path,
        title: newFile.title,
        size: newFile.size,
        lastModified: newFile.lastModified
      }
    }, { status: 201 });
    
  } catch (error) {
    console.error('Error in upload file API:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
