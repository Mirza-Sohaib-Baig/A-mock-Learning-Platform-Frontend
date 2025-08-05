interface ContentItem {
  id: string;
  type: "reading" | "video" | "assignment" | "exam";
  title: string;
  duration: string;
  completed: boolean;
  locked: boolean;
  active: boolean;
  content?: string;
}

interface Lesson {
  id: string;
  title: string;
  items: ContentItem[];
  expanded: boolean;
}

interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
  expanded: boolean;
}

interface CourseData {
  id: string;
  name: string;
  content: Module[];
}

export const mockCourseData: Record<string, CourseData> = {
  "fundamentals-of-python": {
    id: "fundamentals-of-python",
    name: "Fundamentals of Python",
    content: [
      {
        id: "module-intro",
        title: "Module-Introduction to python",
        lessons: [
          {
            id: "lesson-intro",
            title: "Lesson-Introduction",
            items: [
              {
                id: "reading-why-python",
                type: "reading",
                title: "Why Python.md",
                duration: "10 minutes",
                completed: true,
                locked: false,
                active: true,
                content: "Welcome to the dynamic world of Python programming..."
              },
              {
                id: "reading-brief-history",
                type: "reading",
                title: "Brief-History.md",
                duration: "22 minutes",
                completed: false,
                locked: true,
                active: false
              },
              {
                id: "video-intro",
                type: "video",
                title: "Video.mkv.json.md",
                duration: "15 minutes",
                completed: false,
                locked: true,
                active: false
              },
              {
                id: "reading-course-overview",
                type: "reading",
                title: "Course Overview",
                duration: "18 minutes",
                completed: false,
                locked: true,
                active: false
              },
              {
                id: "assignment-practice",
                type: "assignment",
                title: "Exam Questions .json",
                duration: "18 minutes",
                completed: false,
                locked: true,
                active: false
              }
            ],
            expanded: true
          },
          {
            id: "lesson-advance-concept",
            title: "Advance Concept-Lesson",
            items: [],
            expanded: false
          }
        ],
        expanded: true
      },
      {
        id: "module-advanced",
        title: "Module-Advanced",
        lessons: [
          {
            id: "lesson-intro-lesson",
            title: "Lesson-Intro-Lesson",
            items: [],
            expanded: false
          }
        ],
        expanded: false
      },
      {
        id: "final-exam",
        title: "Final Exam",
        lessons: [
          {
            id: "final-exam-lesson",
            title: "Final Exam",
            items: [
              {
                id: "final-exam",
                type: "exam",
                title: "Final Exam",
                duration: "45 minutes",
                completed: false,
                locked: true,
                active: false
              }
            ],
            expanded: false
          }
        ],
        expanded: false
      }
    ]
  },
  
  // Default fallback data
  "default": {
    id: "default",
    name: "Sample Course",
    content: [
      {
        id: "module-1",
        title: "Module 1 - Getting Started",
        lessons: [
          {
            id: "lesson-1",
            title: "Lesson 1 - Introduction",
            items: [
              {
                id: "reading-1",
                type: "reading",
                title: "Course Introduction",
                duration: "5 minutes",
                completed: false,
                locked: false,
                active: true
              }
            ],
            expanded: true
          }
        ],
        expanded: true
      }
    ]
  }
};
