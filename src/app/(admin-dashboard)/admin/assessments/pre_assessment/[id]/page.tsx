"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProctoredExam } from "@/hooks/use-proctored-exam";
import { useQuestionLibrary } from "@/hooks/use-question-library";
import { CircleChevronLeft, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { use, useState } from "react";
import { toast } from "sonner";
import { DetailForm } from "../../../exams/_components/detail-form";
import { ExamQuestionsSection } from "../../../exams/_components/exam-questions-section";
import Preview from "../../../exams/_components/preview";
import { QuestionLibraryBrowser } from "../../../exams/_components/question-library-browser";
import { QuestionsHeader } from "../../../exams/_components/questions-header";
import { CreatePostAssessmentDialog } from "../../../exams/_components/create-post-assessment-dialog";
import { useDuplicateAsPostAssessment } from "@/hooks/use-exams";

export default function EditPreAssessmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: examId } = use(params);
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("assessment-details");
  const [courseInfo, setCourseInfo] = React.useState<{
    name: string;
    id: string;
  } | null>(null);
  const formRef = React.useRef<{ submit: () => void } | null>(null);
  const [showPostAssessmentDialog, setShowPostAssessmentDialog] = useState(false);

  // Use proctored exam hooks since assessments are proctored type
  const {
    exam,
    questions,
    preview,
    categories,
    isLoadingExam,
    isLoadingQuestions,
    isLoadingPreview,
    isLoadingCategories,
    isUpdatingDetails,
    isPublishing,
    updateExamDetails,
    publishExam,
    createQuestion,
    isCreatingQuestion,
    updateQuestion,
    isUpdatingQuestion,
    deleteQuestion,
    isDeletingQuestion,
  } = useProctoredExam(examId);

  // Question library hook for refetching
  const { refetchQuestions } = useQuestionLibrary();
  
  // Hook for creating post-assessment
  const duplicateAsPostAssessmentMutation = useDuplicateAsPostAssessment();

  const tabs = [
    { value: "assessment-details", label: "Assessment Details" },
    { value: "questions", label: "Questions" },
    { value: "preview", label: "Preview & Publish" },
  ];

  const currentTabIndex = tabs.findIndex((tab) => tab.value === activeTab);
  const isLastTab = currentTabIndex === tabs.length - 1;

  const handleTabChange = (value: string) => {
    const targetIndex = tabs.findIndex((tab) => tab.value === value);

    // Allow backward navigation
    if (targetIndex < currentTabIndex) {
      setActiveTab(value);
      return;
    }

    // For forward navigation, validate current step
    if (activeTab === "assessment-details" && !examId) {
      toast.error("Please complete assessment details first");
      return;
    }

    if (activeTab === "questions" && (!questions || questions.length === 0)) {
      toast.error("Please add at least one question");
      return;
    }

    setActiveTab(value);
  };

  const handleNext = () => {
    if (activeTab === "assessment-details") {
      // Trigger form submission
      if (formRef.current) {
        formRef.current.submit();
      }
    } else if (activeTab === "questions") {
      // Validate questions
      if (!questions || questions.length === 0) {
        toast.error("Please add at least one question before proceeding");
        return;
      }
      setActiveTab("preview");
    }
  };

  const handleBack = () => {
    if (currentTabIndex > 0) {
      setActiveTab(tabs[currentTabIndex - 1].value);
    } else {
      router.push("/admin/exams");
    }
  };

  const handleUpdatePreAssessment = async (data: any) => {
    try {
      // Transform form data to match backend API expectations - minimal data for assessments
      const assessmentData = {
        title: data.examTitle,
        description: data.description || "",
        examType: "proctored" as const,
        examCategory: "pre_assessment" as const,
        courseId: data.course,
        duration: parseInt(data.duration),
        instructions: data.examInstructions || "",
        // Backend will automatically set these defaults:
        // - examDate: 1 year from creation
        // - maxAttempts: 1
        // - passingScore: 0
        // - examScore: 100
      };

      await updateExamDetails.mutateAsync({
        examId: examId!,
        data: assessmentData,
      });
      toast.success("Pre-Assessment updated successfully!");
      setActiveTab("questions");
    } catch (error: any) {
      console.error("Error updating pre-assessment:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to update assessment";
      toast.error(errorMessage);
    }
  };

  const handlePublishPreAssessment = async () => {
    if (!examId) {
      toast.error("No assessment to publish");
      return;
    }

    if (!questions || questions.length === 0) {
      toast.error("Cannot publish assessment without questions");
      return;
    }

    // Show dialog to ask if user wants to create post-assessment
    setShowPostAssessmentDialog(true);
  };

  const publishPreAssessmentOnly = async () => {
    if (!examId) {
      return;
    }

    try {
      await publishExam.mutateAsync({
        examId: examId,
        data: { status: "published", isActive: true },
      });
      toast.success("Pre-Assessment published successfully!");
      router.push("/admin/exams");
    } catch (error: any) {
      console.error("Failed to publish pre-assessment:", error);
      toast.error("Failed to publish assessment");
    }
  };

  const handleCreatePostAssessment = async () => {
    if (!examId) {
      return;
    }

    try {
      // First publish the pre-assessment
      await publishExam.mutateAsync({
        examId: examId,
        data: { status: "published", isActive: true },
      });

      // Then create the post-assessment
      await duplicateAsPostAssessmentMutation.mutateAsync(examId);
      
      toast.success("Pre-Assessment published and Post-Assessment created successfully!");
      router.push("/admin/exams");
    } catch (error: any) {
      console.error("Failed to publish assessment or create post-assessment:", error);
      // Error is already handled by the mutation hooks
    } finally {
      setShowPostAssessmentDialog(false);
    }
  };

  const handleCancelPostAssessment = async () => {
    setShowPostAssessmentDialog(false);
    // Just publish the pre-assessment
    await publishPreAssessmentOnly();
  };

  return (
    <div className="relative h-screen flex flex-col">
      <Header>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/admin/exams")}
            className="text-gray-600 hover:text-gray-900"
          >
            <CircleChevronLeft className="h-4 w-4" />
          </Button>
          <HeaderTitle>Edit Pre-Assessment</HeaderTitle>
        </div>
      </Header>
      <div className="px-6 py-4 flex-1 flex flex-col">
        <Tabs
          value={activeTab}
          onValueChange={handleTabChange}
          className="flex-1 flex flex-col"
        >
          <TabsList className="h-10 rounded">
            {tabs.map((tab, index) => {
              let isDisabled = false;

              if (index > currentTabIndex + 1) {
                isDisabled = true;
              } else if (index === 1 && !examId) {
                isDisabled = true;
              } else if (
                index === 2 &&
                (!examId || !questions || questions.length === 0)
              ) {
                isDisabled = true;
              }

              return (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className={`text-xs rounded h-8 min-w-30 px-6 ${
                    index <= currentTabIndex ? "text-blue-600" : ""
                  }`}
                  disabled={isDisabled}
                >
                  {tab.label}
                </TabsTrigger>
              );
            })}
          </TabsList>

          <TabsContent
            value="assessment-details"
            className="h-full max-w-5xl flex-1 flex flex-col"
          >
            {isLoadingExam ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                <span className="ml-2 text-gray-400">
                  Loading assessment...
                </span>
              </div>
            ) : (
              <DetailForm
                key={`details-${examId}-${exam?.title || ""}`}
                onSubmit={handleUpdatePreAssessment}
                isLoading={isUpdatingDetails}
                formRef={formRef}
                examType="proctored"
                clearFormData={false}
                savedExamData={exam}
                assessmentType="pre_assessment"
                disableCourseChange={true}
              />
            )}
          </TabsContent>

          <TabsContent value="questions" className="h-full">
            <div className="space-y-6">
              <QuestionsHeader
                onCreateQuestion={(data) =>
                  createQuestion.mutate({ examId: examId!, data })
                }
                isLoading={isCreatingQuestion}
                examId={examId}
                categories={categories}
                isLoadingCategories={isLoadingCategories}
                onSuccess={() => {
                  // Refetch question library when a new question is created
                  refetchQuestions();
                }}
                courseName={exam?.courseId || ""}
                courseId={exam?.courseId || ""}
                examCategory="pre_assessment"
              />

              <ExamQuestionsSection
                questions={questions || []}
                isLoading={isLoadingQuestions}
                onDeleteQuestion={deleteQuestion.mutate}
                title="Current Assessment Questions"
              />

              <QuestionLibraryBrowser
                examId={examId}
                isAddingQuestions={false}
                onQuestionsAdded={() => {
                  // This will trigger a refetch of exam questions through React Query invalidation
                }}
              />
            </div>
          </TabsContent>

          <TabsContent value="preview" className="h-full">
            {isLoadingPreview ? (
              <div className="space-y-4">
                <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-32 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-32 bg-gray-200 rounded animate-pulse"></div>
              </div>
            ) : (
              <>
                <Preview
                  exam={exam}
                  questions={questions as any}
                  preview={preview}
                />

                {/* Publish Button */}
                <div className="mt-6 flex justify-end">
                  <Button
                    onClick={handlePublishPreAssessment}
                    disabled={
                      isPublishing || !questions || questions.length === 0
                    }
                    className="bg-[#0C5FED] hover:bg-[#0C5FED]/90"
                  >
                    {isPublishing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Publishing...
                      </>
                    ) : (
                      "Publish Assessment"
                    )}
                  </Button>
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>

        {/* Footer Navigation */}
        <div className="flex justify-between items-center mt-auto pt-6">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={isUpdatingDetails}
            className="text-gray-700 border-gray-300 hover:bg-gray-50 px-8 py-1 h-8"
          >
            {currentTabIndex === 0 ? "Cancel" : "Back"}
          </Button>
          {!isLastTab && (
            <Button
              onClick={handleNext}
              disabled={isUpdatingDetails}
              className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 px-8 py-1 h-8"
            >
              {isUpdatingDetails ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Next"
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Create Post-Assessment Dialog */}
      <CreatePostAssessmentDialog
        open={showPostAssessmentDialog}
        onOpenChange={setShowPostAssessmentDialog}
        onConfirm={handleCreatePostAssessment}
        onCancel={handleCancelPostAssessment}
        isLoading={isPublishing || duplicateAsPostAssessmentMutation.isPending}
      />
    </div>
  );
}
