import { PracticeAssignmentData } from '@/types/practice-assignment';

export const mockPracticeAssignmentData: PracticeAssignmentData = {
  id: 'pa-001',
  title: 'Fundamentals of Python',
  description: 'Practice Assignment: Exam Questions',
  duration: 30, // 30 minutes
  totalQuestions: 4,
  passingScore: 70,
  questions: [
    {
      id: 'q1',
      question: 'What language is widely used to send Data around the web?',
      answers: [
        { id: 'a1', text: 'YAML', isCorrect: false, label: 'A' },
        { id: 'a2', text: 'JSON', isCorrect: true, label: 'B' },
        { id: 'a3', text: 'MD', isCorrect: false, label: 'C' },
        { id: 'a4', text: 'JQuery', isCorrect: false, label: 'D' },
      ],
    },
    {
      id: 'q2',
      question: 'Which of the following is a Python web framework?',
      answers: [
        { id: 'b1', text: 'React', isCorrect: false, label: 'A' },
        { id: 'b2', text: 'Angular', isCorrect: false, label: 'B' },
        { id: 'b3', text: 'Django', isCorrect: true, label: 'C' },
        { id: 'b4', text: 'Vue.js', isCorrect: false, label: 'D' },
      ],
    },
    {
      id: 'q3',
      question: 'What is the correct way to create a function in Python?',
      answers: [
        { id: 'c1', text: 'function myFunction():', isCorrect: false, label: 'A' },
        { id: 'c2', text: 'def myFunction():', isCorrect: true, label: 'B' },
        { id: 'c3', text: 'create myFunction():', isCorrect: false, label: 'C' },
        { id: 'c4', text: 'func myFunction():', isCorrect: false, label: 'D' },
      ],
    },
    {
      id: 'q4',
      question: 'Which of the following is used for comments in Python?',
      answers: [
        { id: 'd1', text: '//', isCorrect: false, label: 'A' },
        { id: 'd2', text: '/* */', isCorrect: false, label: 'B' },
        { id: 'd3', text: '#', isCorrect: true, label: 'C' },
        { id: 'd4', text: '<!-- -->', isCorrect: false, label: 'D' },
      ],
    },
  ],
};
