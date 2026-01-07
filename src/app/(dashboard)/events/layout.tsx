import { EventsRouteGuard } from "@/components/guards/whoami-route-guard";

export default function EventsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <EventsRouteGuard>
      {children}
    </EventsRouteGuard>
  );
}

