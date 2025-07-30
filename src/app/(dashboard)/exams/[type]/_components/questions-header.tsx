"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CreateQuestionDialog } from "./create-question-dialog";

interface QuestionsHeaderProps {
  onCreateQuestion?: (data: any) => void;
  isLoading?: boolean;
  examId?: string;
  categories?: Array<{ key: string; value: string; label: string }>;
  isLoadingCategories?: boolean;
}

export function QuestionsHeader({ 
  onCreateQuestion, 
  isLoading = false, 
  examId,
  categories = [],
  isLoadingCategories = false
}: QuestionsHeaderProps) {
  const [selectedDomain, setSelectedDomain] = useState<string>("");



  return (
    <div className="mb-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <h2 className="text-[14px] font-semibold text-black">
          Question Library
        </h2>
      </div>
      <div className="flex items-center gap-4">
        {/* Domain Dropdown */}
        <Select value={selectedDomain} onValueChange={setSelectedDomain}>
          <SelectTrigger className="h-[30px] w-[165px] rounded-[5px] border border-[#EEEEEE] bg-[#FAFAFA] px-3 py-1.5 text-[12px] font-medium text-[#666] hover:bg-[#FAFAFA] focus:ring-0 focus:ring-offset-0">
            <SelectValue placeholder="Domain" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="software-engineering">
              Software engineering
            </SelectItem>
            <SelectItem value="science">Science</SelectItem>
            <SelectItem value="politics">Politics</SelectItem>
          </SelectContent>
        </Select>

        {/* Create Question Button with Dialog */}
        <CreateQuestionDialog 
          onCreateQuestion={onCreateQuestion}
          isLoading={isLoading}
          examId={examId}
          categories={Array.isArray(categories) ? categories : []}
          isLoadingCategories={isLoadingCategories}
          onSuccess={() => {
            // Form will be reset by the dialog component
          }}
        >
          <Button variant="secondary">Create Question</Button>
        </CreateQuestionDialog>
      </div>
    </div>
  );
}
