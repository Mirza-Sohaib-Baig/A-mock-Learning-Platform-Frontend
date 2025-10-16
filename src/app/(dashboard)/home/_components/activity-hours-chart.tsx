import { Card, CardContent } from "@/components/ui/card";
import { useActivityHours } from "@/hooks/use-learner-dashboard";
import { ChevronDown, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

interface ActivityData {
  month: string;
  hours: number;
  label: string;
  timeSpent?: string;
}

interface ActivityHoursChartProps {
  data?: ActivityData[]; // Make optional since we'll get from API
}

export function ActivityHoursChart({
  data: propData,
}: ActivityHoursChartProps) {
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [isLargeScreen, setIsLargeScreen] = useState(false);
  const [filterBy, setFilterBy] = useState<"month" | "year">("year");

  // Fetch activity hours from API
  const currentYear = new Date().getFullYear();
  const {
    data: apiData,
    isLoading,
    error,
  } = useActivityHours({
    filterBy,
    year: currentYear,
  });

  useEffect(() => {
    const checkScreenSize = () => {
      setIsLargeScreen(window.innerWidth >= 1540);
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);

    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // Debug API data structure
  console.log("🔍 Activity Hours API Data:", {
    apiData,
    dataArray: apiData?.data,
    isDataArray: Array.isArray(apiData?.data),
    dataLength: apiData?.data?.length,
    type: typeof apiData,
    isLoading,
    error,
  });

  // Transform API data to component format
  const transformedData: ActivityData[] = Array.isArray(apiData?.data)
    ? apiData.data.map((item: any) => {
        const date = new Date(item.date);
        const month = date.toLocaleDateString("en-US", { month: "short" });

        return {
          month,
          hours: item.hours,
          label: month,
          timeSpent:
            item.hours < 1
              ? `${Math.round(item.hours * 60)}m`
              : item.hours < 24
              ? `${Math.floor(item.hours)}h ${Math.round(
                  (item.hours % 1) * 60
                )}m`
              : `${Math.floor(item.hours / 24)}d ${Math.floor(
                  item.hours % 24
                )}h`,
        };
      })
    : [];

  // Use API data if available, otherwise use prop data only when API hasn't loaded yet
  const dataToUse = apiData ? transformedData : propData || [];

  // Show only 6 months on smaller screens, all 12 on larger screens (above 1540px)
  const displayData = dataToUse.slice(0, isLargeScreen ? 12 : 6);
  const maxHours =
    displayData.length > 0 ? Math.max(...displayData.map((d) => d.hours)) : 160;

  // Adjust max hours for better display of small values
  const adjustedMaxHours =
    maxHours < 1 ? Math.max(maxHours * 1.2, 0.8) : maxHours;

  console.log("📊 Chart Calculations:", {
    maxHours,
    adjustedMaxHours,
    displayData: displayData.map((d) => ({
      month: d.month,
      hours: d.hours,
      timeSpent: d.timeSpent,
    })),
    barHeightCalculation: displayData.map((d) => ({
      month: d.month,
      hours: d.hours,
      heightPercent: (d.hours / adjustedMaxHours) * 100,
      heightPx: Math.max((d.hours / adjustedMaxHours) * 140, 8),
    })),
    yAxisLabels:
      adjustedMaxHours < 1
        ? [
            `${Math.round(adjustedMaxHours * 60)}m`,
            `${Math.round(adjustedMaxHours * 60 * 0.75)}m`,
            `${Math.round(adjustedMaxHours * 60 * 0.5)}m`,
            `${Math.round(adjustedMaxHours * 60 * 0.25)}m`,
            "0m",
          ]
        : [
            `${adjustedMaxHours.toFixed(1)} Hr`,
            `${(adjustedMaxHours * 0.75).toFixed(1)} Hr`,
            `${(adjustedMaxHours * 0.5).toFixed(1)} Hr`,
            `${(adjustedMaxHours * 0.25).toFixed(1)} Hr`,
            "0 Hr",
          ],
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-3 lg:mb-4">
        <h3 className="text-lg lg:text-xl font-semibold">Activity Hours</h3>
        <div className="relative">
          <select
            value={filterBy}
            onChange={(e) => setFilterBy(e.target.value as "month" | "year")}
            className="text-xs lg:text-sm bg-gray-100 rounded-lg px-3 lg:px-4 py-1.5 lg:py-2 font-medium focus:outline-none focus:ring-2 focus:ring-blue-200 appearance-none pr-6 lg:pr-8"
            disabled={isLoading}
          >
            <option value="year">12 Months</option>
            <option value="month">Current Month</option>
          </select>
          <ChevronDown className="w-3 h-3 lg:w-4 lg:h-4 text-gray-500 absolute right-1.5 lg:right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
        </div>
      </div>
      <Card>
        <CardContent className="p-4 lg:p-6">
          {isLoading && (
            <div className="flex items-center justify-center h-36 lg:h-48">
              <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
              <span className="ml-2 text-sm text-gray-500">
                Loading activity data...
              </span>
            </div>
          )}
          {error && (
            <div className="flex items-center justify-center h-36 lg:h-48">
              <div className="text-center text-gray-500">
                <p className="text-sm">Failed to load activity data</p>
                <p className="text-xs mt-1">Using sample data</p>
              </div>
            </div>
          )}
          {!isLoading && displayData.length === 0 && (
            <div className="flex items-center justify-center h-36 lg:h-48">
              <div className="text-center text-gray-500">
                <p className="text-sm">No activity data available</p>
                <p className="text-xs mt-1">
                  Start learning to see your activity here
                </p>
              </div>
            </div>
          )}
          {!isLoading && displayData.length > 0 && (
            <div className="relative h-36 lg:h-48">
              {/* Y-axis labels */}
              <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-500 py-2 w-12 lg:w-14 z-10">
                {adjustedMaxHours < 1 ? (
                  <>
                    <span>{Math.round(adjustedMaxHours * 60)}m</span>
                    <span>{Math.round(adjustedMaxHours * 60 * 0.75)}m</span>
                    <span>{Math.round(adjustedMaxHours * 60 * 0.5)}m</span>
                    <span>{Math.round(adjustedMaxHours * 60 * 0.25)}m</span>
                    <span>0m</span>
                  </>
                ) : (
                  <>
                    <span>{adjustedMaxHours.toFixed(1)} Hr</span>
                    <span>{(adjustedMaxHours * 0.75).toFixed(1)} Hr</span>
                    <span>{(adjustedMaxHours * 0.5).toFixed(1)} Hr</span>
                    <span>{(adjustedMaxHours * 0.25).toFixed(1)} Hr</span>
                    <span>0 Hr</span>
                  </>
                )}
              </div>
              {/* Horizontal dashed grid lines */}
              <div className="absolute left-12 lg:left-14 top-0 h-full w-[calc(100%-3rem)] lg:w-[calc(100%-3.5rem)] z-0">
                {[
                  { percent: 0 },
                  { percent: 0.25 },
                  { percent: 0.5 },
                  { percent: 0.75 },
                ].map((line, idx) => (
                  <div
                    key={idx}
                    className="absolute left-0 w-full border-t border-dashed border-gray-300"
                    style={{ top: `calc(${line.percent} * 100%)` }}
                  />
                ))}
              </div>
              {/* Chart area */}
              <div className="ml-12 lg:ml-14 h-full flex items-end justify-between gap-1.5 lg:gap-3 relative z-10">
                {displayData.map((item, index) => (
                  <div
                    key={item.month}
                    className="flex flex-col items-center gap-1.5 lg:gap-2 flex-1 relative"
                  >
                    {/* Bar */}
                    <div className="relative group w-full flex justify-center">
                      <div
                        className="w-6 lg:w-12 bg-gradient-to-t from-blue-500 to-purple-400 rounded-t-md transition-all hover:from-blue-600 hover:to-purple-500 cursor-pointer"
                        style={{
                          height: `${Math.max(
                            (item.hours / adjustedMaxHours) * 140,
                            8
                          )}px`,
                          minHeight: "8px",
                        }}
                        onMouseEnter={() => setHoveredBar(index)}
                        onMouseLeave={() => setHoveredBar(null)}
                      >
                        {/* Tooltip */}
                        {hoveredBar === index && (
                          <div className="absolute -top-12 lg:-top-14 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 lg:px-3 py-1.5 lg:py-2 rounded shadow-lg whitespace-nowrap z-10">
                            <div className="text-center">
                              <div className="font-semibold">
                                {item.timeSpent || `${item.hours}h`}
                              </div>
                              <div className="opacity-75">Time Spent</div>
                            </div>
                            {/* Arrow */}
                            <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
                          </div>
                        )}
                      </div>
                    </div>
                    {/* Month label */}
                    <span className="text-xs text-gray-500 mt-1 lg:mt-2">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
