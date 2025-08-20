import { ExamType } from "@/types/exam-type";

export const examTabs = {
  [ExamType.PRACTICUM]: [
    {
      label: "Exam Details",
      value: "exam-details",
    },
    {
      label: "Assessment",
      value: "assessment",
    },
    {
      label: "Rubrics",
      value: "rubrics",
    },
    {
      label: "Time Slots",
      value: "timeslots",
    },
    {
      label: "Preview & Publish",
      value: "preview-publish",
    },
  ],
  [ExamType.PROCTORED]: [
    {
      label: "Exam Details",
      value: "exam-details",
    },
    {
      label: "Questions",
      value: "questions",
    },
    {
      label: "Time Slots",
      value: "timeslots",
    },
    {
      label: "Preview & Publish",
      value: "preview-publish",
    },
  ],
  [ExamType.PRACTICE_ASSIGNMENT]: [
    {
      label: "Exam Details",
      value: "exam-details",
    },
    {
      label: "Questions",
      value: "questions",
    },
    {
      label: "Time Slots",
      value: "timeslots",
    },
    {
      label: "Preview & Publish",
      value: "preview-publish",
    },
  ],
};
