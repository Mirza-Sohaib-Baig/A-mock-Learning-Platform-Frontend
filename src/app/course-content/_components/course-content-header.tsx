"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MoonIcon, SunIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CourseContentHeader() {
  return (
    <header className="h-[68px] bg-white border-b border-[#E4E4E4] flex items-center justify-between px-6 sticky top-0 z-50">
      {/* Course Title */}
      <h1 className="text-base font-semibold text-black">
        Fundamentals of Python
      </h1>

      {/* User Actions */}
      <div className="flex items-center gap-3">
        {/* Theme Toggle */}
        <div className="flex items-center bg-[#F5F5F5] rounded-full p-1">
          {/* Sun/Day Mode */}
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#155BE9] to-[#BD23EF] flex items-center justify-center">
            <SunIcon className="w-4 h-4 text-white" />
          </div>
          {/* Moon/Dark Mode */}
          <div className="w-8 h-8 rounded-full bg-[#F5F5F5] flex items-center justify-center">
            <MoonIcon className="w-4 h-4 text-[#333333]" />
          </div>
        </div>

        {/* Profile Avatar */}
        <Avatar className="w-8 h-8">
          <AvatarImage src="https://github.com/shadcn.png" alt="profile" />
          <AvatarFallback className="bg-[#D9D9D9] text-black text-xs">
            JH
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
