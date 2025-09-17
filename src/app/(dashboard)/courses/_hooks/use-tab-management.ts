import { useDebouncedSearch } from '@/hooks/use-debounced-search';
import { useCallback, useState } from 'react';

export interface TabConfig {
  key: string;
  label: string;
  apiValue: string;
}

const filterTabs: TabConfig[] = [
  // Temporarily hiding other tabs - only showing enrolled courses
  // { key: "all-available", label: "All Available Courses", apiValue: "all-available" },
  { key: "enrolled", label: "Enrolled Courses", apiValue: "enrolled" },
  // { key: "popular", label: "Popular Courses", apiValue: "popular" },
  // { key: "top-rated", label: "Top Rated", apiValue: "top-rated" },
  // { key: "favorites", label: "Favorites", apiValue: "favorites" },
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
  const [activeTab, setActiveTab] = useState("enrolled");
  
  // Use debounced search hook
  const { searchValue: search, debouncedValue: debouncedSearch, setSearchValue: setSearch } = useDebouncedSearch("", 3000);

  const clearSearch = useCallback(() => {
    setSearch("");
  }, []);

  const getSearchPlaceholder = useCallback(() => {
    if (activeTab === "favorites") {
      return "Search in favorites...";
    }
    if (activeTab === "enrolled") {
      return "Search enrolled courses...";
    }
    return "Search courses...";
  }, [activeTab]);

  const getActiveTabApiValue = useCallback(() => {
    const tab = filterTabs.find(t => t.key === activeTab);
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