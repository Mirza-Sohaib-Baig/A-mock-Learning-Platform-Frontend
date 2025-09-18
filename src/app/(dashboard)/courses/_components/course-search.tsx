import { useEffect, useState } from "react";
import { LuSearch, LuX } from "react-icons/lu";

interface CourseSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  isLoading?: boolean;
  disabled?: boolean;
}

export function CourseSearch({
  value,
  onChange,
  placeholder,
  isLoading = false,
  disabled = false,
}: CourseSearchProps) {
  const [localSearchValue, setLocalSearchValue] = useState(value);

  // Sync local state when external value changes (e.g., when search is cleared externally)
  useEffect(() => {
    setLocalSearchValue(value);
  }, [value]);

  const handleSearch = () => {
    onChange(localSearchValue);
  };

  const handleClear = () => {
    setLocalSearchValue("");
    onChange("");
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // Call onChange on every keystroke for debounced search
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setLocalSearchValue(newValue);
    onChange(newValue); // This will trigger the debounced search
  };

  return (
    <div className="mb-6 w-full max-w-xs">
      <div className="relative">
        <button
          onClick={handleSearch}
          disabled={isLoading || disabled}
          className="absolute left-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center rounded-md w-6 h-6 bg-gradient-to-t from-[#A259FF] to-[#46C6F9] hover:from-[#9147FF] hover:to-[#3BB5E8] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <LuSearch className="text-white text-base" />
        </button>
        <input
          type="text"
          placeholder={placeholder}
          className={`w-full pl-9 ${localSearchValue ? 'pr-9' : 'pr-3'} py-2 rounded-md border border-gray-200 bg-white text-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-100 placeholder-gray-400 ${
            isLoading || disabled ? "opacity-50 cursor-not-allowed" : ""
          }`}
          value={localSearchValue}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
          disabled={isLoading || disabled}
        />
        {localSearchValue && !isLoading && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <LuX className="text-base" />
          </button>
        )}
        {isLoading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          </div>
        )}
      </div>
    </div>
  );
}
