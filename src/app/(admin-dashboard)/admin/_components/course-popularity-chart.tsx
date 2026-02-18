"use client";

import { adminDashboardApi } from "@/services/admin-dashboard-api";
import { CoursePopularityData } from "@/types/admin-dashboard";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from "recharts";
import { Loader2, TrendingUp, BookOpen, Users, Award, Sparkles } from "lucide-react";
import { useState } from "react";
import { Tooltip as UITooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";


interface CoursePopularityChartProps {
  data: CoursePopularityData;
  organizationId?: string;
  isAdmin?: boolean; // Flag to determine if user is admin (not superadmin)
}

export function CoursePopularityChart({ data: initialData, organizationId, isAdmin }: CoursePopularityChartProps) {
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  // Always use "alltime" period - no dropdown needed
  const selectedPeriod = "alltime";

  // Fetch filtered data when organization changes (only for superadmin)
  // For admin, use the data passed directly (no API call needed)
  const { data: filteredData, isLoading } = useQuery({
    queryKey: ['course-popularity', selectedPeriod, organizationId, isAdmin],
    queryFn: async () => {
      // For all time, don't send any date parameters
      const params: any = {
        isAdmin: isAdmin === true // Pass the actual isAdmin value
      };
      
      // Add organizationId if provided and not "all"
      if (organizationId && organizationId !== "all") {
        params.organizationId = organizationId;
      }
      
      // Call the API to get fresh data (only for superadmin)
      console.log('Course Popularity API Call:', { selectedPeriod, params, isAdmin });
      return await adminDashboardApi.getCoursePopularity(params);
    },
    enabled: !isAdmin, // Only fetch if not admin (admin uses initialData)
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // For admin, use initialData directly; for superadmin, use filteredData
  const dataToUse = isAdmin ? initialData : (filteredData || initialData);

  // Transform API data to chart format for bar chart
  const chartData = (dataToUse?.courses || []).map((course, index) => ({
    name: course.courseName.length > 25 ? course.courseName.substring(0, 25) + '...' : course.courseName,
    fullName: course.courseName,
    learnersEnrolled: course.learnersEnrolled,
    learnersCompleted: course.learnersCompleted,
    index: index
  })).sort((a, b) => b.learnersEnrolled - a.learnersEnrolled); // Sort by learners enrolled descending

  // Modern gradient colors for bars with vibrant colors
  const getBarColor = (index: number, total: number, isHovered: boolean) => {
    // Top 3 courses get premium gradient colors
    if (index === 0) return isHovered ? '#8B5CF6' : '#6366F1'; // Purple/Indigo for #1
    if (index === 1) return isHovered ? '#3B82F6' : '#2563EB'; // Blue for #2
    if (index === 2) return isHovered ? '#06B6D4' : '#0891B2'; // Cyan for #3
    
    // Rest get blue shades
    if (index < 6) return isHovered ? '#60A5FA' : '#3B82F6';
    return isHovered ? '#93C5FD' : '#60A5FA';
  };

  // Calculate percentage for each course
  const maxLearners = Math.max(...chartData.map(c => c.learnersEnrolled), 1);
  const chartDataWithPercent = chartData.map(course => ({
    ...course,
    percentage: (course.learnersEnrolled / maxLearners) * 100
  }));

  // Premium custom tooltip component
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const rank = chartData.findIndex(c => c.fullName === data.fullName) + 1;
      const isTopThree = rank <= 3;
      
      return (
        <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50 rounded-xl shadow-2xl p-4 min-w-[240px] ring-1 ring-black/5 dark:ring-white/10">
          <div className="flex items-start gap-3 mb-3">
            {isTopThree && (
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                rank === 1 ? 'bg-gradient-to-br from-yellow-400 to-orange-500' :
                rank === 2 ? 'bg-gradient-to-br from-gray-300 to-gray-400' :
                'bg-gradient-to-br from-amber-600 to-amber-700'
              }`}>
                <Award className="w-4 h-4 text-white" />
              </div>
            )}
            <div className="flex-1">
              <p className="font-bold text-sm text-gray-900 dark:text-gray-100 mb-1">
                {data.fullName}
              </p>
              {isTopThree && (
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                  #{rank} Most Popular
                </span>
              )}
            </div>
          </div>
          <div className="pt-3 border-t border-gray-200 dark:border-gray-700 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"></div>
                <span className="text-xs text-gray-600 dark:text-gray-400">Learners Enrolled</span>
              </div>
              <span className="text-base font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {payload[0].value.toLocaleString()}
              </span>
            </div>
            {data.learnersCompleted !== undefined && data.learnersCompleted !== null && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  <span className="text-xs text-gray-600 dark:text-gray-400">Learners Completed</span>
                </div>
                <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                  {Number(data.learnersCompleted).toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  // Custom label for Y-axis - show whole numbers only
  const formatYAxisLabel = (value: number) => {
    if (value >= 1000) {
      return `${Math.round(value / 1000)}K`;
    }
    return Math.round(value).toString();
  };

  // Calculate proper Y-axis ticks - no duplicates, proper increments
  const calculateYTicks = () => {
    if (chartData.length === 0) return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    
    const maxValue = Math.max(...chartData.map(c => c.learnersEnrolled), 0);
    if (maxValue === 0) return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    
    // Calculate nice step size for clean increments
    const range = maxValue;
    const targetTicks = 10; // Aim for ~10 ticks
    const roughStep = range / targetTicks;
    
    // Find appropriate step size (1, 2, 5, 10, 20, 50, 100, etc.)
    const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
    const normalizedStep = roughStep / magnitude;
    
    let step;
    if (normalizedStep < 1.5) step = magnitude;
    else if (normalizedStep < 3) step = 2 * magnitude;
    else if (normalizedStep < 7) step = 5 * magnitude;
    else step = 10 * magnitude;
    
    // Ensure step is at least 1
    if (step < 1) step = 1;
    
    // Generate unique ticks starting from 0
    const ticks: number[] = [];
    const maxTick = Math.ceil(maxValue / step) * step;
    
    for (let i = 0; i <= maxTick; i += step) {
      ticks.push(Math.round(i));
    }
    
    // Remove duplicates (in case of rounding issues)
    return [...new Set(ticks)].sort((a, b) => a - b);
  };

  const totalLearners = chartData.reduce((sum, course) => sum + course.learnersEnrolled, 0);
  const avgLearners = chartData.length > 0 ? Math.round(totalLearners / chartData.length) : 0;

  return (
    <section className="w-full">
      {/* Premium Header with Glassmorphism */}
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 rounded-2xl blur-xl"></div>
        <div className="relative bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-800/50 rounded-2xl p-4 shadow-lg">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl blur opacity-50"></div>
                <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
              </div>
              <div>
                {dataToUse?.complete !== undefined && dataToUse.complete !== null ? (
                  <UITooltip>
                    <TooltipTrigger asChild>
                      <h2 className="text-lg font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-gray-100 dark:to-gray-300 bg-clip-text text-transparent cursor-help">
                        Course Popularity & Trends
                      </h2>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="text-xs">
                      Complete: {Number(dataToUse.complete).toLocaleString()}
                    </TooltipContent>
                  </UITooltip>
                ) : (
                  <h2 className="text-lg font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-gray-100 dark:to-gray-300 bg-clip-text text-transparent">
                    Course Popularity & Trends
                  </h2>
                )}
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Real-time enrollment analytics
                </p>
              </div>
            </div>
            {dataToUse?.filterPeriod && (
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-500" />
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/30 dark:to-blue-900/30 px-4 py-2 rounded-full border border-purple-200 dark:border-purple-800">
                  {dataToUse.filterPeriod}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modern Chart Container with Glassmorphism */}
      <div className="relative w-full">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 rounded-3xl blur-2xl"></div>
        <div className="relative rounded-3xl border border-gray-200/50 dark:border-gray-800/50 bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl shadow-2xl overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-[500px] gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full blur-xl opacity-50 animate-pulse"></div>
              <Loader2 className="relative h-10 w-10 animate-spin text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-600" />
            </div>
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Loading chart data...</div>
          </div>
        ) : chartData.length > 0 ? (
          <div className="w-full p-6 lg:p-8">
            <ResponsiveContainer width="100%" height={480}>
              <BarChart 
                data={chartDataWithPercent} 
                margin={{ top: 30, right: 40, left: 20, bottom: 90 }}
                barCategoryGap="20%"
                onMouseMove={(state) => {
                  if (state?.activeTooltipIndex !== undefined) {
                    setHoveredBar(state.activeTooltipIndex);
                  }
                }}
                onMouseLeave={() => setHoveredBar(null)}
              >
                <defs>
                  {/* Premium gradients for top 3 */}
                  <linearGradient id="gradient1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity={1} />
                    <stop offset="100%" stopColor="#6366F1" stopOpacity={1} />
                  </linearGradient>
                  <linearGradient id="gradient2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity={1} />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity={1} />
                  </linearGradient>
                  <linearGradient id="gradient3" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06B6D4" stopOpacity={1} />
                    <stop offset="100%" stopColor="#0891B2" stopOpacity={1} />
                  </linearGradient>
                  <linearGradient id="gradientBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#60A5FA" stopOpacity={1} />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity={1} />
                  </linearGradient>
                  <linearGradient id="gradientLight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#93C5FD" stopOpacity={1} />
                    <stop offset="100%" stopColor="#60A5FA" stopOpacity={1} />
                  </linearGradient>
                </defs>
                <CartesianGrid 
                  strokeDasharray="3 3" 
                  stroke="#E5E7EB" 
                  vertical={false}
                  className="dark:stroke-gray-800"
                  opacity={0.5}
                />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={110}
                  tick={{ 
                    fontSize: 11,
                    fill: '#6B7280',
                    fontWeight: 500,
                    className: 'dark:fill-gray-400'
                  }}
                  stroke="#9CA3AF"
                  className="dark:stroke-gray-600"
                  interval={0}
                />
                <YAxis 
                  tick={{ 
                    fontSize: 11,
                    fill: '#6B7280',
                    fontWeight: 500,
                    className: 'dark:fill-gray-400'
                  }}
                  stroke="#9CA3AF"
                  className="dark:stroke-gray-600"
                  tickFormatter={formatYAxisLabel}
                  width={70}
                  domain={[0, 'auto']}
                  allowDecimals={false}
                  ticks={calculateYTicks()}
                  interval={0}
                />
                <Tooltip 
                  content={<CustomTooltip />}
                  cursor={{ 
                    fill: 'rgba(99, 102, 241, 0.08)',
                    stroke: 'rgba(99, 102, 241, 0.3)',
                    strokeWidth: 2
                  }}
                />
                <Bar 
                  dataKey="learnersEnrolled" 
                  radius={[12, 12, 0, 0]}
                  name="Learners Enrolled"
                  animationDuration={1000}
                  animationBegin={0}
                  animationEasing="ease-out"
                >
                  {chartDataWithPercent.map((entry, index) => {
                    const isHovered = hoveredBar === index;
                    const isTopThree = index < 3;
                    let fillColor = getBarColor(index, chartData.length, isHovered);
                    
                    // Use gradients for top 3
                    if (index === 0) fillColor = 'url(#gradient1)';
                    else if (index === 1) fillColor = 'url(#gradient2)';
                    else if (index === 2) fillColor = 'url(#gradient3)';
                    else if (index < 6) fillColor = 'url(#gradientBlue)';
                    else fillColor = 'url(#gradientLight)';
                    
                    return (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={fillColor}
                        style={{
                          filter: isHovered ? 'brightness(1.15) drop-shadow(0 4px 12px rgba(99, 102, 241, 0.4))' : 'none',
                          transition: 'all 0.3s ease',
                        }}
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            
            {/* Premium Summary Stats with Glassmorphism */}
            {chartData.length > 0 && (
              <div className="mt-8 pt-8 border-t border-gradient-to-r from-transparent via-gray-200 dark:via-gray-800 to-transparent">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Total Courses Card */}
                  <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20 border border-blue-200/50 dark:border-blue-800/50 p-5 hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-blue-400/20 rounded-full blur-2xl"></div>
                    <div className="relative flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                        <BookOpen className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Total Courses</p>
                        <p className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                          {chartData.length}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Total Learners Card */}
                  <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/30 dark:to-purple-900/20 border border-purple-200/50 dark:border-purple-800/50 p-5 hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-purple-400/20 rounded-full blur-2xl"></div>
                    <div className="relative flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                        <Users className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Total Learners</p>
                        <p className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-700 bg-clip-text text-transparent">
                          {totalLearners.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Top Course Card */}
                  <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-50 to-orange-100/50 dark:from-amber-950/30 dark:to-orange-900/20 border border-amber-200/50 dark:border-amber-800/50 p-5 hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-amber-400/20 rounded-full blur-2xl"></div>
                    <div className="relative flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                        <Award className="w-7 h-7 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Top Course</p>
                        <p className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate">
                          {chartData[0]?.name || 'N/A'}
                        </p>
                        <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold mt-0.5">
                          {chartData[0]?.learnersEnrolled.toLocaleString()} learners
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-[500px] gap-6 p-8">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded-full blur-2xl opacity-50"></div>
              <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center border border-gray-200 dark:border-gray-700">
                <BookOpen className="w-10 h-10 text-gray-400 dark:text-gray-600" />
              </div>
            </div>
            <div className="text-center max-w-md">
              <p className="text-base font-bold text-gray-900 dark:text-gray-100 mb-2">
                No course data available
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                Course popularity data will appear here once courses are created and learners start enrolling
              </p>
            </div>
          </div>
        )}
        </div>
      </div>
    </section>
  );
}
