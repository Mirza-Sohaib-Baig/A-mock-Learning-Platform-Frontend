import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";

interface TabContentWrapperProps {
  children: React.ReactNode;
  categories?: Array<{ categoryId: string; name: string }>;
  selectedCategory?: string;
  onCategoryChange?: (categoryId: string) => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  // New props for additional filters
  selectedType?: string;
  onTypeChange?: (type: string) => void;
  selectedAccessLevel?: string;
  onAccessLevelChange?: (level: string) => void;
}

export function TabContentWrapper({
  children,
  categories = [],
  selectedCategory,
  onCategoryChange,
  searchValue = "",
  onSearchChange,
  selectedType,
  onTypeChange,
  selectedAccessLevel,
  onAccessLevelChange,
}: TabContentWrapperProps) {
  return (
    <div className="flex flex-col gap-4 mt-4">
      <div className="flex items-center gap-4">
        {/* Search Input with Icon */}
        <div className="relative flex-1 max-w-md">
          <div className="absolute left-[3px] top-1/2 -translate-y-1/2 w-6 h-6 bg-gradient-to-r from-[#155BE9] to-[#BD23EF] rounded-sm flex items-center justify-center">
            <Search className="h-3 w-3 text-white" />
          </div>
          <Input 
            type="text" 
            placeholder="Search Resources..." 
            className="pl-[37px] h-[30px] border-[#E4E4E4] dark:border-border"
            value={searchValue}
            onChange={(e) => onSearchChange?.(e.target.value)}
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex items-center gap-3">
          {/* Topics (Categories) */}
          <Select
            value={selectedCategory || "all"}
            onValueChange={(value) => onCategoryChange?.(value === "all" ? "" : value)}
          >
            <SelectTrigger className="w-[140px] h-10">
              <SelectValue placeholder="Topics" />
            </SelectTrigger>
            <SelectContent className="max-h-[300px]">
              <SelectItem value="all">All Topics</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.categoryId} value={category.categoryId}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Types */}
          <Select
            value={selectedType || "all"}
            onValueChange={(value) => onTypeChange?.(value === "all" ? "" : value)}
          >
            <SelectTrigger className="w-[120px] h-10">
              <SelectValue placeholder="Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="article">Article</SelectItem>
              <SelectItem value="video">Video</SelectItem>
              <SelectItem value="document">Document</SelectItem>
              <SelectItem value="link">Link</SelectItem>
              <SelectItem value="pdf">PDF</SelectItem>
              <SelectItem value="image">Image</SelectItem>
              <SelectItem value="audio">Audio</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>

          {/* Access Level */}
          <Select
            value={selectedAccessLevel || "all"}
            onValueChange={(value) => onAccessLevelChange?.(value === "all" ? "" : value)}
          >
            <SelectTrigger className="w-[140px] h-10">
              <SelectValue placeholder="Access Level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="free">Free</SelectItem>
              <SelectItem value="premium">Premium</SelectItem>
              <SelectItem value="business">For Business</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      {children}
    </div>
  );
}
