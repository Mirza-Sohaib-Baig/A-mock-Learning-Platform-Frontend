import { AssessmentsRouteGuard } from "@/components/guards/whoami-route-guard";

export default function ExamsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AssessmentsRouteGuard>
      {children}
    </AssessmentsRouteGuard>
  );
}

