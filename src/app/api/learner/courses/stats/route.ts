import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Mock statistics data - replace with actual database queries
    const stats = {
      totalCourses: 156,
      coursesByLevel: {
        "Beginner": 45,
        "Intermediate": 78,
        "Advanced": 33
      },
      coursesByLanguage: {
        "English": 120,
        "Spanish": 18,
        "French": 12,
        "German": 6
      },
      coursesByDeliveryMode: {
        "Online": 98,
        "Offline": 23,
        "Hybrid": 35
      }
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error in course statistics API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
