import { WhoamiRouteGuard } from "@/components/guards/whoami-route-guard";
import { Sidebar } from "./_components/sidebar";

export default function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <WhoamiRouteGuard module="Dashboard" functionName="Learner" action="View">
      <div className="flex h-screen bg-muted">
        {/* sidebar */}
        <Sidebar />
        {/* main content */}
        <main className="flex-1 min-w-0 overflow-auto bg-background">
          {children}
        </main>
        {/* floating chat bot */}
        {/* <FloatingChatBot /> */}
      </div>
    </WhoamiRouteGuard>
  );
}
