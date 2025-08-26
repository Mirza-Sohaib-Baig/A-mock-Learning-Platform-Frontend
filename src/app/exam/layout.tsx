import { ExamTitleProvider } from "./_components/exam-title-context";
import { ExamWrapper } from "./_components/exam-wrapper";

export default function ExamLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ExamTitleProvider>
      <ExamWrapper>{children}</ExamWrapper>
    </ExamTitleProvider>
  );
}
