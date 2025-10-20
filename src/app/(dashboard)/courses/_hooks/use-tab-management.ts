import { useDebouncedSearch } from "@/hooks/use-debounced-search";
import { useCallback, useState } from "react";

export interface TabConfig {
  key: string;
  label: string;
  apiValue: string;
}

const filterTabs: TabConfig[] = [
  {
    key: "all-available",
    label: "All Available Courses",
    apiValue: "all-available",
  },
  { key: "popular", label: "Popular Courses", apiValue: "popular" },
  { key: "favorites", label: "Favorites", apiValue: "favorites" },
  { key: "enrolled", label: "Enrolled courses", apiValue: "enrolled" },
];

interface UseTabManagementReturn {
  activeTab: string;
  search: string;
  debouncedSearch: string;
  tabs: TabConfig[];
  setActiveTab: (tab: string) => void;
  setSearch: (search: string) => void;
  clearSearch: () => void;
  getSearchPlaceholder: () => string;
  getActiveTabApiValue: () => string;
}

export function useTabManagement(): UseTabManagementReturn {
  const [activeTab, setActiveTab] = useState("all-available");

  // Use debounced search hook
  const {
    searchValue: search,
    debouncedValue: debouncedSearch,
    setSearchValue: setSearch,
  } = useDebouncedSearch("", 3000);

  const clearSearch = useCallback(() => {
    setSearch("");
  }, []);

  const getSearchPlaceholder = useCallback(() => {
    if (activeTab === "favorites") {
      return "Search in favorites...";
    }
    if (activeTab === "popular") {
      return "Search popular courses...";
    }
    if (activeTab === "enrolled") {
      return "Search enrolled courses...";
    }
    return "Search courses...";
  }, [activeTab]);

  const getActiveTabApiValue = useCallback(() => {
    const tab = filterTabs.find((t) => t.key === activeTab);
    return tab?.apiValue || "all-available";
  }, [activeTab]);

  return {
    activeTab,
    search,
    debouncedSearch,
    tabs: filterTabs,
    setActiveTab,
    setSearch,
    clearSearch,
    getSearchPlaceholder,
    getActiveTabApiValue,
  };
}
