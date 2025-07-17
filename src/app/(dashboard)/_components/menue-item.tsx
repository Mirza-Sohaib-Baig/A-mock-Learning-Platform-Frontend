import { Menu } from "@/types/menues";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { useSidebar } from "@/hooks/use-sidebar";

export function MenueItem({ menu }: { menu: Menu }) {
  const pathname = usePathname();
  const { isCollapsed } = useSidebar();

  return (
    <li>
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
      {menu.children && (
        <ul>
          {menu.children.map((child) => (
            <MenueItem menu={child} key={child.name} />
          ))}
        </ul>
      )}
    </li>
  );
}
