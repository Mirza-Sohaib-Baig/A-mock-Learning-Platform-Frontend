import { useEffect, useState } from 'react';

/**
 * Custom hook for debounced search functionality
 * @param initialValue - Initial search value
 * @param delay - Delay in milliseconds (default: 500ms)
 * @returns Object containing search value, debounced value, and setter function
 */
export function useDebouncedSearch(initialValue: string = '', delay: number = 500) {
  const [searchValue, setSearchValue] = useState(initialValue);
  const [debouncedValue, setDebouncedValue] = useState(initialValue);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(searchValue);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [searchValue, delay]);

  return {
    searchValue,
    debouncedValue,
    setSearchValue,
  };
}
