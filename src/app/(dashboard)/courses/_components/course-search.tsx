import { LuSearch } from "react-icons/lu";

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
  return (
    <div className="mb-6 w-full max-w-xs">
      <div className="relative">
        <span className="absolute left-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center rounded-md w-6 h-6 bg-gradient-to-t from-[#A259FF] to-[#46C6F9]">
          <LuSearch className="text-white text-base" />
        </span>
        <input
          type="text"
          placeholder={placeholder}
          className={`w-full pl-9 pr-3 py-2 rounded-md border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 placeholder-gray-400 ${
            isLoading || disabled ? "opacity-50 cursor-not-allowed" : ""
          }`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={isLoading || disabled}
        />
        {isLoading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          </div>
        )}
      </div>
    </div>
  );
}
