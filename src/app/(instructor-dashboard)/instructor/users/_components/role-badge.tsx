import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// Define the allowed roles
export type RoleType = "admin" | "instructor" | "learner";

// Props for the component
interface RoleBadgeProps {
  role: string; // Accepts any string, normalizes internally
}

// Style roles differently
const getRoleStyles = (role: RoleType) => {
  switch (role) {
    case "admin":
      return "bg-[#FEE2E2] text-[#99366A] border-transparent";
    case "instructor":
      return "bg-[#EAE5F8] text-[#8753FF] border-transparent";
    case "learner":
      return "bg-[#ECECEC] text-[#333] border-transparent";
    default:
      return "bg-gray-100 text-gray-600 border-transparent";
  }
};

// Main component
export function RoleBadge({ role }: RoleBadgeProps) {
  // const normalizedRole = normalizeRole(role);

  return (
    <Badge
      className={cn(
        "text-[10px] font-semibold px-2 py-1 rounded-full capitalize",
        getRoleStyles(role as RoleType), // Cast to RoleType for styling
      )}
    >
      {role}
    </Badge>
  );
}



