"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useDashboardMetrics } from "@/hooks/use-learner-dashboard";
import { Loader2, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";

function formatHours(value: number): string {
  if (!Number.isFinite(value)) return "0";
  const n = Number(value);
  if (n % 1 === 0) return String(n);
  const s = n.toFixed(4).replace(/\.?0+$/, "");
  return s || "0";
}

function formatDayLabel(dateStr: string): string {
  const d = new Date(dateStr + "Z");
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}

export function ActivityHoursChart() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const { data: metrics, isLoading, error } = useDashboardMetrics();

  const trend = metrics?.recentActivityTrend;
  const buckets = trend?.data ?? [];
  const totalHours = trend?.totalHours ?? 0;

  const { displayData, maxHours } = useMemo(() => {
    if (!buckets.length) return { displayData: [], maxHours: 1 };
    const displayData = buckets.map((b) => ({
      date: b.date,
      hours: Number(b.hours) || 0,
      label: formatDayLabel(b.date),
      tooltip: b.hours < 1
        ? `${Math.round(b.hours * 60)}m`
        : `${formatHours(b.hours)}h`,
    }));
    const maxVal = Math.max(...displayData.map((d) => d.hours));
    const maxHours = maxVal <= 0 ? 1 : maxVal;
    return { displayData, maxHours };
  }, [buckets]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg lg:text-xl font-semibold text-foreground">
            Activity Hours
          </h3>
          <p className="text-xs lg:text-sm text-muted-foreground mt-0.5">
            Last 7 days · Total {formatHours(totalHours)}h
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <TrendingUp className="w-4 h-4" />
          <span className="text-xs font-medium">Daily activity</span>
        </div>
      </div>

      <Card className="border border-border/80 shadow-sm overflow-hidden">
        <CardContent className="p-4 lg:p-6">
          {isLoading && (
            <div className="flex items-center justify-center h-44 min-h-[176px]">
              <Loader2 className="w-7 h-7 animate-spin text-primary" />
              <span className="ml-2 text-sm text-muted-foreground">
                Loading activity...
              </span>
            </div>
          )}

          {!isLoading && error && (
            <div className="flex flex-col items-center justify-center h-44 min-h-[176px] text-center">
              <p className="text-sm text-muted-foreground">
                Unable to load activity data
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Try again later
              </p>
            </div>
          )}

          {!isLoading && !error && displayData.length === 0 && (
            <div className="flex flex-col items-center justify-center h-44 min-h-[176px] text-center">
              <p className="text-sm text-muted-foreground">
                No activity in the last 7 days
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Start learning to see your activity here
              </p>
            </div>
          )}

          {!isLoading && !error && displayData.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-end justify-between gap-2 h-36">
                {displayData.map((item, index) => {
                  const heightPercent = maxHours > 0 ? (item.hours / maxHours) * 100 : 0;
                  const isHovered = hoveredIndex === index;
                  return (
                    <div
                      key={item.date}
                      className="flex-1 flex flex-col items-center gap-2 min-w-0"
                    >
                      <div className="w-full flex flex-col items-center flex-1 justify-end relative">
                        {/* Tooltip */}
                        {isHovered && (
                          <div
                            className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-10 px-2.5 py-1.5 rounded-md bg-popover text-popover-foreground text-xs font-medium shadow-md border border-border"
                            role="tooltip"
                          >
                            {item.tooltip}
                            <span className="block text-muted-foreground font-normal">
                              {item.label}
                            </span>
                          </div>
                        )}
                        <div
                          className="w-full max-w-[48px] rounded-t-md transition-all duration-200 ease-out bg-primary/90 hover:bg-primary min-h-[4px]"
                          style={{
                            height: `${Math.max(heightPercent, 2)}%`,
                          }}
                          onMouseEnter={() => setHoveredIndex(index)}
                          onMouseLeave={() => setHoveredIndex(null)}
                          aria-label={`${item.label}: ${item.tooltip}`}
                        />
                      </div>
                      <span className="text-[10px] lg:text-xs text-muted-foreground truncate w-full text-center">
                        {new Date(item.date + "Z").toLocaleDateString(undefined, { weekday: "short" })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
