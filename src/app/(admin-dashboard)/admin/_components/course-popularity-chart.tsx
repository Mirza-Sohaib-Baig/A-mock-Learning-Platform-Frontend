"use client";

import { adminDashboardApi } from "@/services/admin-dashboard-api";
import { CoursePopularityData } from "@/types/admin-dashboard";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { Dropdown, type DropdownOption } from "./dropdown";

const timeOptions: DropdownOption[] = [
  { label: "This Month", value: "thismonth" },
  { label: "Last Month", value: "lastmonth" },
  { label: "This Year", value: "thisyear" },
  { label: "Last Year", value: "lastyear" },
  { label: "3 Months", value: "3months" },
  { label: "6 Months", value: "6months" },
  { label: "12 Months", value: "12months" },
  { label: "All Time", value: "alltime" },
];

// Color palette for courses
const colors = ["#1A59C5", "#9333EA", "#FC9F09", "#1CD00C", "#16B4A2", "#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEAA7"];

interface CoursePopularityChartProps {
  data: CoursePopularityData;
}

export function CoursePopularityChart({ data: initialData }: CoursePopularityChartProps) {
  const [selectedPeriod, setSelectedPeriod] = useState("alltime");

  // Fetch filtered data when period changes
  const { data: filteredData, isLoading } = useQuery({
    queryKey: ['course-popularity', selectedPeriod],
    queryFn: async () => {
      // Convert period to API parameters
      const now = new Date();
      let params: any = {};
      
      switch (selectedPeriod) {
        case "alltime":
          // For all time, don't send any date parameters
          break;
        case "thismonth":
          // Use month parameter for current month
          const currentMonth = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
          params.month = currentMonth;
          break;
        case "lastmonth":
          // Use month parameter for last month
          const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          const lastMonthStr = lastMonth.getFullYear() + '-' + String(lastMonth.getMonth() + 1).padStart(2, '0');
          params.month = lastMonthStr;
          break;
        case "thisyear":
          // Use year parameter for current year
          params.year = now.getFullYear().toString();
          break;
        case "lastyear":
          // Use year parameter for last year
          params.year = (now.getFullYear() - 1).toString();
          break;
        case "3months":
          const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
          params.startDate = threeMonthsAgo.toISOString().split('T')[0];
          params.endDate = now.toISOString().split('T')[0];
          break;
        case "6months":
          const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
          params.startDate = sixMonthsAgo.toISOString().split('T')[0];
          params.endDate = now.toISOString().split('T')[0];
          break;
        case "12months":
          const twelveMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 12, now.getDate());
          params.startDate = twelveMonthsAgo.toISOString().split('T')[0];
          params.endDate = now.toISOString().split('T')[0];
          break;
      }
      
      // Always call the API to get fresh data
      console.log('Course Popularity API Call:', { selectedPeriod, params });
      return await adminDashboardApi.getCoursePopularity(params);
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Transform API data to chart format
  const chartData = (filteredData?.courses || []).map((course, index) => ({
    name: course.courseName,
    value: course.learnersEnrolled,
    color: colors[index % colors.length]
  }));

  return (
    <section className="w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-black dark:text-foreground font-semibold text-sm">
          Course Popularity & Trends
        </h2>
        <Dropdown
          options={timeOptions}
          defaultValue="alltime"
          onSelect={setSelectedPeriod}
        />
      </div>

      <div className="w-full rounded-[10px] border border-[#E4E4E4] dark:border-border bg-white dark:bg-card p-6">
        {isLoading ? (
          <div className="flex items-center justify-center h-48">
            <div className="text-gray-500 dark:text-muted-foreground">Loading chart data...</div>
          </div>
        ) : chartData.length > 0 ? (
          <div className="flex flex-col lg:flex-row items-center gap-8">
            {/* Chart Container */}
            <div className="relative flex-shrink-0">
              <div className="w-[200px] h-[200px] lg:w-[180px] lg:h-[180px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={0}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>

                {/* Center Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-black dark:text-foreground text-2xl font-semibold">{chartData.length}</div>
                  <div className="text-gray-500 dark:text-muted-foreground text-xs font-medium">Courses</div>
                </div>
              </div>
            </div>

            {/* Separator line on large screens */}
            <div className="hidden lg:block w-px h-24 bg-gray-200 dark:bg-border"></div>

            {/* Legend */}
            <div className="flex-1 w-full">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {chartData.map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded flex-shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-black dark:text-foreground text-sm font-medium truncate">
                        {item.name}
                      </div>
                      <div className="text-gray-500 dark:text-muted-foreground text-xs">
                        {item.value} Learner{item.value !== 1 ? "s" : ""}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-48">
            <div className="text-gray-500 dark:text-muted-foreground">No course data available for the selected period</div>
          </div>
        )}
      </div>
    </section>
  );
}
