"use client";

import { ACCOUNT_SETTINGS_MENUES } from "@/constants/account-settings-menues";
import { useUser } from "@/hooks/use-user";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function SideMenues() {
  const pathname = usePathname();
  const user = useUser((state) => state.user);
  
  // Check if user is admin (same logic as other components)
  const learnerRoles = ["Learner", "Student", "learner", "student"];
  const isAdmin = user ? !learnerRoles.some(role => user.roles.includes(role)) : false;
  
  // Filter menu items based on user role
  const visibleMenus = isAdmin 
    ? ACCOUNT_SETTINGS_MENUES.filter(menu => menu.name === "User Information")
    : ACCOUNT_SETTINGS_MENUES;
  
  const isActive = (href: string) => pathname === href;

  return visibleMenus.map((menu) => (
    <Link
      key={menu.name}
      href={menu.href}
      className={cn(
        "text-sm text-muted-foreground px-2 py-1 rounded hover:bg-secondary hover:text-secondary-foreground",
        isActive(menu.href) && "bg-secondary text-secondary-foreground"
      )}
    >
      {menu.name}
    </Link>
  ));
}
