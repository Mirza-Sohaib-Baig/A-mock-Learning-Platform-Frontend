"use client";

import { ACCOUNT_SETTINGS_MENUES } from "@/constants/account-settings-menues";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { hasWhoamiPermission, isSuperadminFromWhoami } from "@/lib/whoami-permissions";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function SideMenues() {
  const pathname = usePathname();
  const { whoamiUser } = useAuth();
  const { selectedRoleId } = useSidebar();

  const isActive = (href: string) => pathname === href;

  // Determine if the currently selected role is an Admin dashboard (and not superadmin)
  const isAdminSelected =
    whoamiUser &&
    !isSuperadminFromWhoami(whoamiUser, selectedRoleId) &&
    hasWhoamiPermission(whoamiUser, "Dashboard", "Admin", "View", selectedRoleId);

  // If the user is currently acting as Admin, hide Privacy and Profile Visibility
  const filteredMenues = isAdminSelected
    ? ACCOUNT_SETTINGS_MENUES.filter(
        (m) => m.name !== "Privacy" && m.name !== "Profile Visibility"
      )
    : ACCOUNT_SETTINGS_MENUES;

  return filteredMenues.map((menu) => (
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
