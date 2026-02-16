"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { useUser } from "@/hooks/use-user";
import { getIconComponent } from "@/lib/icon-mapper";
import { cn } from "@/lib/utils";
import { hasWhoamiPermission, isSuperadminFromWhoami } from "@/lib/whoami-permissions";
import {
  ChevronLeft,
  LogOut,
  Settings,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

interface MenuItemProps {
  menu: {
    name: string;
    icon: string;
    path: string;
    children?: { name: string; path: string }[];
  };
}

function MenuItem({ menu }: MenuItemProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { isCollapsed } = useSidebar();

  const isActive =
    pathname === menu.path ||
    (menu.children && menu.children.some((child) => pathname === child.path));

  const handleClick = () => {
    if (menu.children && menu.children.length > 0) {
      router.push(menu.children[0].path);
    } else if (menu.path) {
      router.push(menu.path);
    }
  };

  return (
    <li className="space-y-0.5">
      <button
        onClick={handleClick}
        className={cn(
          "w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition-colors cursor-pointer",
          {
            "bg-gray-800 dark:bg-gray-700 text-white": isActive,
            "text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700":
              !isActive,
            "justify-center": isCollapsed,
          }
        )}
        style={{ cursor: "pointer" }}
      >
        <div className="flex items-center justify-center">{getIconComponent(menu.icon)}</div>
        <span className={cn({ hidden: isCollapsed })}>{menu.name}</span>
      </button>
      {/* Child links (e.g. Dashboard, My Learners under Home) */}
      {!isCollapsed && menu.children && menu.children.length > 0 && (
        <ul className="space-y-0.5 pl-3 ml-1 border-l border-gray-300 dark:border-gray-600">
          {menu.children.map((child) => {
            const isChildActive = pathname === child.path;
            return (
              <li key={child.path}>
                <button
                  onClick={() => router.push(child.path)}
                  className={cn(
                    "w-full flex items-center gap-2 py-1.5 px-2 rounded-md text-left text-sm transition-colors cursor-pointer -ml-px pl-2",
                    isChildActive
                      ? "bg-gray-800 dark:bg-gray-700 text-white font-medium"
                      : "text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                  )}
                  style={{ cursor: "pointer" }}
                >
                  {child.name}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </li>
  );
}

export function InstructorSidebar() {
  const { isCollapsed, toggleSidebar, menues, isProfileMode, setProfileMode } = useSidebar();
  const { logout, whoamiUser } = useAuth();
  const user = useUser((state) => state.user);
  const pathname = usePathname();
  const router = useRouter();

  // Clear profile mode when instructor is not on /profile (profile uses dashboard layout).
  // Otherwise returning from /profile would leave store in profile mode and show only Home/Profile.
  useEffect(() => {
    if (pathname !== "/profile" && isProfileMode) {
      setProfileMode(false);
    }
  }, [pathname, isProfileMode, setProfileMode]);
  
  // Check if user has permission to view profile/account settings
  // Hide for super admin
  const isSuperAdmin = isSuperadminFromWhoami(whoamiUser);
  const canViewProfile = whoamiUser && !isSuperAdmin
    ? hasWhoamiPermission(whoamiUser, "Users", "Profile", "View")
    : false;

  const orgs = user?.userOrganizations || [];
  const orgDisplay =
    orgs.length === 1
      ? orgs[0]?.organizationName
      : orgs.length > 1
        ? `${orgs[0]?.organizationName ?? ""} +${orgs.length - 1}`.trim()
        : "";

  // Get organization logos from whoami response
  const org = whoamiUser?.userOrganizations?.[0];
  const logos = org?.logos;
  
  // Use organization logos with fallback to default logos
  const expandedLogo = logos?.logoWithName || "/images/logo.png";
  const collapsedLogo = logos?.logo || "/images/icon.png";

  // Auto-collapse sidebar on mobile screens
  const resizeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const manualToggleRef = useRef(false);
  const initialMountRef = useRef(true);
  
  // Track manual toggle
  const handleManualToggle = () => {
    manualToggleRef.current = true;
    toggleSidebar();
    // Reset manual toggle flag after a delay to allow resize handler to work again
    setTimeout(() => {
      manualToggleRef.current = false;
    }, 500);
  };
  
  useEffect(() => {
    const handleResize = () => {
      // Debounce resize to prevent multiple rapid toggles
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
      
      resizeTimeoutRef.current = setTimeout(() => {
        const width = window.innerWidth;
        // Only auto-collapse on small screens (< 1024px) and only on initial mount
        // Don't interfere if user manually toggled
        if (width < 1024 && !isCollapsed && initialMountRef.current && !manualToggleRef.current) {
          toggleSidebar();
        }
        initialMountRef.current = false; // Mark initial mount as complete
      }, 150); // Small debounce to prevent rapid toggles
    };

    // Check on mount
    handleResize();

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
    };
  }, [isCollapsed, toggleSidebar]);

  return (
    <aside
      className={cn(
        "w-[230px] h-screen bg-gray-100 dark:bg-gray-800 transition-all duration-300 ease-in-out text-gray-600 dark:text-gray-300 border-r border-gray-200 dark:border-gray-700 flex-shrink-0 flex flex-col",
        {
          "w-15": isCollapsed,
        }
      )}
    >
      <div className="flex-shrink-0">
        <div className="flex flex-col justify-center items-center">
          <Image
            src={expandedLogo}
            alt="logo"
            width={256}
            height={60}
            className={cn("py-4 px-6 w-full object-contain", { hidden: isCollapsed })}
            unoptimized={expandedLogo.startsWith("http")}
          />
          {!isCollapsed && orgDisplay ? (
            <div className="w-full px-6 -mt-1 pb-3 flex justify-center">
              <div className="inline-flex max-w-full items-center justify-center rounded-md bg-white/70 dark:bg-gray-700/60 px-2.5 py-1 text-sm font-semibold text-gray-700 dark:text-gray-200 shadow-sm border border-gray-200/70 dark:border-gray-600/50">
                <span className="truncate">{orgDisplay}</span>
              </div>
            </div>
          ) : null}
          <Image
            src={collapsedLogo}
            alt="logo"
            width={64}
            height={64}
            className={cn("size-10 mt-4 object-contain", { hidden: !isCollapsed })}
            unoptimized={collapsedLogo.startsWith("http")}
          />
        </div>
        <div className="relative h-8">
          <button
            className={cn(
              "absolute -right-3 bg-blue-600 h-6 w-6 rounded-full flex items-center justify-center text-white transition-all duration-300 ease-in-out",
              { "rotate-180": isCollapsed }
            )}
            onClick={handleManualToggle}
          >
            <ChevronLeft size={16} />
          </button>
        </div>
      </div>
      <nav className="flex flex-col gap-2 px-3 flex-1 min-h-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto">
          <ul className="space-y-1">
            {menues.map((menu) => (
              <MenuItem menu={menu} key={menu.name} />
            ))}
          </ul>
        </div>
        <div className="flex-shrink-0 pt-2 pb-2">
          <Separator className="bg-gray-300 dark:bg-gray-600" />
          {canViewProfile && (
          <Link
            className={cn("flex items-center gap-3 px-3 py-2 rounded-md mt-2 cursor-pointer", {
              "bg-gray-800 dark:bg-gray-700 text-white":
                  pathname === "/account-settings" || pathname.startsWith("/account-settings/"),
              "justify-center": isCollapsed,
            })}
            style={{ cursor: 'pointer' }}
            href="/account-settings"
          >
            <div
              className={cn("flex items-center justify-center", {
                "size-4": isCollapsed,
              })}
            >
              <Settings className="size-4" />
            </div>
            <span className={cn({ hidden: isCollapsed })}>Account Settings</span>
          </Link>
          )}

          <Button
            variant="ghost"
            className="w-full justify-start mt-2 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            onClick={async () => {
              try {
                console.log("Logout button clicked in sidebar");
                logout();
                // Force redirect to signin page
                window.location.href = "/signin";
              } catch (error) {
                console.error("Logout error:", error);
                // Fallback: clear everything and redirect
                localStorage.removeItem("access_token");
                sessionStorage.clear();
                window.location.href = "/signin";
              }
            }}
          >
            <LogOut className="size-4" />
            <span className={cn({ hidden: isCollapsed })}>Logout</span>
          </Button>
        </div>
      </nav>
    </aside>
  );
}
