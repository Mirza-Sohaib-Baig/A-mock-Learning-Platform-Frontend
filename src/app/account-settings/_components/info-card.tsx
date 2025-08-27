import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function InfoCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("shadow-none py-3 px-6", className)}>{children}</Card>
  );
}

export function InfoCardContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <CardContent
      className={cn("border-b last:border-b-0 last:pb-0 pb-4 px-0", className)}
    >
      {children}
    </CardContent>
  );
}
