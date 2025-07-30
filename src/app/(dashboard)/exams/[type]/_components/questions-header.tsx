"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CreateQuestionDialog } from "./create-question-dialog";

interface QuestionsHeaderProps {
  onCreateQuestion?: (data: any) => void;
  isLoading?: boolean;
  examId?: string;
  categories?: Array<{ key: string; value: string; label: string }>;
  isLoadingCategories?: boolean;
  activeTab?: string;
  onTabChange?: (value: string) => void;
}

export function QuestionsHeader({ 
  onCreateQuestion, 
  isLoading = false, 
  examId,
  categories = [],
  isLoadingCategories = false,
  activeTab = "library",
  onTabChange
}: QuestionsHeaderProps) {
  return (
    <div className="mb-6 space-y-4">
      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={onTabChange}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="library" className="text-sm">
            Question Library
          </TabsTrigger>
          <TabsTrigger value="create" className="text-sm">
            Create Question
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-[14px] font-semibold text-black">
            {activeTab === "library" ? "Browse Question Library" : "Create New Question"}
          </h2>
        </div>
        
        {activeTab === "create" && (
          <div className="flex items-center gap-4">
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
        )}
      </div>
    </div>
  );
}
