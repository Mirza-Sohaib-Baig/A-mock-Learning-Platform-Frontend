"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { cn } from "@/lib/utils";
import {
  BarChart3,
  Book,
  CalendarCheck,
  ChevronLeft,
  ClipboardCheck,
  FolderOpen,
  Home,
  LogOut,
  MessageCircle,
  Settings,
  TrendingUp,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

const instructorMenues = [
  {
    name: "Home",
    icon: <Home className="size-4" />,
    path: "/instructor",
  },
  {
    name: "Users",
    icon: <Users className="size-4" />,
    path: "",
    children: [
      {
        name: "Manage Students",
        path: "/instructor/users",
      },
      {
        name: "Student Progress",
        path: "/instructor/users/progress",
      },
    ],
  },
  {
    name: "Courses",
    icon: <Book className="size-4" />,
    path: "/instructor/courses",
  },
  {
    name: "Assessments",
    icon: <ClipboardCheck className="size-4" />,
    path: "/instructor/assessments",
  },
  {
    name: "RQ Resilience",
    icon: <BarChart3 className="size-4" />,
    path: "/instructor/rq-resilience",
  },
  {
    name: "Resources",
    icon: <FolderOpen className="size-4" />,
    path: "/instructor/resources",
  },
  {
    name: "Report & Analytics",
    icon: <TrendingUp className="size-4" />,
    path: "/instructor/analytics",
  },
  {
    name: "Event & Sessions",
    icon: <CalendarCheck className="size-4" />,
    path: "/instructor/sessions",
  },
  {
    name: "Chats",
    icon: <MessageCircle className="size-4" />,
    path: "/instructor/chats",
  },
];

interface MenuItemProps {
  menu: {
    name: string;
    icon: React.ReactNode;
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
      // For now, navigate to first child
      router.push(menu.children[0].path);
    } else if (menu.path) {
      router.push(menu.path);
    }
  };

  return (
    <li>
      <button
        onClick={handleClick}
        className={cn(
          "w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition-colors",
          {
            "bg-gray-800 dark:bg-gray-700 text-white": isActive,
            "text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700":
              !isActive,
            "justify-center": isCollapsed,
          }
        )}
      >
        <div className="flex items-center justify-center">{menu.icon}</div>
        <span className={cn({ hidden: isCollapsed })}>{menu.name}</span>
      </button>
    </li>
  );
}

export function InstructorSidebar() {
  const { isCollapsed, toggleSidebar } = useSidebar();
  const { logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  // Auto-collapse sidebar on mobile screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024 && !isCollapsed) {
        // lg breakpoint
        toggleSidebar();
      }
    };

    // Check on mount
    handleResize();

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isCollapsed, toggleSidebar]);

  return (
    <aside
      className={cn(
        "w-[230px] h-screen bg-gray-100 dark:bg-gray-800 transition-all duration-300 ease-in-out text-gray-600 dark:text-gray-300 border-r border-gray-200 dark:border-gray-700 flex-shrink-0",
        {
          "w-15": isCollapsed,
        }
      )}
    >
      <div className="flex justify-center items-center">
        <Image
          src="/images/logo.png"
          alt="logo"
          width={140}
          height={29}
          className={cn("py-4 px-6 w-full", { hidden: isCollapsed })}
        />
        <Image
          src="/images/icon.png"
          alt="logo"
          width={50}
          height={50}
          className={cn("size-10 mt-4", { hidden: !isCollapsed })}
        />
      </div>
      <div className="relative h-8">
        <button
          className={cn(
            "absolute -right-3 bg-blue-600 h-6 w-6 rounded-full flex items-center justify-center text-white transition-all duration-300 ease-in-out",
            { "rotate-180": isCollapsed }
          )}
          onClick={toggleSidebar}
        >
          <ChevronLeft size={16} />
        </button>
      </div>
      <nav className="flex flex-col gap-2 px-3 h-[calc(100vh-120px)]">
        <ul className="space-y-1">
          {instructorMenues.map((menu) => (
            <MenuItem menu={menu} key={menu.name} />
          ))}
        </ul>
        <Separator className="bg-gray-300 dark:bg-gray-600" />
        <Link
          className={cn("flex items-center gap-3 px-3 py-2 rounded-md", {
            "bg-gray-800 dark:bg-gray-700 text-white":
              pathname === "/account-settings",
            "justify-center": isCollapsed,
          })}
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

        <Button
          variant="ghost"
          className="w-full justify-start mt-auto text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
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
      </nav>
    </aside>
  );
}
