import { cn } from "@/lib/utils";
import { ReactNode } from "react";
import Link from "next/link";

interface MetricCardWithBreakdownProps {
  title: string;
  total: number;
  active: number;
  inactive: number;
  icon: ReactNode;
  backgroundColor: string;
  iconBackgroundColor: string;
  className?: string;
  formatNumber: (num: number) => string;
  activeLabel?: string;
  inactiveLabel?: string;
  /** When true, only total and active are shown; inactive is hidden */
  hideInactive?: boolean;
  href?: string;
}

export function MetricCardWithBreakdown({
  title,
  total,
  active,
  inactive,
  icon,
  backgroundColor,
  iconBackgroundColor,
  className,
  formatNumber,
  activeLabel = "Active",
  inactiveLabel = "Inactive",
  hideInactive = false,
  href,
}: MetricCardWithBreakdownProps) {
  const content = (
    <div
      className={cn(
        "w-full h-[110px] rounded-[12px] flex items-center px-6 gap-5 shadow-sm",
        href && "cursor-pointer hover:opacity-90 transition-opacity"
      )}
      style={{ backgroundColor }}
    >
        <div
          className="w-[50px] h-[50px] rounded-[12px] flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: iconBackgroundColor }}
        >
          <div className="text-white">{icon}</div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[#989898] dark:text-gray-400 text-[13px] font-medium leading-normal mb-1">
            {title}
          </div>
          <div className="text-black dark:text-foreground text-[18px] font-semibold leading-normal mb-1">
            {formatNumber(total)}
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-600 dark:text-muted-foreground">
            <span className="text-green-600 dark:text-green-400 font-medium">
              {activeLabel}: {formatNumber(active)}
            </span>
            {!hideInactive && (
              <>
                <span className="text-gray-400 dark:text-gray-500">•</span>
                <span className="text-gray-500 dark:text-gray-400 font-medium">
                  {inactiveLabel}: {formatNumber(inactive)}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
  );

  if (href) {
    return (
      <div className={cn("relative w-full", className)}>
        <Link href={href} className="block">
          {content}
        </Link>
      </div>
    );
  }

  return (
    <div className={cn("relative w-full", className)}>
      {content}
    </div>
  );
}

