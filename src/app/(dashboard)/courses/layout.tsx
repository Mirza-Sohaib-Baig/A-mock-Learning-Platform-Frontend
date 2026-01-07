import { CoursesRouteGuard } from "@/components/guards/whoami-route-guard";

export default function CoursesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CoursesRouteGuard>
      {children}
    </CoursesRouteGuard>
  );
}

