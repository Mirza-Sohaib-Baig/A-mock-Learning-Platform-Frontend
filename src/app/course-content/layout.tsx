import { CourseContentPageWrapper } from "./_components/course-content-page-wrapper";

export default function CourseContentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <CourseContentPageWrapper>{children}</CourseContentPageWrapper>;
}
