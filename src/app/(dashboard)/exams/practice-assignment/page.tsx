"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { ExamType } from "@/types/exam-type";
import { examTabs } from "@/constants/exam-tabs";
import { Header, HeaderTitle } from "../../_components/header";
import { DetailForm } from "../[type]/_components/detail-form";
import { QuestionLibrary } from "../[type]/_components/question-library";
import { QuestionsHeader } from "../[type]/_components/questions-header";
import { ActionButtons } from "../[type]/_components/action-buttons";
import { useProctoredExam } from "@/hooks/use-proctored-exam";
import { useQueryClient } from "@tanstack/react-query";
import Preview from "../[type]/_components/preview";

export default function PracticeAssignmentPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const type = ExamType.PRACTICE_ASSIGNMENT;
  
  // State management
  const [activeTab, setActiveTab] = React.useState("exam-details");
  const [examId, setExamId] = React.useState<string | undefined>(undefined);
  const [isExamCreated, setIsExamCreated] = React.useState(false);
  const formRef = React.useRef<{ submit: () => void } | null>(null);

  // Proctored exam hooks (reused for practice assignment)
  const {
    exam,
    questions,
    preview,
    categories,
    isLoadingExam,
    isLoadingQuestions,
    isLoadingPreview,
    isLoadingCategories,
    isCreating,
    isUpdatingDetails,
    isPublishing,
    createExam,
    updateExamDetails,
    publishExam,
    createQuestion,
    isCreatingQuestion,
    updateQuestion,
    isUpdatingQuestion,
    deleteQuestion,
    isDeletingQuestion,
  } = useProctoredExam(examId);



  // Tab navigation logic
  const currentTabIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
  const isLastTab = currentTabIndex === examTabs[type].length - 1;

  const handleTabChange = (value: string) => {
    const currentTabIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
    const targetTabIndex = examTabs[type].findIndex(tab => tab.value === value);
    
    if (targetTabIndex <= currentTabIndex + 1) {
      setActiveTab(value);
    }
  };

  const handleNext = () => {
    const currentIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
    if (currentIndex < examTabs[type].length - 1) {
      setActiveTab(examTabs[type][currentIndex + 1].value);
    }
  };

  const handleBack = () => {
    const currentIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
    if (currentIndex > 0) {
      setActiveTab(examTabs[type][currentIndex - 1].value);
    }
  };

  // Handle exam creation and updates
  const handleCreatePracticeAssignment = (formData: {
    examTitle: string;
    examType: string;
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
      const initialData = {
        title: formData.examTitle || "",
        courseId: formData.course || "",
        duration: parseInt(formData.duration) || 30,
        examType: "practice_assignment" as const,
        examCategory: formData.examCategory as "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework",

        passingScore: parseInt(formData.passingScore) || 70,
        examDate: formData.date?.toISOString() || new Date().toISOString(),
        maxAttempts: parseInt(formData.noOfAttempt) || -1,
        instructions: formData.examInstructions || "",
        description: formData.description || "",
      };

      console.log("Creating practice assignment with data:", initialData);
      
      createExam.mutate(initialData, {
        onSuccess: (data: any) => {
          console.log("Practice assignment created successfully:", data);
          const newExamId = data.data?.examId || data.examId;
          console.log("Setting examId to:", newExamId);
          setExamId(newExamId);
          setIsExamCreated(true);
          
          // Move to next tab after successful creation
          const currentIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
          if (currentIndex < examTabs[type].length - 1) {
            setActiveTab(examTabs[type][currentIndex + 1].value);
          }
        },
        onError: (error: any) => {
          console.error("Failed to create practice assignment:", error);
          toast.error("Failed to create practice assignment");
        }
      });
    } else {
      console.log("Updating existing practice assignment details");
      updateExamDetails.mutate({
        examId: examId!,
        data: {
          title: formData.examTitle || "",
          courseId: formData.course || "",
          duration: parseInt(formData.duration) || 30,
          examType: "practice_assignment" as const,
          examCategory: formData.examCategory as "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework",

          passingScore: parseInt(formData.passingScore) || 70,
          examDate: formData.date?.toISOString() || new Date().toISOString(),
          maxAttempts: parseInt(formData.noOfAttempt) || -1,
          instructions: formData.examInstructions || "",
          description: formData.description || "",
        },
      }, {
        onSuccess: () => {
          console.log("Practice assignment details updated successfully");
          // Move to next tab after successful update
          const currentIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
          if (currentIndex < examTabs[type].length - 1) {
            const nextTab = examTabs[type][currentIndex + 1].value;
            console.log("Moving to next tab:", nextTab);
            setActiveTab(nextTab);
          }
        },
        onError: (error: any) => {
          console.error("Failed to update practice assignment details:", error);
          toast.error("Failed to update practice assignment details");
          // Fallback: move to next tab even if update fails
          console.log("Moving to next tab as fallback due to error");
          const currentIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
          if (currentIndex < examTabs[type].length - 1) {
            setActiveTab(examTabs[type][currentIndex + 1].value);
          }
        }
      });
    }
  };

  const handlePublishPracticeAssignment = () => {
    if (examId) {
      publishExam.mutate({
        examId,
        data: {
          status: "published",
          isActive: true,
        },
      }, {
        onSuccess: () => {
          console.log("Practice assignment published successfully");
          router.push("/exams");
        },
        onError: (error) => {
          console.error("Failed to publish practice assignment:", error);
        },
      });
    }
  };

  return (
    <div className="relative h-screen">
      <Header>
        <HeaderTitle>Practice Assignment</HeaderTitle>
      </Header>
      <div className="px-6 py-4">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="h-10 rounded">
            {examTabs[type].map((tab, index) => (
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
              onSubmit={handleCreatePracticeAssignment}
              isLoading={isCreating || isUpdatingDetails}
              formRef={formRef}
              savedExamData={exam}
            />
          </TabsContent>
          
          <TabsContent value="questions" className="h-full max-w-5xl">
            <div className="space-y-4">
              <QuestionsHeader 
                onCreateQuestion={(data) => {
                  console.log("Creating question with:", { examId, data });
                  createQuestion.mutate({ examId: examId!, data }, {
                    onSuccess: () => {
                      console.log("Question created successfully, invalidating queries");
                      // Force refresh questions
                      queryClient.invalidateQueries({ queryKey: ["proctored-exam-questions", examId] });
                    }
                  });
                }}
                isLoading={isCreatingQuestion}
                examId={examId}
                categories={categories}
                isLoadingCategories={isLoadingCategories}
              />
              <QuestionLibrary 
                questions={questions || []}
                isLoading={isLoadingQuestions}
                onCreateQuestion={createQuestion.mutate}
                onUpdateQuestion={updateQuestion.mutate}
                onDeleteQuestion={deleteQuestion.mutate}
                examId={examId}
              />
              
              {/* Debug info */}
              <div className="text-xs text-gray-500 mt-4 p-2 bg-gray-100 rounded">
                Debug: examId={examId}, questionsCount={questions?.length || 0}, isLoading={isLoadingQuestions.toString()}
                <button 
                  onClick={() => {
                    console.log("Manual refresh clicked");
                    queryClient.invalidateQueries({ queryKey: ["proctored-exam-questions", examId] });
                  }}
                  className="ml-2 px-2 py-1 bg-blue-500 text-white rounded text-xs"
                >
                  Refresh Questions
                </button>
              </div>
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
      </div>
      <div className="px-6 py-4 bg-gray-50 sticky bottom-0 left-0 right-0">
        <ActionButtons 
          submitLabel={isLastTab ? "Publish" : "Next"}
          onBack={handleBack}
          onSubmit={isLastTab ? handlePublishPracticeAssignment : () => {
            // Handle different tabs
            const currentIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
            if (currentIndex === 0) {
              // First tab - trigger form submission
              console.log("Triggering form submission for first tab");
              if (formRef.current) {
                formRef.current.submit();
              } else {
                console.log("formRef.current is null, moving to next tab");
                handleNext();
              }
            } else if (currentIndex > 0) {
              handleNext();
            }
          }}
          isSubmitDisabled={isCreating || isUpdatingDetails || isPublishing}
        />
      </div>
    </div>
  );
} 