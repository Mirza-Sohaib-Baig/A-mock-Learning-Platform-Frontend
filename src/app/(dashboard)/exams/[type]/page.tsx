import { ExamType } from "@/types/exam-type";

export default function ExamsPage({ params }: { params: { type: ExamType } }) {
  return <div>ExamsPage {params.type}</div>;
}