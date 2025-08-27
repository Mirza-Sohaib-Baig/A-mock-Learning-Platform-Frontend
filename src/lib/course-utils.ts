import { getCourses as getCoursesApi } from "@/services/courses-api";

// Cache for course data to avoid repeated API calls
let courseCache: Array<{ courseId: string; title: string }> = [];
let cacheTimestamp = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

async function getCourses() {
  const now = Date.now();

  // Use cache if it's still valid
  if (courseCache.length > 0 && now - cacheTimestamp < CACHE_DURATION) {
    return courseCache;
  }

  try {
    const response = await getCoursesApi({ page: 1, limit: 100 });
    const courses = response.data?.data || [];
    courseCache = courses.map((course) => ({
      courseId: course.courseId,
      title: course.title,
    }));
    cacheTimestamp = now;
    return courseCache;
  } catch (error) {
    console.error("Failed to fetch courses:", error);
    // Return cached data if available, even if expired
    return courseCache;
  }
}

export async function getCourseName(courseId: string): Promise<string> {
  const courses = await getCourses();
  const course = courses.find((c) => c.courseId === courseId);
  return course ? course.title : "Unknown Course";
}

export async function getCourseInfo(
  courseId: string
): Promise<{ name: string; id: string } | null> {
  if (!courseId) return null;

  const courses = await getCourses();
  const course = courses.find((c) => c.courseId === courseId);

  if (!course) {
    console.warn(`Course not found for ID: ${courseId}`);
    return null;
  }

  return {
    name: course.title,
    id: course.courseId,
  };
}
