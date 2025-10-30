import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface MetricCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  backgroundColor: string;
  iconBackgroundColor: string;
  className?: string;
}

export function MetricCard({
  title,
  value,
  icon,
  backgroundColor,
  iconBackgroundColor,
  className,
}: MetricCardProps) {
  return (
    <div className={cn("relative w-full", className)}>
      <div
        className="w-full h-[90px] rounded-[12px] flex items-center px-6 gap-5 shadow-sm"
        style={{ backgroundColor }}
      >
        <div
          className="w-[50px] h-[50px] rounded-[12px] flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: iconBackgroundColor }}
        >
          <div className="text-white">{icon}</div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[#989898] text-[13px] font-medium leading-normal mb-1 truncate">
            {title}
          </div>
          <div className="text-black text-[18px] font-semibold leading-normal truncate">
            {value}
          </div>
        </div>
      </div>
    </div>
  );
}
