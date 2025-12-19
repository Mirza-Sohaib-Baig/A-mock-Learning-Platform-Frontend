import { WhoamiRouteGuard } from "@/components/guards/whoami-route-guard";
import { Sidebar } from "@/components/sidebar";
import { FloatingChatBot } from "@/components/ui/floating-chat-bot";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <WhoamiRouteGuard module="Dashboard" functionName="Admin" action="View">
      <div className="flex h-screen bg-gray-50 overflow-hidden">
        {/* sidebar */}
        <Sidebar />
        {/* main content */}
        <main className="flex-1 min-w-0 overflow-auto">{children}</main>
        {/* floating chat bot */}
        {/* <FloatingChatBot /> */}
      </div>
    </WhoamiRouteGuard>
  );
}
