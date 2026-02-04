import { cn } from "@/lib/utils";
import { ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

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
        className="w-full h-[110px] rounded-[12px] flex items-center px-6 gap-5 shadow-sm"
        style={{ backgroundColor }}
      >
        <div
          className="w-[50px] h-[50px] rounded-[12px] flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: iconBackgroundColor }}
        >
          <div className="text-white">{icon}</div>
        </div>
        <div className="flex-1 min-w-0">
          {title.length > 18 ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <div
                  className="text-[#989898] dark:text-muted-foreground text-[13px] font-medium leading-normal mb-1 truncate"
                  title={title}
                >
                  {title}
                </div>
              </TooltipTrigger>
              <TooltipContent side="top" sideOffset={6}>
                {title}
              </TooltipContent>
            </Tooltip>
          ) : (
            <div
              className="text-[#989898] dark:text-gray-400 text-[13px] font-medium leading-normal mb-1 truncate"
              title={title}
            >
              {title}
            </div>
          )}
          <div className="text-black dark:text-foreground text-[18px] font-semibold leading-normal truncate">
            {value}
          </div>
        </div>
      </div>
    </div>
  );
}
