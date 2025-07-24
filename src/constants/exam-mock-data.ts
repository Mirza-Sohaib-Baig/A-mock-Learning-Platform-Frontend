import { Exam } from "@/types/exam";

export const mockExams: Exam[] = [
  {
    id: "1",
    title: "CS101 Midterm Examination",
    course: {
      id: "cs101",
      name: "Introduction to Computer Science",
      code: "CS101"
    },
    instructor: {
      id: "instructor1",
      name: "Dr. Sarah Johnson"
    },
    totalMarks: 100,
    passingMarks: 40,
    questions: 50,
    type: "Written",
    duration: 120,
    scheduledAt: new Date("2025-10-03T10:10:00"),
    submissions: {
      submitted: 42,
      total: 45
    },
    status: "Active",
    createdAt: new Date("2025-01-01"),
    updatedAt: new Date("2025-01-01")
  },
  {
    id: "2",
    title: "CS101 Midterm Examination",
    course: {
      id: "cs101",
      name: "Introduction to Computer Science",
      code: "CS101"
    },
    instructor: {
      id: "instructor1",
      name: "Dr. Sarah Johnson"
    },
    totalMarks: 100,
    passingMarks: 40,
    questions: 50,
    type: "Written",
    duration: 120,
    scheduledAt: new Date("2025-10-03T10:10:00"),
    submissions: {
      submitted: 42,
      total: 45
    },
    status: "Completed",
    createdAt: new Date("2025-01-01"),
    updatedAt: new Date("2025-01-01")
  },
  {
    id: "3",
    title: "CS101 Midterm Examination",
    course: {
      id: "cs101",
      name: "Introduction to Computer Science",
      code: "CS101"
    },
    instructor: {
      id: "instructor1",
      name: "Dr. Sarah Johnson"
    },
    totalMarks: 100,
    passingMarks: 40,
    questions: 50,
    type: "Written",
    duration: 120,
    scheduledAt: new Date("2025-10-03T10:10:00"),
    submissions: {
      submitted: 42,
      total: 45
    },
    status: "Draft",
    createdAt: new Date("2025-01-01"),
    updatedAt: new Date("2025-01-01")
  }
];
