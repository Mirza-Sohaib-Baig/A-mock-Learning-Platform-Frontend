export default function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      {/* sidebar */}
      {/* main content */}
      <main>{children}</main>
    </div>
  );
}
