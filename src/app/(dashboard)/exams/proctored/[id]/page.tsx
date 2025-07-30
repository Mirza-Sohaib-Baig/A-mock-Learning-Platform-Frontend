"use client";

import React, { useState, useRef, useEffect } from "react";
import { Header, HeaderTitle } from "../../../_components/header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { examTabs } from "@/constants/exam-tabs";
import { DetailForm } from "../../[type]/_components/detail-form";
import { QuestionLibrary } from "../../[type]/_components/question-library";
import { QuestionLibraryBrowser } from "../../[type]/_components/question-library-browser";
import { ExamQuestionsSection } from "../../[type]/_components/exam-questions-section";
import { QuestionsHeader } from "../../[type]/_components/questions-header";

import { use } from "react";
import { ActionButtons } from "../../[type]/_components/action-buttons";
import { useProctoredExam } from "@/hooks/use-proctored-exam";
import { useQuestionLibrary } from "@/hooks/use-question-library";
import { CreateProctoredExamRequest } from "@/services/proctored-exam-api";
import { useQueryState } from "nuqs";
import { useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ExamType } from "@/types/exam-type";
import Preview from "../../[type]/_components/preview";
import { toast } from "sonner";

export default function EditProctoredExamPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: examId } = use(params);
  const [activeTab, setActiveTab] = useQueryState("tab", { defaultValue: examTabs[ExamType.PROCTORED][0].value });
  const [isExamCreated, setIsExamCreated] = useState(true); // Always true in edit mode
  const [isEditMode, setIsEditMode] = useState(true); // Always true in edit mode
  const formRef = useRef<{ submit: () => void } | null>(null);
  const router = useRouter();

  const queryClient = useQueryClient();
  
  const {
    createExam,
    isCreating,
    updateExamDetails,
    isUpdatingDetails,
    createQuestion,
    isCreatingQuestion,
    updateQuestion,
    isUpdatingQuestion,
    deleteQuestion,
    isDeletingQuestion,
    publishExam,
    isPublishing,
    exam,
    questions,
    preview,
    categories,
    isLoadingExam,
    isLoadingQuestions,
    isLoadingPreview,
    isLoadingCategories,
    examError,
    questionsError,
    previewError,
    categoriesError,
  } = useProctoredExam(examId);

  // Question library hook for refetching
  const { refetchQuestions } = useQuestionLibrary();

  const isLastTab = activeTab === "preview-publish";
  const currentTabIndex = examTabs[ExamType.PROCTORED].findIndex(tab => tab.value === activeTab);

  // Initialize exam data when in edit mode
  useEffect(() => {
    if (isEditMode && examId) {
      console.log("Edit mode detected, initializing proctored exam data for:", examId);
    }
  }, [isEditMode, examId]);

  const handleTabChange = (value: string) => {
    const currentTabIndex = examTabs[ExamType.PROCTORED].findIndex(tab => tab.value === activeTab);
    const targetTabIndex = examTabs[ExamType.PROCTORED].findIndex(tab => tab.value === value);
    
    if (targetTabIndex <= currentTabIndex + 1) {
      setActiveTab(value);
    }
  };

  const handleNext = () => {
    const currentIndex = examTabs[ExamType.PROCTORED].findIndex(tab => tab.value === activeTab);
    if (currentIndex < examTabs[ExamType.PROCTORED].length - 1) {
      setActiveTab(examTabs[ExamType.PROCTORED][currentIndex + 1].value);
    }
  };

  const handleBack = () => {
    const currentIndex = examTabs[ExamType.PROCTORED].findIndex(tab => tab.value === activeTab);
    if (currentIndex > 0) {
      setActiveTab(examTabs[ExamType.PROCTORED][currentIndex - 1].value);
    }
  };

  const handleCreateProctoredExam = (formData: {
    examTitle: string;
    examCategory: string;
    noOfAttempt: string;
    course: string;
    passingScore: string;
    examScore: string;
    examInstructions: string;
    duration: string;
    date: Date;
    description: string;
  }) => {
    console.log("handleCreateProctoredExam called", { isExamCreated, examId, formData });
    
    if (!isExamCreated) {
      // Create new exam
      console.log("Creating new proctored exam");
      const initialData: CreateProctoredExamRequest = {
        title: formData.examTitle,
        description: formData.description,
        examType: "proctored",
        examCategory: formData.examCategory as "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework",
        courseId: formData.course,
        duration: parseInt(formData.duration),
        examDate: formData.date.toISOString(),
        maxAttempts: parseInt(formData.noOfAttempt),
        passingScore: parseInt(formData.passingScore),
        instructions: formData.examInstructions,
      };

      createExam.mutate(initialData, {
        onSuccess: (data: any) => {
          console.log("Proctored exam created successfully:", data);
          const currentIndex = examTabs[ExamType.PROCTORED].findIndex(tab => tab.value === activeTab);
          if (currentIndex < examTabs[ExamType.PROCTORED].length - 1) {
            setActiveTab(examTabs[ExamType.PROCTORED][currentIndex + 1].value);
          }
        },
        onError: (error: any) => {
          console.error("Failed to create proctored exam:", error);
        }
      });
    } else {
      // Update existing exam details
      console.log("Updating existing proctored exam details");
      updateExamDetails.mutate({
        examId: examId!,
        data: {
          title: formData.examTitle,
          description: formData.description,
          examType: "proctored",
          examCategory: formData.examCategory as "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework",
          courseId: formData.course,
          duration: parseInt(formData.duration),
          examDate: formData.date.toISOString(),
          maxAttempts: parseInt(formData.noOfAttempt),
          passingScore: parseInt(formData.passingScore),
          instructions: formData.examInstructions,
        },
      }, {
        onSuccess: () => {
          console.log("Proctored exam details updated successfully");
          const currentIndex = examTabs[ExamType.PROCTORED].findIndex(tab => tab.value === activeTab);
          if (currentIndex < examTabs[ExamType.PROCTORED].length - 1) {
            setActiveTab(examTabs[ExamType.PROCTORED][currentIndex + 1].value);
          }
        },
        onError: (error: any) => {
          console.error("Failed to update proctored exam details:", error);
          // Fallback: move to next tab even if update fails
          const currentIndex = examTabs[ExamType.PROCTORED].findIndex(tab => tab.value === activeTab);
          if (currentIndex < examTabs[ExamType.PROCTORED].length - 1) {
            setActiveTab(examTabs[ExamType.PROCTORED][currentIndex + 1].value);
          }
        }
      });
    }
  };

  const handlePublishProctoredExam = () => {
    if (examId) {
      publishExam.mutate({
        examId,
        data: {
          status: "published",
          isActive: true,
        },
      }, {
        onSuccess: () => {
          console.log("Proctored exam published successfully");
          router.push("/exams");
        },
        onError: (error) => {
          console.error("Failed to publish proctored exam:", error);
          toast.error("Failed to publish exam");
        },
      });
    }
  };

  return (
    <div className="relative h-screen">
      <Header>
        <HeaderTitle>Edit Proctored Exam</HeaderTitle>
      </Header>
      
      {/* Loading state when exam data is being fetched */}
      {(isLoadingExam || isLoadingQuestions) && (
        <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">Loading exam data...</p>
          </div>
        </div>
      )}

      <div className="px-6 py-4">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="h-10 rounded">
            {examTabs[ExamType.PROCTORED].map((tab, index) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className={`text-xs rounded h-8 min-w-30 px-6 ${
                  index <= currentTabIndex ? 'text-blue-600' : ''
                }`}
                disabled={index > currentTabIndex + 1}
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          
          <TabsContent value="exam-details" className="h-full max-w-5xl">
            <DetailForm 
              key={`details-${examId}-${exam?.title || ""}-${exam?.examType || ""}`}
              onSubmit={handleCreateProctoredExam}
              isLoading={isCreating || isUpdatingDetails}
              formRef={formRef}
              savedExamData={exam}
            />
          </TabsContent>
          
          <TabsContent value="questions" className="h-full max-w-5xl">
            <div className="space-y-6">
              <QuestionsHeader 
                onCreateQuestion={(data) => createQuestion.mutate({ examId: examId!, data })}
                isLoading={isCreatingQuestion}
                examId={examId}
                categories={categories}
                isLoadingCategories={isLoadingCategories}
                onSuccess={() => {
                  // Refetch question library when a new question is created
                  refetchQuestions();
                }}
              />
              
              {/* Exam Questions Section */}
              <ExamQuestionsSection 
                questions={questions || []}
                isLoading={isLoadingQuestions}
                onDeleteQuestion={deleteQuestion.mutate}
                title="Current Exam Questions"
              />
              
              {/* Question Library Browser */}
              <QuestionLibraryBrowser 
                examId={examId}
                isAddingQuestions={false}
                onQuestionsAdded={() => {
                  // This will trigger a refetch of exam questions through React Query invalidation
                  // The useProctoredExam hook will automatically refetch when questions are added
                }}
              />
            </div>
          </TabsContent>
          
          <TabsContent value="preview-publish" className="space-y-6">
            <div className="max-w-6xl">
              {isLoadingPreview ? (
                <div className="space-y-4">
                  <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-32 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-32 bg-gray-200 rounded animate-pulse"></div>
                </div>
              ) : (
                <Preview 
                  exam={exam}
                  questions={questions}
                  preview={preview}
                />
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
        <ActionButtons 
          submitLabel={isLastTab ? "Publish" : "Next"}
          onBack={handleBack}
          onSubmit={isLastTab ? handlePublishProctoredExam : () => {
            const currentIndex = examTabs[ExamType.PROCTORED].findIndex(tab => tab.value === activeTab);
            
            if (currentIndex === 0) {
              // First tab - trigger form submission
              console.log("Triggering form submission for first tab");
              if (formRef.current) {
                formRef.current.submit();
              } else {
                console.log("formRef.current is null, moving to next tab");
                handleNext();
              }
            } else {
              // Other tabs - just move to next
              handleNext();
            }
          }}
          isSubmitDisabled={isCreating || isUpdatingDetails || isCreatingQuestion || isUpdatingQuestion || isDeletingQuestion || isPublishing}
        />
      </div>
    </div>
  );
} 