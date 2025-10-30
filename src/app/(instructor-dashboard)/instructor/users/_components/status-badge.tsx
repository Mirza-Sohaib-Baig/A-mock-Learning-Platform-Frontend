import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: "Active" | "Inactive";
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const getStatusStyles = () => {
    switch (status) {
      case "Active":
        return "bg-[#EAF5F1] text-[#73A47E] border-transparent";
      case "Inactive":
        return "bg-[#FEE2E2] text-[#99366A] border-transparent";
      default:
        return "bg-gray-100 text-gray-600 border-transparent";
    }
  };

  return (
    <Badge
      className={cn(
        "text-[10px] font-semibold px-2 py-1 rounded-full",
        getStatusStyles(),
      )}
    >
      {status}
    </Badge>
  );
}



