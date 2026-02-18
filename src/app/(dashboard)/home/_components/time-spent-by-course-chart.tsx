"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useDashboardMetrics } from "@/hooks/use-learner-dashboard";
import { Loader2, Clock, BookOpen, TrendingUp, CheckCircle2 } from "lucide-react";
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

const BAR_COLORS = [
  "bg-blue-500",
  "bg-indigo-500",
  "bg-violet-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-cyan-500",
  "bg-fuchsia-500",
];

export function TimeSpentByCourseChart() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const { data: metrics, isLoading, error } = useDashboardMetrics();

  const items = metrics?.timeSpentByCourse ?? [];
  const totalHours = useMemo(() => {
    return items.reduce((sum, i) => sum + (Number(i.hours) || 0), 0);
  }, [items]);
  const maxHours = useMemo(() => {
    if (items.length === 0) return 1;
    return Math.max(...items.map((i) => Number(i.hours) || 0), 0.5);
  }, [items]);

  return (
    <div className="space-y-4">
      {/* Section header — cleaner and more inviting */}
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/25">
          <Clock className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-foreground lg:text-xl">
            Time spent by course
          </h3>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Your all-time learning hours per course
          </p>
        </div>
      </div>

      <Card className="overflow-hidden border border-border/80 bg-card shadow-sm transition-shadow hover:shadow-md">
        <CardContent className="p-0">
          {isLoading && (
            <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 py-14">
              <div className="rounded-full bg-muted/80 p-3">
                <Loader2 className="h-7 w-7 animate-spin text-primary" />
              </div>
              <span className="text-sm font-medium text-muted-foreground">
                Loading your progress…
              </span>
            </div>
          )}

          {!isLoading && error && (
            <div className="flex min-h-[200px] flex-col items-center justify-center gap-2 py-12 text-center">
              <div className="rounded-full bg-destructive/10 p-3">
                <BookOpen className="h-6 w-6 text-destructive/80" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">
                Could not load time by course
              </p>
              <p className="text-xs text-muted-foreground">
                Please try again later
              </p>
            </div>
          )}

          {!isLoading && !error && items.length === 0 && (
            <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 py-12 text-center">
              <div className="rounded-full bg-muted p-4">
                <TrendingUp className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">
                No course activity yet
              </p>
              <p className="max-w-[260px] text-xs text-muted-foreground">
                Enroll in a course and start learning to see your time here.
              </p>
            </div>
          )}

          {!isLoading && !error && items.length > 0 && (
            <div className="divide-y divide-border/60">
              {items.map((item, index) => {
                const hours = Number(item.hours) || 0;
                const status = (item.status ?? "").toLowerCase();
                const isComplete = status === "complete" || status === "completed";
                // Completed courses: bar always 100%; others: scale by hours
                const widthPercent = isComplete
                  ? 100
                  : maxHours > 0
                    ? (hours / maxHours) * 100
                    : 0;
                const percentOfTotal =
                  totalHours > 0 ? (hours / totalHours) * 100 : 0;
                const isHovered = hoveredIndex === index;
                const title = item.courseTitle || "Untitled course";
                const barColor = isComplete
                  ? "bg-emerald-500"
                  : BAR_COLORS[index % BAR_COLORS.length];
                const rank = index + 1;
                const isTopThree = rank <= 3;

                return (
                  <div
                    key={item.courseId}
                    className="group relative transition-colors"
                    onMouseEnter={() => setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                  >
                    <div
                      className={`flex flex-col gap-2 px-4 py-3 transition-colors sm:flex-row sm:items-center sm:gap-4 lg:px-6 lg:py-4 ${
                        isHovered ? "bg-muted/40" : ""
                      }`}
                    >
                      {/* Rank badge for top 3 */}
                      <div className="flex items-center gap-3 sm:gap-4">
                        {isTopThree ? (
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold tabular-nums ${
                              rank === 1
                                ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400"
                                : rank === 2
                                  ? "bg-slate-200 text-slate-700 dark:bg-slate-500/30 dark:text-slate-300"
                                  : "bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-500"
                            }`}
                          >
                            {rank}
                          </span>
                        ) : (
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center text-xs font-medium tabular-nums text-muted-foreground">
                            {rank}
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p
                            className="truncate text-sm font-medium text-foreground"
                            title={title}
                          >
                            {truncate(title, 48)}
                          </p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2">
                            {isComplete && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-1.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Completed
                              </span>
                            )}
                            <span
                              className={`text-xs font-semibold tabular-nums ${
                                isHovered
                                  ? "text-foreground"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {formatHours(hours)}
                            </span>
                            {totalHours > 0 && !isComplete && (
                              <span className="text-xs text-muted-foreground">
                                · {percentOfTotal.toFixed(0)}% of total
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Bar */}
                      <div className="flex shrink-0 items-center gap-3 sm:w-48 lg:w-56">
                        <div className="relative h-3 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className={`h-full rounded-full ${barColor} transition-all duration-500 ease-out group-hover:opacity-95 min-w-[6px]`}
                            style={{
                              width: `${Math.max(widthPercent, 3)}%`,
                            }}
                            role="progressbar"
                            aria-valuenow={hours}
                            aria-valuemin={0}
                            aria-valuemax={maxHours}
                            aria-label={`${title}: ${formatHours(hours)}`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
