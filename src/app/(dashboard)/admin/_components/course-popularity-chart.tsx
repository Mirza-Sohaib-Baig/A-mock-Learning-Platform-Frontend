"use client";

import { useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { Dropdown, type DropdownOption } from "./dropdown";

const data = [
  { name: "AI & ML", value: 480, color: "#1A59C5" },
  { name: "Mobile Development", value: 480, color: "#9333EA" },
  { name: "Web Development", value: 320, color: "#FC9F09" },
  { name: "UI/UX Design", value: 320, color: "#1CD00C" },
  { name: "Data Science", value: 450, color: "#16B4A2" },
];

const timeOptions: DropdownOption[] = [
  { label: "1 Month", value: "1month" },
  { label: "3 Months", value: "3months" },
  { label: "6 Months", value: "6months" },
  { label: "12 Months", value: "12months" },
  { label: "All Time", value: "alltime" },
];

export function CoursePopularityChart() {
  const [selectedPeriod, setSelectedPeriod] = useState("12months");

  return (
    <section className="w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-black font-semibold text-sm">
          Course Popularity & Trends
        </h2>
        <Dropdown
          options={timeOptions}
          defaultValue="12months"
          onSelect={setSelectedPeriod}
        />
      </div>

      <div className="w-full rounded-[10px] border border-[#E4E4E4] bg-white p-6">
        <div className="flex flex-col lg:flex-row items-center gap-8">
          {/* Chart Container */}
          <div className="relative flex-shrink-0">
            <div className="w-[200px] h-[200px] lg:w-[180px] lg:h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={0}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>

              {/* Center Text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-black text-2xl font-semibold">5</div>
                <div className="text-gray-500 text-xs font-medium">Courses</div>
              </div>
            </div>
          </div>

          {/* Separator line on large screens */}
          <div className="hidden lg:block w-px h-24 bg-gray-200"></div>

          {/* Legend */}
          <div className="flex-1 w-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.map((item, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded flex-shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-black text-sm font-medium truncate">
                      {item.name}
                    </div>
                    <div className="text-gray-500 text-xs">
                      {item.value} Learner{item.value !== 1 ? "s" : ""}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
