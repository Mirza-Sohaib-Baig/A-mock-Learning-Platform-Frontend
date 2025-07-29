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
import { usePracticeAssignment } from "@/hooks/use-practice-assignment";
import Preview from "../[type]/_components/preview";

export default function PracticeAssignmentPage() {
  const router = useRouter();
  const type = ExamType.PRACTICE_ASSIGNMENT;
  
  // State management
  const [activeTab, setActiveTab] = React.useState("exam-details");
  const [examId, setExamId] = React.useState<string | undefined>(undefined);
  const [isExamCreated, setIsExamCreated] = React.useState(false);
  const formRef = React.useRef<{ submit: () => void } | null>(null);

  // Practice assignment hooks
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
  } = usePracticeAssignment(examId);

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
        examDate: formData.date.toISOString(),
        maxAttempts: parseInt(formData.noOfAttempt) || 1,
        instructions: formData.examInstructions || "",
        description: formData.description || "",
      };

      createExam.mutate(initialData, {
        onSuccess: (data) => {
          console.log("Practice assignment created successfully:", data);
          const newExamId = data.data.examId;
          setExamId(newExamId);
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

  // Handle exam publishing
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
                onCreateQuestion={(data) => createQuestion.mutate({ examId: examId!, data })}
                isLoading={isCreatingQuestion}
                examId={examId}
                categories={Array.isArray(categories) ? categories : []}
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
                  questions={Array.isArray(questions) ? questions : []}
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