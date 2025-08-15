import { useCallback, useState } from 'react';

export interface TabConfig {
  key: string;
  label: string;
}

const filterTabs: TabConfig[] = [
  { key: "all", label: "All Available Courses" },
  { key: "enrolled", label: "Enrolled Courses" },
  { key: "popular", label: "Popular Courses" },
  { key: "top", label: "Top Rated" },
  { key: "favorites", label: "Favorites" },
];

interface UseTabManagementReturn {
  activeTab: string;
  search: string;
  tabs: TabConfig[];
  setActiveTab: (tab: string) => void;
  setSearch: (search: string) => void;
  clearSearch: () => void;
  getSearchPlaceholder: () => string;
}

export function useTabManagement(): UseTabManagementReturn {
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");

  const clearSearch = useCallback(() => {
    setSearch("");
  }, []);

  const getSearchPlaceholder = useCallback(() => {
    if (activeTab === "favorites") {
      return "Search in favorites...";
    }
    return "Search courses...";
  }, [activeTab]);

  return {
    activeTab,
    search,
    tabs: filterTabs,
    setActiveTab,
    setSearch,
    clearSearch,
    getSearchPlaceholder,
  };
} 