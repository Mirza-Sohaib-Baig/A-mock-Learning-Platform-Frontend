import { ExamWrapper } from "./_components/exam-wrapper";

export default function ExamLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ExamWrapper>{children}</ExamWrapper>;
}
