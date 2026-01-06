import { InstructorOnlyRoute } from "@/components/auth/protected-route";
import { InstructorRouteGuard } from "@/components/guards/instructor-route-guard";
import { InstructorSidebar } from "./_components/instructor-sidebar";

export default function InstructorDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <InstructorOnlyRoute>
      <InstructorRouteGuard>
        <div className="flex h-screen bg-background">
          {/* sidebar */}
          <InstructorSidebar />
          {/* main content */}
          <main className="flex-1 min-w-0 overflow-auto bg-background">
            {children}
          </main>
        </div>
      </InstructorRouteGuard>
    </InstructorOnlyRoute>
  );
}
