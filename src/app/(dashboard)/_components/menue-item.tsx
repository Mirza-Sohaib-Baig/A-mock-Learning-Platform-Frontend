import { Menu } from "@/types/menues";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { useSidebar } from "@/hooks/use-sidebar";
import { ChevronUp, ChevronDown } from "lucide-react";
import { useState } from "react";

export function MenueItem({ menu, level = 0 }: { menu: Menu; level?: number }) {
  const pathname = usePathname();
  const { isCollapsed } = useSidebar();
  const [isExpanded, setIsExpanded] = useState(false);

  const hasChildren = menu.children && menu.children.length > 0;
  const isActive = pathname === menu.path;
  const hasActiveChild =
    hasChildren && menu.children?.some((child) => pathname === child.path);
  const shouldBeExpanded = isActive || hasActiveChild;

  // Parent menu is active if it has an active child or if it's directly active
  const isParentActive = isActive || hasActiveChild;

  // Auto-expand if this menu or its children are active
  if (shouldBeExpanded && !isExpanded && !isCollapsed) {
    setIsExpanded(true);
  }

  const handleToggle = () => {
    if (hasChildren && !isCollapsed) {
      setIsExpanded(!isExpanded);
    }
  };

  return (
    <li>
      <div className="relative">
        <Link
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-md transition-colors",
            {
              "bg-[#2D3238] text-white": isParentActive && level === 0,
              "bg-[#EBEBEB] text-gray-600": isActive && level > 0,
              "text-gray-600 hover:bg-gray-200": !isParentActive && !isActive,
              "justify-center": isCollapsed,
              "pl-6": level > 0,
            }
          )}
          href={menu.path || "#"}
          key={menu.name}
          onClick={handleToggle}
        >
          <div
            className={cn("flex items-center justify-center", {
              "size-4": isCollapsed,
            })}
          >
            {menu.icon}
          </div>
          <span className={cn("flex-1", { hidden: isCollapsed })}>
            {menu.name}
          </span>
          {hasChildren && !isCollapsed && (
            <div className="flex items-center">
              {isExpanded ? (
                <ChevronUp className="size-4" />
              ) : (
                <ChevronDown className="size-4" />
              )}
            </div>
          )}
        </Link>
      </div>
      {hasChildren && isExpanded && !isCollapsed && (
        <ul className="mt-1">
          {menu.children?.map((child) => (
            <MenueItem menu={child} key={child.name} level={level + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}
