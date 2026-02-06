import { CoachRouteGuard } from "@/components/guards/coach-route-guard";
import { Sidebar } from "@/components/sidebar";

export default function CoachDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CoachRouteGuard>
      <div className="flex h-screen bg-background">
        {/* sidebar */}
        <Sidebar />
        {/* main content */}
        <main className="flex-1 min-w-0 overflow-auto bg-background">
          {children}
        </main>
      </div>
    </CoachRouteGuard>
  );
}

