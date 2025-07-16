import { Header } from "./_components/header";
import { Sidebar } from "./_components/sidebar";

export default function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      {/* sidebar */}
      <Sidebar />
      {/* main content */}
      <main className="flex-1">
        <Header />
        {children}
      </main>
    </div>
  );
}
