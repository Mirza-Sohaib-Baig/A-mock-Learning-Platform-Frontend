"use client";

import { cn } from "@/lib/utils";

interface CaseSegmentControlProps {
  tabs: { key: string; label: string }[];
  activeTab: string;
  onTabChange: (key: string) => void;
}

export function CaseSegmentControl({
  tabs,
  activeTab,
  onTabChange,
}: CaseSegmentControlProps) {
  return (
    <div className="inline-flex items-center bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onTabChange(tab.key)}
          className={cn(
            "px-4 py-2 text-sm font-medium transition-all rounded-md whitespace-nowrap",
            activeTab === tab.key
              ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 font-semibold shadow-sm"
              : "bg-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

