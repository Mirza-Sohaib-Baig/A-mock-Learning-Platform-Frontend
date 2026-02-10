"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProctoredExam } from "@/hooks/use-proctored-exam";
import { useQuestionLibrary } from "@/hooks/use-question-library";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { toast } from "sonner";
import { DetailForm } from "../../exams/_components/detail-form";
import { ExamQuestionsSection } from "../../exams/_components/exam-questions-section";
import Preview from "../../exams/_components/preview";
import { QuestionLibraryBrowser } from "../../exams/_components/question-library-browser";
import { QuestionsHeader } from "../../exams/_components/questions-header";
import { CreatePostAssessmentDialog } from "../../exams/_components/create-post-assessment-dialog";
import { useDuplicateAsPostAssessment } from "@/hooks/use-exams";
import { BackButton } from "@/app/(auth)/signup/_components/back-button";

export default function CreateAssessmentPage() {
  const router = useRouter();
  const searchParams = new URLSearchParams(
    typeof window !== "undefined" ? window.location.search : ""
  );
  const examIdFromUrl = searchParams.get("examId");

  const [activeTab, setActiveTab] = useState("assessment-details");
  const [examId, setExamId] = React.useState<string | undefined>(
    examIdFromUrl || undefined
  );
  const [isExamCreated, setIsExamCreated] = React.useState(!!examIdFromUrl);
  const [isEditMode] = React.useState(!!examIdFromUrl);
  const [selectedAssessmentType, setSelectedAssessmentType] = useState<"pre_assessment" | "post_assessment">("pre_assessment");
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

  // Question library hook for refetching
  const { refetchQuestions } = useQuestionLibrary();
  
  // Hook for creating post-assessment
  const duplicateAsPostAssessmentMutation = useDuplicateAsPostAssessment();

  // Clear localStorage when creating a new assessment (not editing)
  // Use exam?.examCategory (primitive) in deps to avoid infinite loop from exam object reference changes
  const examCategory = exam?.examCategory;
  React.useEffect(() => {
    if (!examId) {
      localStorage.removeItem("proctored-exam-form-data");
      console.log("Cleared localStorage for new assessment creation");
    } else {
      // If editing, set the assessment type from the exam data
      if (examCategory) {
        setSelectedAssessmentType(examCategory as "pre_assessment" | "post_assessment");
      } else {
        // Default to pre_assessment when creating new
        setSelectedAssessmentType("pre_assessment");
      }
    }
  }, [examId, examCategory]);

  const tabs = [
    { value: "assessment-details", label: "Assessment Details" },
    { value: "questions", label: "Questions" },
    { value: "preview", label: "Preview & Publish" },
  ];

  const currentTabIndex = tabs.findIndex((tab) => tab.value === activeTab);
  const isLastTab = currentTabIndex === tabs.length - 1;

  const handleTabChange = (value: string) => {
    const targetIndex = tabs.findIndex((tab) => tab.value === value);

    if (targetIndex < currentTabIndex) {
      setActiveTab(value);
      return;
    }

    if (targetIndex > currentTabIndex + 1) {
      toast.error("Complete the current step and use Next before moving to a later step.");
      return;
    }

    if (targetIndex === currentTabIndex + 1) {
      if (activeTab === "assessment-details" && !examId) {
        toast.error("Please complete assessment details first and click Next.");
        return;
      }
      if (activeTab === "questions" && (!questions || questions.length === 0)) {
        toast.error("Please add at least one question before proceeding.");
        return;
      }
      setActiveTab(value);
    }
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
      router.push("/instructor/exams");
    }
  };

  const handleCreateAssessment = async (data: any) => {
    // Check if we're editing or creating
    if (isEditMode && examId) {
      // Update existing assessment
      await handleUpdateAssessment(data);
      return;
    }

    // Create new assessment
    try {
      const assessmentData = {
        title: data.examTitle,
        description: data.description || "",
        examCategory: selectedAssessmentType, // pre_assessment or post_assessment
        // examSubtype is not included for pre/post assessments (will be null)
        duration: parseInt(data.duration),
        courseId: data.course,
        instructions: data.examInstructions || "",
      };

      const response = await createExam.mutateAsync(assessmentData);

      if (response?.data?.examId) {
        localStorage.removeItem("proctored-exam-form-data");
        setExamId(response.data.examId);
        setIsExamCreated(true);
        setCourseInfo({
          name: data.courseId,
          id: data.courseId,
        });
        toast.success(`${selectedAssessmentType === "pre_assessment" ? "Pre" : "Post"}-Assessment created successfully!`);
        setActiveTab("questions");
      } else {
        toast.error("Failed to create assessment. Please try again.");
      }
    } catch (error: any) {
      console.error("Error creating assessment:", error);

      if (error.response?.status === 409) {
        toast.error(
          error.response?.data?.message ||
            `A ${selectedAssessmentType === "pre_assessment" ? "Pre" : "Post"}-assessment already exists for this course. Only one ${selectedAssessmentType === "pre_assessment" ? "pre" : "post"}-assessment is allowed per course.`
        );
      } else {
        toast.error(
          error.response?.data?.message ||
            "Failed to create assessment. Please try again."
        );
      }
    }
  };

  const handleUpdateAssessment = async (data: any) => {
    try {
      const assessmentData = {
        title: data.examTitle,
        description: data.description || "",
        // examCategory and examSubtype are not updated (they remain the same)
        duration: parseInt(data.duration),
        instructions: data.examInstructions || "",
      };

      await updateExamDetails.mutateAsync({
        examId: examId!,
        data: assessmentData,
      });
      toast.success("Assessment updated successfully!");
      setActiveTab("questions");
    } catch (error: any) {
      console.error("Error updating assessment:", error);
      toast.error("Failed to update assessment");
    }
  };

  const handlePublishAssessment = async () => {
    if (!examId) {
      toast.error("No assessment to publish");
      return;
    }

    if (!questions || questions.length === 0) {
      toast.error("Cannot publish assessment without questions");
      return;
    }

    // If it's a pre-assessment, show dialog to ask if user wants to create post-assessment
    if (selectedAssessmentType === "pre_assessment") {
      setShowPostAssessmentDialog(true);
      return;
    }

    // For post-assessments, just publish
    await publishAssessmentOnly();
  };

  const publishAssessmentOnly = async () => {
    if (!examId) {
      return;
    }

    try {
      await publishExam.mutateAsync({
        examId,
        data: {
          status: "published",
          isActive: true,
        },
      });
      localStorage.removeItem("proctored-exam-form-data");
      toast.success("Assessment published successfully!");
      router.push("/instructor/exams");
    } catch (error: any) {
      console.error("Failed to publish assessment:", error);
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
        examId,
        data: {
          status: "published",
          isActive: true,
        },
      });

      // Then create the post-assessment
      await duplicateAsPostAssessmentMutation.mutateAsync(examId);
      
      localStorage.removeItem("proctored-exam-form-data");
      toast.success("Pre-Assessment published and Post-Assessment created successfully!");
      router.push("/instructor/exams");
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
    await publishAssessmentOnly();
  };

  return (
    <div className="relative h-screen flex flex-col">
      <Header>
        <div className="flex items-center gap-4">
          <BackButton />
          <HeaderTitle>Create Assessment</HeaderTitle>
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
            {isEditMode && isLoadingExam ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                <span className="ml-2 text-gray-400">
                  Loading assessment...
                </span>
              </div>
            ) : (
              <DetailForm
                key={`details-${examId}-${exam?.title || ""}`}
                onSubmit={
                  examId ? handleUpdateAssessment : handleCreateAssessment
                }
                isLoading={isCreating || isUpdatingDetails}
                formRef={formRef}
                examType="proctored"
                clearFormData={!examId}
                savedExamData={exam}
                assessmentType={isEditMode ? selectedAssessmentType : undefined}
                allowAssessmentTypeSelection={!isEditMode}
                onAssessmentTypeChange={setSelectedAssessmentType}
                disableCourseChange={isEditMode}
              />
            )}
          </TabsContent>

          <TabsContent value="questions" className="h-full">
            <div className="space-y-6">
              {!examId ? (
                <div className="text-center py-12">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 max-w-md mx-auto">
                    <h3 className="text-lg font-semibold text-blue-900 mb-2">
                      Assessment Not Created Yet
                    </h3>
                    <p className="text-blue-700 mb-4">
                      Please complete the assessment details in the first tab
                      and click "Next" to create the assessment before adding
                      questions.
                    </p>
                    <Button
                      onClick={() => setActiveTab("assessment-details")}
                      variant="outline"
                      className="bg-white"
                    >
                      Go to Assessment Details
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <QuestionsHeader
                    onCreateQuestion={(data) =>
                      createQuestion.mutate({ examId: examId!, data })
                    }
                    isLoading={isCreatingQuestion}
                    examId={examId}
                    categories={categories || []}
                    isLoadingCategories={isLoadingCategories}
                    onSuccess={() => {
                      refetchQuestions();
                    }}
                    courseName={courseInfo?.name || ""}
                    courseId={courseInfo?.id || ""}
                    examCategory={selectedAssessmentType || "pre_assessment"}
                  />

                  <ExamQuestionsSection
                    questions={questions || []}
                    isLoading={isLoadingQuestions}
                    onDeleteQuestion={(questionId) => deleteQuestion.mutate(questionId)}
                    title="Current Assessment Questions"
                  />

                  <QuestionLibraryBrowser
                    examId={examId}
                    isAddingQuestions={false}
                    onQuestionsAdded={() => {}}
                    examQuestions={questions || []}
                  />
                </>
              )}
            </div>
          </TabsContent>

          <TabsContent value="preview" className="h-full">
            {isLoadingPreview ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                <span className="ml-2 text-gray-400">Loading preview...</span>
              </div>
            ) : (
              <Preview
                exam={exam}
                questions={questions}
                preview={preview}
              />
            )}
          </TabsContent>
        </Tabs>

        {/* Footer Navigation */}
        <div className="flex justify-between items-center mt-auto pt-6">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={isCreating || isUpdatingDetails || isPublishing}
            className="text-gray-700 border-gray-300 hover:bg-gray-50 px-8 py-1 h-8"
          >
            {currentTabIndex === 0 ? "Cancel" : "Back"}
          </Button>
          {isLastTab ? (
            <Button
              onClick={handlePublishAssessment}
              disabled={isPublishing || !examId || !questions || questions.length === 0}
              className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 px-8 py-1 h-8"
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
          ) : (
            <Button
              onClick={handleNext}
              disabled={isCreating || isUpdatingDetails}
              className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 px-8 py-1 h-8"
            >
              {isCreating || isUpdatingDetails ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isCreating ? "Creating..." : "Updating..."}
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
