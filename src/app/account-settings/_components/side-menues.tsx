"use client";

import { ACCOUNT_SETTINGS_MENUES } from "@/constants/account-settings-menues";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function SideMenues() {
  const pathname = usePathname();
  const { isLearner } = useAuth();
  
  const isActive = (href: string) => pathname === href;

  return ACCOUNT_SETTINGS_MENUES.map((menu) => (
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
