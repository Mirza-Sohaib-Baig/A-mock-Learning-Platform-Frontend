import { Check } from "lucide-react";

// Types for curriculum structure
interface Lesson {
  title: string;
  topics: string[];
}

interface Module {
  id: number;
  title: string;
  lessons: Lesson[];
}

// Curriculum data
const curriculumModules: Module[] = [
  {
    id: 1,
    title: "Intro to Software Engineering",
    lessons: [
      {
        title: "Lesson 1: Setup Dev",
        topics: [
          "Installing and configuring development tools (Node.js, VSCode, etc.)",
          "Introduction to terminal navigation",
        ],
      },
      {
        title: "Lesson 2: Git & GitHub",
        topics: [
          "Creating a GitHub account and using Git commands",
          "Collaboration workflows (branches, pull requests)",
        ],
      },
      {
        title: "Lesson 3: JavaScript Basics (Part 1)",
        topics: [
          "Variables, data types, and numbers",
          "Strings and control flow (if/else, switch, ternary)",
        ],
      },
      {
        title: "Lesson 4: JavaScript Basics (Part 2)",
        topics: [
          "Arrays, loops, and functions",
          "Objects, scope, and basic problem-solving",
        ],
      },
      {
        title: "Lesson 5: HTML & CSS Basics",
        topics: [
          "HTML structure and semantic elements",
          "CSS styling, layouts, and responsive design",
        ],
      },
      {
        title: "Lesson 6: DOM Manipulation",
        topics: [
          "Selecting and manipulating DOM elements",
          "Event handling and dynamic content creation",
        ],
      },
    ],
  },
  {
    id: 2,
    title: "Introduction to React",
    lessons: [
      {
        title: "Lesson 1: Introduction to React",
        topics: ["What is React?", "Setting up a React project"],
      },
      {
        title: "Lesson 2: React Components",
        topics: ["Components, props, and state", "Component lifecycle"],
      },
      {
        title: "Lesson 3: React Hooks",
        topics: [
          "useState, useEffect, and useContext",
          "Custom hooks and context API",
        ],
      },
      {
        title: "Lesson 4: React Router",
        topics: [
          "Routing and navigation",
          "Protected routes and authentication",
        ],
      },
    ],
  },
];

export function CurriculumTabContent() {
  return (
    <div className="space-y-8 mt-3">
      {curriculumModules.map((module) => (
        <div key={module.id} className="space-y-6">
          <h2 className="text-lg font-semibold">
            Module {module.id}: {module.title}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border px-4 py-6 rounded-lg">
            {module.lessons.map((lesson, index) => (
              <div key={index} className="space-y-3">
                <h3 className="font-medium text-base">{lesson.title}</h3>
                <ul className="space-y-2">
                  {lesson.topics.map((topic, topicIndex) => (
                    <li key={topicIndex} className="flex items-start gap-3">
                      <div className="size-5">
                        <Check className="size-5 text-primary" />
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {topic}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
