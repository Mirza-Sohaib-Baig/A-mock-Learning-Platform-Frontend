import React from "react";
import { TabConfig } from "../_hooks/use-tab-management";

interface CourseTabsProps {
  tabs: TabConfig[];
  activeTab: string;
  onTabChange: (tab: string) => void;
  isLoading?: boolean;
  isTabLoading?: boolean;
}

export function CourseTabs({
  tabs,
  activeTab,
  onTabChange,
  isLoading = false,
  isTabLoading = false,
}: CourseTabsProps) {
  return (
    <div className="inline-flex items-center bg-[#f6f7f9] rounded-lg px-2 py-2 mb-4">
      {tabs.map((tab, idx) => (
        <React.Fragment key={tab.key}>
          <button
            className={`px-4 py-2 text-sm font-medium transition rounded-md
              ${
                activeTab === tab.key
                  ? "bg-white shadow text-gray-900 font-bold"
                  : "bg-transparent text-gray-500 hover:text-gray-700"
              }
              ${activeTab === tab.key ? "" : "hover:bg-gray-100"}
              ${isLoading ? "opacity-50 cursor-not-allowed" : ""}
            `}
            style={{
              border: "none",
              outline: "none",
            }}
            onClick={() => onTabChange(tab.key)}
            disabled={isLoading}
          >
            <div className="flex items-center gap-2">
              {tab.label}
              {isTabLoading && activeTab === tab.key && (
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
              )}
            </div>
          </button>
          {idx < tabs.length - 1 && (
            <div className="h-6 w-px bg-gray-200 mx-1" />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
