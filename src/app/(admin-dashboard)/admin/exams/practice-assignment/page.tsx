"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { ExamType } from "@/types/exam-type";
import { examTabs } from "@/constants/exam-tabs";
import { Header, HeaderTitle } from "@/components/header";
import { DetailForm } from "../_components/detail-form";
import { QuestionLibrary } from "../_components/question-library";
import { QuestionLibraryBrowser } from "../_components/question-library-browser";
import { ExamQuestionsSection } from "../_components/exam-questions-section";
import { QuestionsHeader } from "../_components/questions-header";
import { ActionButtons } from "../_components/action-buttons";
import { usePracticeAssignment } from "@/hooks/use-practice-assignment";
import { useQuestionLibrary } from "@/hooks/use-question-library";
import { Button } from "@/components/ui/button";
import Preview from "../_components/preview";
import { useQueryState } from "nuqs";

export default function PracticeAssignmentPage() {
  const router = useRouter();
  const type = ExamType.PRACTICE_ASSIGNMENT;
  
  // State management
  const [activeTab, setActiveTab] = useQueryState("tab", { defaultValue: "exam-details" });
  const [examId, setExamId] = React.useState<string | undefined>(undefined);
  const [isExamCreated, setIsExamCreated] = React.useState(false);
  const formRef = React.useRef<{ submit: () => void } | null>(null);

  // Proctored exam hooks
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

  // Question library hook for refetching
  const { refetchQuestions } = useQuestionLibrary();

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
        examType: type as "practice_assignment",
        examCategory: formData.examType as "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework",

        passingScore: parseInt(formData.passingScore) || 70,
        examDate: formData.date?.toISOString() || new Date().toISOString(),
        maxAttempts: parseInt(formData.noOfAttempt) || -1,
        instructions: formData.examInstructions || "",
        description: formData.description || "",
      };

      console.log("Creating practice assignment exam with data:", initialData);
      
      createExam.mutate(initialData, {
        onSuccess: (data: any) => {
          console.log("Practice assignment exam created successfully:", data);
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
          console.error("Failed to create practice assignment exam:", error);
          toast.error("Failed to create exam");
        }
      });
    } else {
      console.log("Updating existing practice assignment exam details");
      updateExamDetails.mutate({
        examId: examId!,
        data: {
          title: formData.examTitle || "",
          courseId: formData.course || "",
          duration: parseInt(formData.duration) || 30,
          examType: type as "practice_assignment",
          examCategory: formData.examType as "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework",

          passingScore: parseInt(formData.passingScore) || 70,
          examDate: formData.date?.toISOString() || new Date().toISOString(),
          maxAttempts: parseInt(formData.noOfAttempt) || -1,
          instructions: formData.examInstructions || "",
          description: formData.description || "",
        },
      }, {
        onSuccess: () => {
          console.log("Practice assignment exam details updated successfully");
          // Move to next tab after successful update
          const currentIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
          if (currentIndex < examTabs[type].length - 1) {
            const nextTab = examTabs[type][currentIndex + 1].value;
            console.log("Moving to next tab:", nextTab);
            setActiveTab(nextTab);
          }
        },
        onError: (error: any) => {
          console.error("Failed to update practice assignment exam details:", error);
          toast.error("Failed to update exam details");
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

  // Handle exam publishing
  const handlePublishProctoredExam = () => {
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
        toast.success("Practice assignment exam published successfully!");
        router.push("/admin/exams");
      },
      onError: (error: any) => {
        console.error("Failed to publish practice assignment exam:", error);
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
              
              {!examId ? (
                <div className="text-center py-12">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 max-w-md mx-auto">
                    <h3 className="text-lg font-semibold text-blue-900 mb-2">
                      Exam Not Created Yet
                    </h3>
                    <p className="text-blue-700 mb-4">
                      Please complete the exam details in the first tab and click "Next" to create the exam before adding questions.
                    </p>
                    <Button 
                      onClick={() => setActiveTab("exam-details")}
                      variant="outline"
                      className="bg-white"
                    >
                      Go to Exam Details
                    </Button>
                  </div>
                </div>
              ) : (
                <>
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
                </>
              )}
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
          onSubmit={isLastTab ? handlePublishProctoredExam : () => {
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