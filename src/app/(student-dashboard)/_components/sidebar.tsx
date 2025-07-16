"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import {
  ChevronLeft,
  Home,
  Book,
  Bookmark,
  FileText,
  Settings,
  LogOut,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const menus = [
  {
    name: "Home",
    icon: <Home className="size-4" />,
    path: "/home",
  },
  {
    name: "Courses",
    icon: <Book className="size-4" />,
    path: "/courses",
  },
  {
    name: "Resources",
    icon: <Bookmark className="size-4" />,
    path: "/resources",
  },
  {
    name: "Exams",
    icon: <FileText className="size-4" />,
    path: "/exams",
  },
];

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  return (
    <aside
      className={cn(
        "w-[230px] h-screen bg-gray-100 transition-all duration-300 ease-in-out rounded-r-2xl text-gray-600",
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
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <ChevronLeft size={16} />
        </button>
      </div>
      <nav className="flex flex-col gap-2 px-3 h-[calc(100vh-120px)]">
        {menus.map((menu) => (
          <Link
            className={cn("flex items-center gap-3 px-3 py-2 rounded-md", {
              "bg-[#232731] text-white": pathname === menu.path,
              "justify-center": isCollapsed,
            })}
            href={menu.path}
            key={menu.name}
          >
            <div
              className={cn("flex items-center justify-center", {
                "size-4": isCollapsed,
              })}
            >
              {menu.icon}
            </div>
            <span className={cn({ hidden: isCollapsed })}>{menu.name}</span>
          </Link>
        ))}
        <Separator />
        <Link
          className={cn("flex items-center gap-3 px-3 py-2 rounded-md", {
            "bg-[#232731] text-white": pathname === "/settings",
            "justify-center": isCollapsed,
          })}
          href="/settings"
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
          className="w-full justify-start mt-auto"
          onClick={() => router.replace("/signin")}
        >
          <LogOut className="size-4" />
          <span className={cn({ hidden: isCollapsed })}>Logout</span>
        </Button>
      </nav>
    </aside>
  );
}
