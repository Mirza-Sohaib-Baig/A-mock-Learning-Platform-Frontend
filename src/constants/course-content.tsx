import { BookOpen, CirclePlay, FilePen, NotebookPen } from "lucide-react";

export const courseContent = [
  // each root level item is a course module
  {
    label: "Module 1",
    subModules: [
      {
        label: "lesson 1",
        children: [
          {
            type: "text",
            label: "Reading",
            content: "Why Python",
            icon: <BookOpen className="size-4" />,
            active: false,
          },
          {
            type: "video",
            label: "Video",
            content: "Brief History of Python 15 minutes",
            icon: <CirclePlay className="size-4" />,
            active: false,
          },
          {
            type: "assignment",
            label: "Practice Assignment",
            content: "Exam Questions 18 minutes",
            icon: <NotebookPen className="size-4" />,
            active: false,
          },
          {
            type: "quiz",
            label: "Quiz",
            content: "Practice Quiz 5 minutes",
            icon: <FilePen className="size-4" />,
            active: false,
          },
        ],
      },
      {
        label: "lesson 2",
        children: [
          {
            type: "text",
            label: "Reading",
            content: "Why Python",
            icon: <BookOpen className="size-4" />,
            active: false,
          },
          {
            type: "video",
            label: "Video",
            content: "Brief History of Python 15 minutes",
            icon: <CirclePlay className="size-4" />,
            active: false,
          },
          {
            type: "assignment",
            label: "Practice Assignment",
            content: "Exam Questions 18 minutes",
            icon: <NotebookPen className="size-4" />,
            active: false,
          },
        ],
      },
    ],
  },
  {
    label: "Module 2",
    subModules: [
      {
        label: "lesson 1",
        children: [
          {
            type: "text",
            label: "Reading",
            content: "Why Python",
            icon: <BookOpen className="size-4" />,
            active: false,
          },
          {
            type: "video",
            label: "Video",
            content: "Brief History of Python 15 minutes",
            icon: <CirclePlay className="size-4" />,
            active: false,
          },
          {
            type: "assignment",
            label: "Practice Assignment",
            content: "Exam Questions 18 minutes",
            icon: <NotebookPen className="size-4" />,
            active: false,
          },
        ],
      },
      {
        label: "lesson 2",
        children: [
          {
            type: "text",
            label: "Reading",
            content: "Why Python",
            icon: <BookOpen className="size-4" />,
            active: false,
          },
          {
            type: "video",
            label: "Video",
            content: "Brief History of Python 15 minutes",
            icon: <CirclePlay className="size-4" />,
            active: false,
          },
          {
            type: "assignment",
            label: "Practice Assignment",
            content: "Exam Questions 18 minutes",
            icon: <NotebookPen className="size-4" />,
            active: false,
          },
        ],
      },
    ],
  },
];
