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

// GET /api/courses/[courseId]/files/[filePath] - Get a specific file
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string; filePath: string }> }
) {
  try {
    const { courseId, filePath } = await params;
    const decodedPath = decodeURIComponent(filePath);
    
    // Find the file
    const file = mockFiles.find(f => f.courseId === courseId && f.path === decodedPath);
    
    if (!file) {
      return NextResponse.json(
        { success: false, error: 'File not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: {
        id: file.id,
        path: file.path,
        title: file.title,
        content: file.content,
        contentType: file.contentType,
        fileType: file.fileType,
        size: file.size,
        lastModified: file.lastModified,
        isPublic: file.isPublic
      }
    });
    
  } catch (error) {
    console.error('Error in get file API:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/courses/[courseId]/files/[filePath] - Update/rename a file
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string; filePath: string }> }
) {
  try {
    const { courseId, filePath } = await params;
    const decodedPath = decodeURIComponent(filePath);
    const body = await request.json();
    
    const { newPath, content, title, makePublic } = body;
    
    // Find the file
    const fileIndex = mockFiles.findIndex(f => f.courseId === courseId && f.path === decodedPath);
    
    if (fileIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'File not found' },
        { status: 404 }
      );
    }
    
    // Update the file
    const updatedFile = {
      ...mockFiles[fileIndex],
      path: newPath || mockFiles[fileIndex].path,
      content: content || mockFiles[fileIndex].content,
      title: title || mockFiles[fileIndex].title,
      isPublic: makePublic !== undefined ? makePublic : mockFiles[fileIndex].isPublic,
      lastModified: new Date().toISOString()
    };
    
    mockFiles[fileIndex] = updatedFile;
    
    return NextResponse.json({
      success: true,
      data: {
        id: updatedFile.id,
        path: updatedFile.path,
        title: updatedFile.title,
        size: updatedFile.size,
        lastModified: updatedFile.lastModified
      }
    });
    
  } catch (error) {
    console.error('Error in update file API:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/courses/[courseId]/files/[filePath] - Delete a file
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string; filePath: string }> }
) {
  try {
    const { courseId, filePath } = await params;
    const decodedPath = decodeURIComponent(filePath);
    
    // Find the file index
    const fileIndex = mockFiles.findIndex(f => f.courseId === courseId && f.path === decodedPath);
    
    if (fileIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'File not found' },
        { status: 404 }
      );
    }
    
    // Remove the file
    mockFiles.splice(fileIndex, 1);
    
    return NextResponse.json({
      success: true,
      message: 'File deleted successfully'
    });
    
  } catch (error) {
    console.error('Error in delete file API:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
