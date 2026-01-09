import { useSidebar } from "@/hooks/use-sidebar";
import { cn } from "@/lib/utils";
import { Menu } from "@/types/menues";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { iconMap } from "@/lib/icon-mapper";

export function MenueItem({ menu, level = 0 }: { menu: Menu; level?: number }) {
  const pathname = usePathname();
  const { isCollapsed } = useSidebar();
  const [isExpanded, setIsExpanded] = useState(false);

  const hasChildren = menu.children && menu.children.length > 0;
  
  // Check if this specific menu item is active
  const isActive = menu.path === pathname;
  
  // Check if any child menu is active
  const hasActiveChild = hasChildren && menu.children?.some((child) => child.path === pathname);
  
  // For parent menus, only consider active if they have an active child
  // For child menus, consider active if they match the current path exactly
  const isParentActive = hasChildren ? hasActiveChild : isActive;

  // Get the appropriate icon for special menu items
  const getMenuIcon = () => {
    if (menu.name === "Back to Courses") {
      return <ArrowLeft className="h-4 w-4 text-blue-600" />;
    }
    if (menu.name === "Log Out") {
      return <ArrowRight className="h-4 w-4 text-gray-500" />;
    }
    
    // Handle icon from dynamic menu
    if (menu.icon) {
      // If it's already a React component (JSX element), return it
      if (typeof menu.icon === 'object') {
        return menu.icon;
      }
      // If it's a string (icon name), get the component from iconMap
      if (typeof menu.icon === 'string') {
        const IconComponent = iconMap[menu.icon as keyof typeof iconMap];
        return IconComponent ? <IconComponent className="size-4" /> : null;
      }
    }
    
    return null;
  };



  const handleToggle = (e: React.MouseEvent) => {
    if (hasChildren && !isCollapsed) {
      e.preventDefault();
      setIsExpanded(!isExpanded);
    }
  };

  return (
    <li>
      <div className="relative">
        <Link
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-md transition-colors cursor-pointer",
            {
              "bg-[#2D3238] text-white": isParentActive && level === 0,
              "bg-[#EBEBEB] text-gray-600": isActive && level > 0,
              "text-gray-600 hover:bg-gray-200": !isParentActive && !isActive,
              "justify-center": isCollapsed,
              "ml-4": level > 0,
            }
          )}
          style={{ cursor: 'pointer' }}
          href={hasChildren ? "#" : menu.path}
          key={menu.name}
          onClick={handleToggle}
        >
          {getMenuIcon() && (
            <div
              className={cn("flex items-center justify-center", {
                "size-4": isCollapsed,
              })}
            >
              {getMenuIcon()}
            </div>
          )}
          <span className={cn("flex-1", { hidden: isCollapsed })}>
            {menu.name}
          </span>
          {hasChildren && !isCollapsed && (
            <div className="flex items-center transition-transform duration-200">
              <ChevronDown
                className={cn("size-4 transition-transform duration-200", {
                  "rotate-180": isExpanded,
                })}
              />
            </div>
          )}
        </Link>
      </div>
      {hasChildren && !isCollapsed && (
        <div
          className={cn(
            "overflow-hidden transition-all duration-300 ease-in-out",
            isExpanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
          )}
        >
          <ul className="mt-1 space-y-1">
            {menu.children?.map((child) => (
              <MenueItem menu={child} key={child.name} level={level + 1} />
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}
