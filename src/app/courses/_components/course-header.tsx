import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Moon, Sun } from "lucide-react";

interface CourseHeaderProps {
  courseName: string;
}

export function CourseHeader({ courseName }: CourseHeaderProps) {
  return (
    <header className="h-[68px] bg-white border-b border-[#E4E4E4] flex items-center justify-between px-6">
      <div className="flex items-center gap-6">
        <h1 className="text-base font-bold text-black">{courseName}</h1>
      </div>
      
      <div className="flex items-center gap-4">
        {/* Theme Toggle */}
        <div className="flex items-center bg-[#F5F5F5] rounded-full p-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 rounded-full bg-gradient-to-r from-[#155BE9] to-[#BD23EF] text-white p-0"
          >
            <Sun className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 rounded-full text-[#333333] p-0"
          >
            <Moon className="h-4 w-4" />
          </Button>
        </div>
        
        {/* User Avatar */}
        <Avatar className="h-8 w-8">
          <AvatarImage src="" />
          <AvatarFallback className="bg-[#D9D9D9]">U</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
