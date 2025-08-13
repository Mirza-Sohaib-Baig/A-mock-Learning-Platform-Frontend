import { CourseContentSidebar } from "./_components/course-content-sidebar";
import { CourseContentHeader } from "./_components/course-content-header";

export default function CourseContentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-white">
      <CourseContentSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <CourseContentHeader />
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
