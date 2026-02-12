import { useDashboardMetrics } from "@/hooks/use-learner-dashboard";
import {
  BookOpen,
  Clock,
  Loader2,
  PlayCircle,
  Award,
  CheckCircle2,
} from "lucide-react";

interface OverviewCardsProps {
  enrolledCoursesCount?: number;
}

/** Format hours to match API exactly (e.g. 0.003, 0.006, 1.25, 42.75) */
function formatHours(value: number): string {
  if (!Number.isFinite(value)) return "0";
  const n = Number(value);
  // Show up to 4 decimals so small values (0.003, 0.006) match API response
  if (n % 1 === 0) return String(n);
  const s = n.toFixed(4);
  // Trim trailing zeros after decimal
  return s.replace(/\.?0+$/, "") || "0";
}

export function OverviewCards({ enrolledCoursesCount }: OverviewCardsProps) {
  const { data: metrics, isLoading, error } = useDashboardMetrics();

  const ongoingEnrolledCourses =
    metrics?.ongoingEnrolledCourses ?? enrolledCoursesCount ?? 0;
  const activeEnrolledCourses = metrics?.activeEnrolledCourses ?? 0;
  const certificatesEarned = metrics?.certificatesEarned ?? 0;
  const completedCourses = metrics?.completedCourses ?? 0;
  // Recent Activity: exactly from API (last 24h, in hours)
  const recentActivityHours =
    metrics?.recentActivityHours != null ? Number(metrics.recentActivityHours) : 0;

  // Time Spent: exactly from API — totalHours + daily, weekly, monthly (all numbers)
  const timeSpent = metrics?.timeSpent;
  const totalHours =
    timeSpent?.totalHours != null ? Number(timeSpent.totalHours) : 0;
  const dailyHours =
    timeSpent?.daily != null ? Number(timeSpent.daily) : 0;
  const weeklyHours =
    timeSpent?.weekly != null ? Number(timeSpent.weekly) : 0;
  const monthlyHours =
    timeSpent?.monthly != null ? Number(timeSpent.monthly) : 0;

  const timeSpentSubtitle = `Daily: ${formatHours(dailyHours)}h • Weekly: ${formatHours(weeklyHours)}h • Monthly: ${formatHours(monthlyHours)}h`;

  const cards: Array<{
    title: string;
    value: string;
    icon: JSX.Element;
    bg: string;
    iconBg: string;
    subtitle?: string;
  }> = [
    {
      title: "Ongoing Enrolled Courses",
      value: String(ongoingEnrolledCourses),
      icon: <BookOpen className="w-4 h-4 lg:w-5 lg:h-5 text-white" />,
      bg: "bg-blue-50",
      iconBg: "bg-blue-600",
    },
    {
      title: "Active Enrolled Courses",
      value: String(activeEnrolledCourses),
      icon: <PlayCircle className="w-4 h-4 lg:w-5 lg:h-5 text-white" />,
      bg: "bg-indigo-50",
      iconBg: "bg-indigo-600",
    },
    {
      title: "Certificates Earned",
      value: String(certificatesEarned),
      icon: <Award className="w-4 h-4 lg:w-5 lg:h-5 text-white" />,
      bg: "bg-amber-50",
      iconBg: "bg-amber-500",
    },
    {
      title: "Completed Courses",
      value: String(completedCourses),
      icon: <CheckCircle2 className="w-4 h-4 lg:w-5 lg:h-5 text-white" />,
      bg: "bg-emerald-50",
      iconBg: "bg-emerald-600",
    },
    {
      title: "Recent Activity (hrs, 24h)",
      value: formatHours(recentActivityHours),
      icon: <Clock className="w-4 h-4 lg:w-5 lg:h-5 text-white" />,
      bg: "bg-sky-50",
      iconBg: "bg-sky-600",
    },
    {
      title: "Time Spent (hrs, all-time)",
      value: formatHours(totalHours),
      icon: <Clock className="w-4 h-4 lg:w-5 lg:h-5 text-white" />,
      bg: "bg-purple-50",
      iconBg: "bg-purple-600",
      subtitle: timeSpentSubtitle,
    },
  ];

  return (
    <div>
      <h3 className="text-lg lg:text-xl font-semibold mb-3 lg:mb-4">
        Dashboard
      </h3>
      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
          <span className="ml-2 text-sm text-gray-500">
            Loading dashboard...
          </span>
        </div>
      )}
      {error && !isLoading && (
        <div className="text-center py-4 text-gray-500">
          <p className="text-sm">Failed to load metrics</p>
          <p className="text-xs mt-1">Showing defaults</p>
        </div>
      )}
      {!isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
          {cards.map((card) => (
            <div
              key={card.title}
              className={`flex items-center rounded-xl p-3 lg:p-4 ${card.bg}`}
            >
              <div
                className={`flex items-center justify-center w-8 h-8 lg:w-10 lg:h-10 rounded-lg mr-3 lg:mr-4 flex-shrink-0 ${card.iconBg}`}
              >
                {card.icon}
              </div>
              <div className="flex flex-col text-left min-w-0">
                <span className="text-xs lg:text-sm text-gray-500 truncate">
                  {card.title}
                </span>
                <span className="text-base lg:text-lg font-bold truncate">
                  {card.value}
                </span>
                {card.subtitle && (
                  <span className="text-[11px] lg:text-xs text-gray-700 font-medium mt-1 truncate bg-gray-100/80 dark:bg-gray-800/50 px-1.5 py-0.5 rounded">
                    {card.subtitle}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
