import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface CaseStatusBadgeProps {
  status: "Flagged" | "InProgress" | "Resolved";
}

export function CaseStatusBadge({ status }: CaseStatusBadgeProps) {
  const getStatusStyles = () => {
    switch (status) {
      case "Flagged":
        return "bg-pink-100 dark:bg-pink-900/30 text-pink-800 dark:text-pink-400 border-transparent";
      case "InProgress":
        return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 border-transparent";
      case "Resolved":
        return "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 border-transparent";
      default:
        return "bg-gray-100 text-gray-600 border-transparent";
    }
  };

  return (
    <Badge
      className={cn(
        "text-xs font-medium px-2.5 py-1 rounded-full",
        getStatusStyles(),
      )}
    >
      {status}
    </Badge>
  );
}

