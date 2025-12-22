import { Suspense } from "react";
import { ExamTitleProvider } from "./_components/exam-title-context";
import { ExamWrapper } from "./_components/exam-wrapper";

export default function ExamLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ExamTitleProvider>
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      }>
        <ExamWrapper>{children}</ExamWrapper>
      </Suspense>
    </ExamTitleProvider>
  );
}
