import { RRIRouteGuard } from "@/components/guards/whoami-route-guard";

export default function RQResilienceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RRIRouteGuard>
      {children}
    </RRIRouteGuard>
  );
}

