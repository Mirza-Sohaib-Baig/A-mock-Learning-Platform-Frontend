"use client";

import { Button } from "@/components/ui/button";
import { CreateQuestionDialog } from "./create-question-dialog";

interface QuestionsHeaderProps {
  onCreateQuestion?: (data: any) => void;
  isLoading?: boolean;
  examId?: string;
  categories?: Array<{ key: string; value: string; label: string }>;
  isLoadingCategories?: boolean;
  onSuccess?: () => void;
  courseName?: string;
  courseId?: string;
  examCategory?: string;
}

export function QuestionsHeader({ 
  onCreateQuestion, 
  isLoading = false, 
  examId,
  categories = [],
  isLoadingCategories = false,
  onSuccess,
  courseName,
  courseId,
  examCategory
}: QuestionsHeaderProps) {
  return (
    <div className="mb-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <h2 className="text-[14px] font-semibold text-black">
          Question Library
        </h2>
      </div>
      
      <div className="flex items-center gap-4">
        {/* Create Question Button with Dialog */}
        <CreateQuestionDialog 
          onCreateQuestion={onCreateQuestion}
          isLoading={isLoading}
          examId={examId}
          categories={Array.isArray(categories) ? categories : []}
          isLoadingCategories={isLoadingCategories}
          onSuccess={onSuccess}
          courseName={courseName}
          courseId={courseId}
          examCategory={examCategory}
        >
          <Button 
            variant="secondary" 
            disabled={!examId}
            title={!examId ? "Please complete exam details first" : "Create a new question"}
          >
            Create Question
          </Button>
        </CreateQuestionDialog>
      </div>
    </div>
  );
}
