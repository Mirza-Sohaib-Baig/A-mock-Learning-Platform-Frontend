import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface TabContentWrapperProps {
  children: React.ReactNode;
  categories?: Array<{ categoryId: string; name: string }>;
  selectedCategory?: string;
  onCategoryChange?: (categoryId: string) => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
}

export function TabContentWrapper({
  children,
  categories = [],
  selectedCategory,
  onCategoryChange,
  searchValue = "",
  onSearchChange,
}: TabContentWrapperProps) {
  return (
    <div className="flex flex-col gap-3 mt-3">
      <div className="flex items-center justify-between">
        <Input 
          type="text" 
          placeholder="Search resources..." 
          className="w-full max-w-xs"
          value={searchValue}
          onChange={(e) => onSearchChange?.(e.target.value)}
        />

        <div className="flex items-center gap-2">
          <Select
            value={selectedCategory || "all"}
            onValueChange={(value) => onCategoryChange?.(value === "all" ? "" : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Categories" />
            </SelectTrigger>
            <SelectContent className="max-h-[300px]">
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.categoryId} value={category.categoryId}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      {children}
    </div>
  );
}
