import { LessonEditorRouteGuard } from "@/components/guards/lesson-editor-route-guard";

export default function CourseContentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LessonEditorRouteGuard>
      {children}
    </LessonEditorRouteGuard>
  );
}
