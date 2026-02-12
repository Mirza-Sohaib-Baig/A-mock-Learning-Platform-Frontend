"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useDashboardMetrics } from "@/hooks/use-learner-dashboard";
import { Loader2, BarChart3 } from "lucide-react";
import { useMemo, useState } from "react";

/** Show hours exactly as from API (no conversion), e.g. 0.003, 5.25, 42.75 */
function formatHours(value: number): string {
  if (!Number.isFinite(value)) return "0h";
  const n = Number(value);
  if (n % 1 === 0) return `${n}h`;
  const s = n.toFixed(4).replace(/\.?0+$/, "") || "0";
  return `${s}h`;
}

function truncate(str: string, max: number): string {
  if (str.length <= max) return str;
  return str.slice(0, max).trim() + "…";
}

export function TimeSpentByCourseChart() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const { data: metrics, isLoading, error } = useDashboardMetrics();

  const items = metrics?.timeSpentByCourse ?? [];
  const maxHours = useMemo(() => {
    if (items.length === 0) return 1;
    return Math.max(...items.map((i) => Number(i.hours) || 0), 0.5);
  }, [items]);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <BarChart3 className="w-5 h-5 text-muted-foreground" />
        <div>
          <h3 className="text-lg lg:text-xl font-semibold text-foreground">
            Time spent by course
          </h3>
          <p className="text-xs lg:text-sm text-muted-foreground mt-0.5">
            All-time learning hours per course
          </p>
        </div>
      </div>

      <Card className="border border-border/80 shadow-sm overflow-hidden">
        <CardContent className="p-4 lg:p-6">
          {isLoading && (
            <div className="flex items-center justify-center min-h-[200px] py-12">
              <Loader2 className="w-7 h-7 animate-spin text-primary" />
              <span className="ml-2 text-sm text-muted-foreground">
                Loading...
              </span>
            </div>
          )}

          {!isLoading && error && (
            <div className="flex flex-col items-center justify-center min-h-[160px] py-10 text-center">
              <p className="text-sm text-muted-foreground">
                Could not load time by course
              </p>
            </div>
          )}

          {!isLoading && !error && items.length === 0 && (
            <div className="flex flex-col items-center justify-center min-h-[160px] py-10 text-center">
              <p className="text-sm text-muted-foreground">
                No course activity yet
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Enroll and start learning to see time here
              </p>
            </div>
          )}

          {!isLoading && !error && items.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-col gap-4">
                {items.map((item, index) => {
                  const hours = Number(item.hours) || 0;
                  const widthPercent = maxHours > 0 ? (hours / maxHours) * 100 : 0;
                  const isHovered = hoveredIndex === index;
                  const title = item.courseTitle || "Untitled course";
                  return (
                    <div
                      key={item.courseId}
                      className="group"
                      onMouseEnter={() => setHoveredIndex(index)}
                      onMouseLeave={() => setHoveredIndex(null)}
                    >
                      <div className="flex items-center gap-3 mb-1.5">
                        <span
                          className="text-sm font-medium text-foreground truncate flex-1 min-w-0"
                          title={title}
                        >
                          {truncate(title, 50)}
                        </span>
                        <span className="text-xs font-semibold text-muted-foreground tabular-nums flex-shrink-0">
                          {formatHours(hours)}
                        </span>
                      </div>
                      <div className="h-2.5 lg:h-3 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary/80 group-hover:bg-primary transition-all duration-300 ease-out min-w-[4px]"
                          style={{ width: `${Math.max(widthPercent, 2)}%` }}
                          role="progressbar"
                          aria-valuenow={hours}
                          aria-valuemin={0}
                          aria-valuemax={maxHours}
                          aria-label={`${title}: ${formatHours(hours)}`}
                        />
                      </div>
                      {isHovered && (
                        <div
                          className="mt-1 text-xs text-muted-foreground"
                          role="tooltip"
                        >
                          {title} — {formatHours(hours)}
                        </div>
                      )}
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
