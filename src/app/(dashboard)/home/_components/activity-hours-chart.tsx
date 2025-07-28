import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronDown } from "lucide-react";

interface ActivityData {
  month: string;
  hours: number;
  label: string;
  timeSpent?: string;
}

interface ActivityHoursChartProps {
  data: ActivityData[];
}

export function ActivityHoursChart({ data }: ActivityHoursChartProps) {
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const maxHours = Math.max(...data.map((d) => d.hours));

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold">Activity Hours</h3>
        <div className="relative">
          <select className="text-sm bg-gray-100 rounded-lg px-4 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-blue-200 appearance-none pr-8">
            <option>12 Months</option>
          </select>
          <ChevronDown className="w-4 h-4 text-gray-500 absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
        </div>
      </div>
      <Card>
        <CardContent className="p-6">
          <div className="relative h-48">
            {/* Y-axis labels */}
            <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-500 py-2 w-14 z-10">
              <span>160 Hr</span>
              <span>120 Hr</span>
              <span>80 Hr</span>
              <span>40 Hr</span>
              <span>0 Hr</span>
            </div>
            {/* Horizontal dashed grid lines */}
            <div className="absolute left-14 top-0 h-full w-[calc(100%-3.5rem)] z-0">
              {[
                { label: "160 Hr", percent: 0 },
                { label: "120 Hr", percent: 0.25 },
                { label: "80 Hr", percent: 0.5 },
                { label: "40 Hr", percent: 0.75 },
              ].map((line, idx) => (
                <div
                  key={line.label}
                  className="absolute left-0 w-full border-t border-dashed border-gray-300"
                  style={{ top: `calc(${line.percent} * 100%)` }}
                />
              ))}
            </div>
            {/* Chart area */}
            <div className="ml-14 h-full flex items-end justify-between gap-3 relative z-10">
              {data.map((item, index) => (
                <div
                  key={item.month}
                  className="flex flex-col items-center gap-2 flex-1 relative"
                >
                  {/* Bar */}
                  <div className="relative group w-full flex justify-center">
                    <div
                      className="w-12 bg-gradient-to-t from-blue-500 to-purple-400 rounded-t-md transition-all hover:from-blue-600 hover:to-purple-500 cursor-pointer"
                      style={{
                        height: `${Math.max(
                          (item.hours / maxHours) * 180,
                          12
                        )}px`,
                        minHeight: "12px",
                      }}
                      onMouseEnter={() => setHoveredBar(index)}
                      onMouseLeave={() => setHoveredBar(null)}
                    >
                      {/* Tooltip */}
                      {hoveredBar === index && (
                        <div className="absolute -top-14 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-3 py-2 rounded shadow-lg whitespace-nowrap z-10">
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
                  <span className="text-xs text-gray-500 mt-2">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
