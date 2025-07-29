"use client";

import React, { useState, useRef, useEffect } from "react";
import { Header, HeaderTitle } from "../../../_components/header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { examTabs } from "@/constants/exam-tabs";
import { DetailForm } from "../../[type]/_components/detail-form";
import { QuestionLibrary } from "../../[type]/_components/question-library";
import { QuestionsHeader } from "../../[type]/_components/questions-header";
import { toast } from "sonner";

import { use } from "react";
import { ActionButtons } from "../../[type]/_components/action-buttons";
import { usePracticeAssignment } from "@/hooks/use-practice-assignment";
import { CreatePracticeAssignmentRequest } from "@/services/practice-assignment-api";
import { useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { ExamType } from "@/types/exam-type";
import Preview from "../../[type]/_components/preview";

export default function EditPracticeAssignmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: examId } = use(params);
  const [activeTab, setActiveTab] = useState(examTabs[ExamType.PRACTICE_ASSIGNMENT][0].value);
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
  } = usePracticeAssignment(examId);

  const isLastTab = activeTab === "preview-publish";
  const currentTabIndex = examTabs[ExamType.PRACTICE_ASSIGNMENT].findIndex(tab => tab.value === activeTab);

  // Initialize exam data when in edit mode
  useEffect(() => {
    if (isEditMode && examId) {
      console.log("Edit mode detected, initializing practice assignment data for:", examId);
    }
  }, [isEditMode, examId]);

  const handleTabChange = (value: string) => {
    const currentTabIndex = examTabs[ExamType.PRACTICE_ASSIGNMENT].findIndex(tab => tab.value === activeTab);
    const targetTabIndex = examTabs[ExamType.PRACTICE_ASSIGNMENT].findIndex(tab => tab.value === value);
    
    if (targetTabIndex <= currentTabIndex + 1) {
      setActiveTab(value);
    }
  };

  const handleNext = () => {
    const currentIndex = examTabs[ExamType.PRACTICE_ASSIGNMENT].findIndex(tab => tab.value === activeTab);
    if (currentIndex < examTabs[ExamType.PRACTICE_ASSIGNMENT].length - 1) {
      setActiveTab(examTabs[ExamType.PRACTICE_ASSIGNMENT][currentIndex + 1].value);
    }
  };

  const handleBack = () => {
    const currentIndex = examTabs[ExamType.PRACTICE_ASSIGNMENT].findIndex(tab => tab.value === activeTab);
    if (currentIndex > 0) {
      setActiveTab(examTabs[ExamType.PRACTICE_ASSIGNMENT][currentIndex - 1].value);
    }
  };

  const handleCreatePracticeAssignment = (formData: {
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
    console.log("handleCreatePracticeAssignment called", { isExamCreated, examId, formData });
    
    if (!isExamCreated) {
      const initialData: CreatePracticeAssignmentRequest = {
        title: formData.examTitle || "",
        courseId: formData.course || "",
        duration: parseInt(formData.duration) || 30,
        examType: "practice_assignment",
        examCategory: formData.examCategory as "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework",
        passingScore: parseInt(formData.passingScore) || 70,
        examDate: formData.date.toISOString(),
        maxAttempts: parseInt(formData.noOfAttempt) || 1,
        instructions: formData.examInstructions || "",
        description: formData.description || "",
      };

      createExam.mutate(initialData, {
        onSuccess: (data) => {
          console.log("Practice assignment created successfully:", data);
          setIsExamCreated(true);
          handleNext();
        },
        onError: (error) => {
          console.error("Failed to create practice assignment:", error);
        },
      });
    } else {
      // Update existing exam
      const updateData = {
        title: formData.examTitle || "",
        courseId: formData.course || "",
        duration: parseInt(formData.duration) || 30,
        examType: "practice_assignment" as const,
        examCategory: formData.examCategory as "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework",
        passingScore: parseInt(formData.passingScore) || 70,
        examDate: formData.date.toISOString(),
        maxAttempts: parseInt(formData.noOfAttempt) || 1,
        instructions: formData.examInstructions || "",
        description: formData.description || "",
      };

      updateExamDetails.mutate(
        { examId: examId!, data: updateData },
        {
          onSuccess: () => {
            console.log("Practice assignment details updated successfully");
            handleNext();
          },
          onError: (error) => {
            console.error("Failed to update practice assignment details:", error);
          },
        }
      );
    }
  };

  const handlePublishPracticeAssignment = () => {
    if (!examId) {
      toast.error("No exam ID found");
      return;
    }

    publishExam.mutate({
      examId,
      data: {
        status: "published",
        isActive: true
      }
    }, {
      onSuccess: () => {
        toast.success("Practice assignment published successfully!");
        router.push("/exams");
      },
      onError: (error: any) => {
        console.error("Failed to publish practice assignment:", error);
        toast.error("Failed to publish exam");
      }
    });
  };

  // Show loading state while exam data is being fetched
  if (isLoadingExam) {
    return (
      <div className="flex flex-col h-full">
        <Header>
          <HeaderTitle>Practice Assignment</HeaderTitle>
        </Header>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">Loading exam data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <Header>
        <HeaderTitle>Practice Assignment</HeaderTitle>
      </Header>

      <div className="px-6 py-4">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="h-10 rounded">
            {examTabs[ExamType.PRACTICE_ASSIGNMENT].map((tab, index) => (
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
              key={`details-${examId}-${exam?.data?.title || ""}-${exam?.data?.examType || ""}`}
              onSubmit={handleCreatePracticeAssignment}
              isLoading={isCreating || isUpdatingDetails}
              formRef={formRef}
              savedExamData={exam?.data}
            />
          </TabsContent>
          
          <TabsContent value="questions" className="h-full max-w-5xl">
            <div className="space-y-4">
              <QuestionsHeader 
                onCreateQuestion={(data) => createQuestion.mutate({ examId: examId!, data })}
                isLoading={isCreatingQuestion}
                examId={examId}
                categories={Array.isArray(categories) ? categories : categories?.data || []}
                isLoadingCategories={isLoadingCategories}
              />
              <QuestionLibrary 
                questions={Array.isArray(questions) ? questions : questions?.data || []}
                isLoading={isLoadingQuestions}
                onCreateQuestion={createQuestion.mutate}
                onUpdateQuestion={updateQuestion.mutate}
                onDeleteQuestion={deleteQuestion.mutate}
                examId={examId}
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
                  exam={exam?.data}
                  questions={Array.isArray(questions) ? questions : questions?.data || []}
                  preview={preview?.data}
                />
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
        <ActionButtons 
          submitLabel={isLastTab ? "Publish" : "Next"}
          onBack={handleBack}
          onSubmit={isLastTab ? handlePublishPracticeAssignment : () => {
            const currentIndex = examTabs[ExamType.PRACTICE_ASSIGNMENT].findIndex(tab => tab.value === activeTab);
            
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