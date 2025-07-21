import { BookOpen, CirclePlay, FilePen, NotebookPen } from "lucide-react";

export const courseContent = [
  // each root level item is a course module
  {
    label: "Introduction to Python",
    children: [
      {
        type: "text",
        label: "Reading",
        content: "Why Python",
        icon: <BookOpen className="size-4" />,
        active: true,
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
    label: "Python Basics",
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
];
