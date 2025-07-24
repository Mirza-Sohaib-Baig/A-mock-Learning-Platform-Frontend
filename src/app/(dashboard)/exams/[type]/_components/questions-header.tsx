"use client";

import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";

export function QuestionsHeader() {
  return (
    <div className="mb-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <h2 className="text-[14px] font-semibold text-black">Question Library</h2>
      </div>
      <div className="flex items-center gap-4">
        {/* Domain Dropdown */}
        <div className="relative">
          <button className="flex h-[30px] w-[165px] items-center justify-between rounded-[5px] border border-[#EEEEEE] bg-[#FAFAFA] px-3 py-1.5 text-[12px] font-medium text-[#666]">
            <span>Domain</span>
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
        
        {/* Create Question Button */}
        <Button 
          className="h-[32px] w-[134px] rounded-[5px] bg-[#333] px-4 py-1.5 text-[12px] font-medium text-white hover:bg-[#333]/90"
        >
          Create Question
        </Button>
      </div>
    </div>
  );
}
