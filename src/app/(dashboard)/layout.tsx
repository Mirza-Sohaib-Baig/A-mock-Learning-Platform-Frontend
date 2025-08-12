import { Sidebar } from "./_components/sidebar";

export default function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-gray-50">
      {/* sidebar */}
      <Sidebar />
      {/* main content */}
      <main className="flex-1 min-w-0 overflow-auto bg-background">
        {children}
      </main>
      {/* floating chat bot */}
      {/* <FloatingChatBot /> */}
    </div>
  );
}
