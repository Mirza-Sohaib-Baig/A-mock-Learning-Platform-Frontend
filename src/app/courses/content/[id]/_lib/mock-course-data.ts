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
                active: false,
                content: `Welcome to the dynamic world of Python programming. As we navigate a digital-centric era, Python's role becomes increasingly pivotal. In this course, you will actively explore Python's multifaceted applications and enhance your proficiency, equipping you to excel in various professional landscapes with this versatile language.

Why Python? A Deeper Perspective
Python's ascent in popularity is rooted in its user-friendliness and adaptability. It's the preferred choice for beginners and expert developers, renowned for its elegant handling of complex data and a vast spectrum of programming capabilities. Through this course, you'll engage in hands-on learning and explore Python's practical applications in web scraping, data visualization, API integration, and more.Python's influence spans across diverse sectors:`
              },
              {
                id: "reading-brief-history",
                type: "reading",
                title: "Brief-History.md",
                duration: "22 minutes",
                completed: false,
                locked: false,
                active: true,
                content: `Python was created in the late 1980s by Guido van Rossum at the National Research Institute for Mathematics and Computer Science in the Netherlands. The first version of Python (0.9.0) was released in February 1991.

The name "Python" was chosen by van Rossum from the British comedy television show "Monty Python's Flying Circus," which was one of his favorite shows. This choice reflects Python's philosophy of making programming fun and accessible.

Key Milestones in Python's History:
- 1991: Python 0.9.0 released
- 1994: Python 1.0 released with functional programming tools
- 2000: Python 2.0 introduced list comprehensions and garbage collection
- 2008: Python 3.0 released with major improvements and breaking changes
- 2020: Python 2 officially reached end-of-life`
              },
              {
                id: "video-intro",
                type: "video",
                title: "Video.mkv.json.md",
                duration: "15 minutes",
                completed: false,
                locked: true,
                active: false,
                content: "This is a video introduction to Python programming concepts."
              },
              {
                id: "reading-course-overview",
                type: "reading",
                title: "Course Overview",
                duration: "18 minutes",
                completed: false,
                locked: true,
                active: false,
                content: "Comprehensive overview of what you'll learn in this Python course."
              },
              {
                id: "assignment-practice",
                type: "assignment",
                title: "Exam Questions .json",
                duration: "18 minutes",
                completed: false,
                locked: true,
                active: false,
                content: "Practice assignment to test your understanding of Python fundamentals."
              }
            ],
            expanded: true
          },
          {
            id: "lesson-advance-concept",
            title: "Advance Concept-Lesson",
            items: [
              {
                id: "reading-advanced-concepts",
                type: "reading",
                title: "Advanced Python Concepts",
                duration: "25 minutes",
                completed: false,
                locked: true,
                active: false,
                content: "Deep dive into advanced Python programming concepts."
              }
            ],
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
            items: [
              {
                id: "reading-advanced-intro",
                type: "reading",
                title: "Introduction to Advanced Topics",
                duration: "20 minutes",
                completed: false,
                locked: true,
                active: false,
                content: "Introduction to advanced Python programming topics."
              }
            ],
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
                active: false,
                content: "Comprehensive final exam covering all course materials."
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
