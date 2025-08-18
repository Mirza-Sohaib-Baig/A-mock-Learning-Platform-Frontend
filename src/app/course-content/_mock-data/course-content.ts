export const courseContent = [
  {
    id: "1",
    title: "Module - Into to python",
    expanded: true,
    lessons: [
      {
        id: "1",
        title: "Lesson - Introduction",
        expanded: true,
        items: [
          {
            id: "1",
            title: "Why python.md",
            type: "reading" as const,
            duration: "10 minutes",
            completed: false,
            locked: false,
            active: true,
          },
          {
            id: "2",
            title: "Brief History.md",
            type: "reading" as const,
            duration: "10 minutes",
            completed: false,
            locked: false,
            active: false,
          },
          {
            id: "3",
            title: "Video.mkv",
            type: "video" as const,
            duration: "10 minutes",
            completed: false,
            locked: false,
            active: false,
          },
          {
            id: "4",
            title: "Exam questions.json",
            type: "assignment" as const,
            duration: "18 minutes",
            completed: false,
            locked: false,
            active: false,
          },
        ],
      },
    ],
  },
  {
    id: "2",
    title: "Module - Python Basics",
    expanded: true,
    lessons: [
      {
        id: "1",
        title: "Lesson - Variables",
        expanded: true,
        items: [
          {
            id: "1",
            title: "Variables.md",
            type: "reading" as const,
            duration: "10 minutes",
            completed: false,
            locked: false,
            active: false,
          },
        ],
      },
    ],
  },
];