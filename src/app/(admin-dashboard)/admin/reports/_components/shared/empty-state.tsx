import { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

/**
 * Reusable empty state component for reports
 */
export function EmptyState({
  title,
  description,
  icon,
  action,
}: EmptyStateProps) {
  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="p-12">
        <div className="text-center space-y-4">
          {icon && <div className="flex justify-center">{icon}</div>}
          <div>
            <h3 className="text-base font-medium text-gray-900 dark:text-foreground mb-1">{title}</h3>
            {description && (
              <p className="text-sm text-gray-500 dark:text-muted-foreground">{description}</p>
            )}
          </div>
          {action && <div className="flex justify-center">{action}</div>}
        </div>
      </CardContent>
    </Card>
  );
}

