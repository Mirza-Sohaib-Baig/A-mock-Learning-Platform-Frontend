import { useSidebar } from "@/hooks/use-sidebar";
import { cn } from "@/lib/utils";
import { getIconComponent } from "@/lib/icon-mapper";
import { Menu } from "@/types/menues";
import { CircleChevronLeft, ChevronDown, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export function MenueItem({ menu, level = 0 }: { menu: Menu; level?: number }) {
  const pathname = usePathname();
  const { isCollapsed, setProfileMode } = useSidebar();
  const [isExpanded, setIsExpanded] = useState(false);

  const hasChildren = menu.children && menu.children.length > 0;

  // Helper function to check if a path is active
  const isPathActive = (menuPath: string, currentPath: string) => {
    if (menuPath === currentPath) return true;
    if (menuPath === "" || menuPath === "/") return false;
    return currentPath.startsWith(menuPath + "/");
  };

  const isActive = isPathActive(menu.path, pathname);
  const hasActiveChild =
    hasChildren &&
    menu.children?.some((child) => isPathActive(child.path, pathname));

  // Parent menu is active if it has an active child or if it's directly active
  const isParentActive = isActive || hasActiveChild;

  const handleToggle = (e: React.MouseEvent) => {
    if (hasChildren && !isCollapsed) {
      e.preventDefault();
      setIsExpanded(!isExpanded);
    }
  };

  const handleMenuClick = (e: React.MouseEvent) => {
    // If it's the "Back to Home" menu item, reset profile mode
    if (menu.name === "Back to Home") {
      setProfileMode(false);
    }
    
    // Call the original toggle handler
    handleToggle(e);
  };

  // Get the appropriate icon for profile menu items
  const getMenuIcon = () => {
    if (menu.name === "Back to Home") {
      return <CircleChevronLeft className="h-3 w-4 text-[#7D7D7D]" />;
    }
    if (menu.name === "Profile") {
      return <User className="size-4" />;
    }
    // If icon is a string (icon name), convert it to a React component
    if (typeof menu.icon === 'string') {
      return getIconComponent(menu.icon);
    }
    // If icon is already a React component, return it directly
    return menu.icon;
  };

  return (
    <li>
      <div className="relative">
        <Link
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-md transition-colors cursor-pointer",
            {
              // Special styling for "Back to Home" button
              "bg-[#F4F6F8] text-[#7D7D7D] hover:bg-[#EBEBEB] rounded-[5px] mx-0 mb-2 h-7 px-4": 
                menu.name === "Back to Home",
              // Regular menu item styling
              "bg-secondary text-white":
                (isParentActive && level === 0) || (isActive && level > 0) && menu.name !== "Back to Home",
              "text-foreground hover:bg-secondary hover:text-white":
                !isParentActive && !isActive && menu.name !== "Back to Home",
              "justify-center": isCollapsed,
              "ml-4": level > 0,
            }
          )}
          style={{ cursor: 'pointer' }}
          href={hasChildren ? "#" : menu.path}
          key={menu.name}
          onClick={handleMenuClick}
        >
          {(menu.icon || menu.name === "Back to Home" || menu.name === "Profile") && (
            <div
              className={cn("flex items-center justify-center", {
                "size-4": isCollapsed,
              })}
            >
              {getMenuIcon()}
            </div>
          )}
          <span className={cn("flex-1", { 
            hidden: isCollapsed,
            "text-xs font-medium": menu.name === "Back to Home"
          })}>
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
