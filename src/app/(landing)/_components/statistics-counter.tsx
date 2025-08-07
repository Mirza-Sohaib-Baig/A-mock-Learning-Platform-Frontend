"use client";

import { useEffect, useState } from "react";

interface StatisticProps {
  value: string;
  label: string;
  className?: string;
}

function StatisticCard({ value, label, className = "" }: StatisticProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={`flex flex-col items-center justify-center gap-4 ${className}`}>
      <div
        className={`text-center text-4xl font-semibold leading-none bg-gradient-to-r from-[rgba(5,97,238,0.85)] to-[rgba(186,36,237,0.85)] bg-clip-text text-transparent transition-all duration-1000 ${
          isVisible ? 'opacity-100 transform translate-y-0' : 'opacity-0 transform translate-y-4'
        }`}
      >
        <span>{value}</span>
      </div>
      <div className="text-center  font-normal leading-none text-[#4A4A4A]">
        {label}
      </div>
    </div>
  );
}

export function StatisticsCounter() {
  return (
    <div className="flex flex-col sm:flex-row w-full max-w-[1160px] justify-center items-center gap-4 sm:gap-6 lg:gap-9 rounded-lg bg-white p-4 sm:p-7 shadow-xs border border-gray-100">
      <StatisticCard
        value="95%"
        label="Learner Satisfaction"
        className="w-full max-w-[190px]"
      />
      <StatisticCard
        value="2.5x"
        label="Faster Upskilling Cycles"
        className="w-full max-w-[226px]"
      />
      <StatisticCard
        value="40%"
        label="Increase in Performance Ratings"
        className="w-full max-w-[306px]"
      />
      <StatisticCard
        value="500+"
        label="Organizations Trained"
        className="w-full max-w-[207px]"
      />
    </div>
  );
}
