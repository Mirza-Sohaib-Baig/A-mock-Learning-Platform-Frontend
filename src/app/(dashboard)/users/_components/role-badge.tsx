import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// Define the allowed roles
export type RoleType = "Admin" | "Instructor" | "Learner";

// Props for the component
interface RoleBadgeProps {
  role: string; // Accepts any string, normalizes internally
}

// Normalize and restrict to specific display roles
const normalizeRole = (role: string): RoleType => {
  switch (role.toLowerCase()) {
    case "admin":
      return "Admin";
    case "instructor":
      return "Instructor";
    case "learner":
      return "Learner";
    default:
      return "Learner"; // fallback or default role
  }
};

// Style roles differently
const getRoleStyles = (role: RoleType) => {
  switch (role) {
    case "Admin":
      return "bg-[#FEE2E2] text-[#99366A] border-transparent";
    case "Instructor":
      return "bg-[#EAE5F8] text-[#8753FF] border-transparent";
    case "Learner":
      return "bg-[#ECECEC] text-[#333] border-transparent";
    default:
      return "bg-gray-100 text-gray-600 border-transparent";
  }
};

// Main component
export function RoleBadge({ role }: RoleBadgeProps) {
  const normalizedRole = normalizeRole(role);

  return (
    <Badge
      className={cn(
        "text-[10px] font-semibold px-2 py-1 rounded-full",
        getRoleStyles(normalizedRole),
      )}
    >
      {normalizedRole}
    </Badge>
  );
}

// import { Badge } from "@/components/ui/badge";
// import { cn } from "@/lib/utils";

// interface RoleBadgeProps {
//   role: "Admin" | "Instructor" | "Learner";
// }

// export function RoleBadge({ role }: RoleBadgeProps) {
//   const getRoleStyles = () => {
//     switch (role) {
//       case "Admin":
//         return "bg-[#FEE2E2] text-[#99366A] border-transparent";
//       case "Instructor":
//         return "bg-[#EAE5F8] text-[#8753FF] border-transparent";
//       case "Learner":
//         return "bg-[#ECECEC] text-[#333] border-transparent";
//       default:
//         return "bg-gray-100 text-gray-600 border-transparent";
//     }
//   };

//   return (
//     <Badge
//       className={cn(
//         "text-[10px] font-semibold px-2 py-1 rounded-full",
//         getRoleStyles(),
//       )}
//     >
//       {role}
//     </Badge>
//   );
// }
