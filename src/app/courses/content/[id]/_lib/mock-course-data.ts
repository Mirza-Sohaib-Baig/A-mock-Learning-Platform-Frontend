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
                content: `🌟 Introduction

Welcome to the dynamic world of Python programming. As we navigate a digital-centric era, Python's role becomes increasingly pivotal. In this course, you will actively explore Python's multifaceted applications and enhance your proficiency, equipping you to excel in various professional landscapes with this versatile language.

Why Python? A Deeper Perspective

Python's ascent in popularity is rooted in its user-friendliness and adaptability. It's the preferred choice for beginners and expert developers, renowned for its elegant handling of complex data and a vast spectrum of programming capabilities. Through this course, you'll engage in hands-on learning and explore Python's practical applications in web scraping, data visualization, API integration, and more.Python's influence spans across diverse sectors:

Category

Web Development
Python frameworks like Django and Flask make complex web application development straightforward and efficient.

Data Analysis and Visualization
Tools such as Pandas and Matplotlib make Python essential for data analysis, complementing platforms like R and MATLAB.

Machine Learning and AI
Libraries like TensorFlow and scikit-learn position Python at the forefront of AI and ML, simplifying advanced model development.

Automation and Scripting
Python enhances productivity by automating repetitive tasks and streamlining workflows across various fields.

APIs and Microservices
Python is key in developing robust APIs and microservices, which are vital for modern software interconnectivity.

Python's Advantages Over Other Languages`
              },
              {
                id: "video-intro",
                type: "video",
                title: "Video.mkv.json.md",
                duration: "15 minutes",
                completed: false,
                locked: false,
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
