"use client";

import { Card, CardContent } from "@/components/ui/card";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

interface ActivityData {
  month: string;
  hours: number;
  label: string;
  timeSpent?: string;
}

export function ActivityHoursChart() {
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [filterBy, setFilterBy] = useState<"month" | "year">("year");

  // Mock data for the chart
  const mockData: ActivityData[] = [
    { month: "Jan", hours: 45, label: "Jan", timeSpent: "45h 0m" },
    { month: "Feb", hours: 67, label: "Feb", timeSpent: "67h 0m" },
    { month: "Mar", hours: 93, label: "Mar", timeSpent: "93h 21m" },
    { month: "Apr", hours: 78, label: "Apr", timeSpent: "78h 0m" },
    { month: "May", hours: 89, label: "May", timeSpent: "89h 0m" },
    { month: "Jun", hours: 95, label: "Jun", timeSpent: "95h 0m" },
    { month: "Jul", hours: 82, label: "Jul", timeSpent: "82h 0m" },
    { month: "Aug", hours: 76, label: "Aug", timeSpent: "76h 0m" },
    { month: "Sep", hours: 88, label: "Sep", timeSpent: "88h 0m" },
    { month: "Oct", hours: 91, label: "Oct", timeSpent: "91h 0m" },
    { month: "Nov", hours: 85, label: "Nov", timeSpent: "85h 0m" },
    { month: "Dec", hours: 79, label: "Dec", timeSpent: "79h 0m" },
  ];

  const displayData = mockData.slice(0, 12);
  const maxHours = Math.max(...displayData.map((d) => d.hours));

  return (
    <div>
      <div className="flex items-center justify-between mb-3 lg:mb-4">
        <h3 className="text-lg lg:text-xl font-semibold">Activity Hours</h3>
        <div className="relative">
          <select
            value={filterBy}
            onChange={(e) => setFilterBy(e.target.value as "month" | "year")}
            className="text-xs lg:text-sm bg-gray-100 rounded-lg px-3 lg:px-4 py-1.5 lg:py-2 font-medium focus:outline-none focus:ring-2 focus:ring-blue-200 appearance-none pr-6 lg:pr-8"
          >
            <option value="year">12 Months</option>
            <option value="month">Current Month</option>
          </select>
          <ChevronDown className="w-3 h-3 lg:w-4 lg:h-4 text-gray-500 absolute right-1.5 lg:right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
        </div>
      </div>
      <Card>
        <CardContent className="p-4 lg:p-6">
          <div className="relative h-36 lg:h-48">
            {/* Y-axis labels */}
            <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-muted-foreground py-2 w-12 lg:w-14 z-10">
              <span>160 Hr</span>
              <span>120 Hr</span>
              <span>80 Hr</span>
              <span>40 Hr</span>
              <span>0 Hr</span>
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
                  className="absolute left-0 w-full border-t border-dashed border-border"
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
                      className="w-6 lg:w-12 bg-gradient-to-t from-purple-500 to-blue-400 rounded-t-md transition-all hover:from-purple-600 hover:to-blue-500 cursor-pointer"
                      style={{
                        height: `${Math.max(
                          (item.hours / maxHours) * 140,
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
                  <span className="text-xs text-muted-foreground mt-1 lg:mt-2">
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
