import { ResourcesRouteGuard } from "@/components/guards/whoami-route-guard";

export default function ResourcesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ResourcesRouteGuard>
      {children}
    </ResourcesRouteGuard>
  );
}

