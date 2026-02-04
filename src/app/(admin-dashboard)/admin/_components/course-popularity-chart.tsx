"use client";

import { adminDashboardApi } from "@/services/admin-dashboard-api";
import { CoursePopularityData } from "@/types/admin-dashboard";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from "recharts";


interface CoursePopularityChartProps {
  data: CoursePopularityData;
  organizationId?: string;
  isAdmin?: boolean; // Flag to determine if user is admin (not superadmin)
}

export function CoursePopularityChart({ data: initialData, organizationId, isAdmin }: CoursePopularityChartProps) {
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
  const chartData = (dataToUse?.courses || []).map((course) => ({
    name: course.courseName.length > 20 ? course.courseName.substring(0, 20) + '...' : course.courseName,
    fullName: course.courseName,
    learnersEnrolled: course.learnersEnrolled
  }));

  return (
    <section className="w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-black dark:text-foreground font-semibold text-sm">
          Course Popularity & Trends
        </h2>
      </div>

      <div className="w-full rounded-[10px] border border-[#E4E4E4] dark:border-border bg-white dark:bg-card p-6">
        {isLoading ? (
          <div className="flex items-center justify-center h-48">
            <div className="text-gray-500 dark:text-muted-foreground">Loading chart data...</div>
          </div>
        ) : chartData.length > 0 ? (
          <div className="w-full">
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E4" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  tick={{ fontSize: 12 }}
                  stroke="#666"
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  stroke="#666"
                />
                <Tooltip 
                  formatter={(value: number) => [`${value} Learners`, 'Learners Enrolled']}
                  labelFormatter={(label) => {
                    const fullCourse = chartData.find(c => c.name === label || c.name.startsWith(label));
                    return fullCourse?.fullName || label;
                  }}
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #E4E4E4',
                    borderRadius: '8px',
                    padding: '8px'
                  }}
                />
                <Legend />
                <Bar 
                  dataKey="learnersEnrolled" 
                  fill="#1A59C5"
                  radius={[8, 8, 0, 0]}
                  name="Learners Enrolled"
                />
              </BarChart>
            </ResponsiveContainer>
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
