"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProctoredExam } from "@/hooks/use-proctored-exam";
import { useQuestionLibrary } from "@/hooks/use-question-library";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { toast } from "sonner";
import { DetailForm } from "../../exams/_components/detail-form";
import { ExamQuestionsSection } from "../../exams/_components/exam-questions-section";
import Preview from "../../exams/_components/preview";

export default function PostAssessmentPage() {
  const router = useRouter();
  const searchParams = new URLSearchParams(
    typeof window !== "undefined" ? window.location.search : ""
  );
  const examIdFromUrl = searchParams.get("examId");

  const [activeTab, setActiveTab] = useState("assessment-details");
  const [examId, setExamId] = React.useState<string | undefined>(
    examIdFromUrl || undefined
  );
  const [isExamCreated, setIsExamCreated] = React.useState(!!examIdFromUrl); // True if editing
  const [isEditMode] = React.useState(!!examIdFromUrl); // True if editing
  const [courseInfo, setCourseInfo] = React.useState<{
    name: string;
    id: string;
  } | null>(null);
  const formRef = React.useRef<{ submit: () => void } | null>(null);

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
      router.push("/admin/assessments");
    }
  };

  const handleCreatePostAssessment = async (data: any) => {
    // Check if we're editing or creating
    if (isEditMode && examId) {
      // Update existing assessment
      await handleUpdatePostAssessment(data);
      return;
    }

    // Create new assessment
    try {
      // Transform form data to match backend API expectations
      const assessmentData = {
        title: data.examTitle,
        description: data.description,
        examType: "proctored", // Assessments use proctored type
        examCategory: "post_assessment", // Force post-assessment category
        duration: parseInt(data.duration),
        examScore: parseFloat(data.examScore),
        passingScore: parseFloat(data.passingScore),
        examDate:
          data.date instanceof Date
            ? data.date.toISOString()
            : new Date(data.date).toISOString(),
        maxAttempts: parseInt(data.noOfAttempt),
        courseId: data.course,
        instructions: data.examInstructions,
      };

      const response = await createExam.mutateAsync(assessmentData);

      if (response?.data?.examId) {
        setExamId(response.data.examId);
        setIsExamCreated(true);
        setCourseInfo({
          name: data.courseId,
          id: data.courseId,
        });
        toast.success("Post-Assessment created successfully!");
        setActiveTab("questions");
      } else {
        toast.error("Failed to create assessment. Please try again.");
      }
    } catch (error: any) {
      console.error("Error creating post-assessment:", error);

      // Handle duplicate assessment error (409)
      if (error.response?.status === 409) {
        toast.error(
          error.response?.data?.message ||
            "A Post-assessment already exists for this course. Only one post-assessment is allowed per course."
        );
      } else {
        toast.error(
          error.response?.data?.message ||
            "Failed to create assessment. Please try again."
        );
      }
    }
  };

  const handleUpdatePostAssessment = async (data: any) => {
    try {
      // Transform form data to match backend API expectations
      const assessmentData = {
        title: data.examTitle,
        description: data.description,
        examType: "proctored" as const,
        examCategory: "post_assessment" as const,
        courseId: data.course,
        duration: parseInt(data.duration),
        examScore: parseFloat(data.examScore),
        passingScore: parseFloat(data.passingScore),
        examDate:
          data.date instanceof Date
            ? data.date.toISOString()
            : new Date(data.date).toISOString(),
        maxAttempts: parseInt(data.noOfAttempt),
        instructions: data.examInstructions,
      };

      console.log("=== UPDATE POST-ASSESSMENT DEBUG ===");
      console.log("Exam ID being updated:", examId);
      console.log("Assessment data being sent:", assessmentData);
      console.log("Course ID in data:", data.course);
      console.log("Original exam data:", exam);
      console.log("===================================");

      await updateExamDetails.mutateAsync({
        examId: examId!,
        data: assessmentData,
      });
      toast.success("Post-Assessment updated successfully!");
      setActiveTab("questions");
    } catch (error: any) {
      console.error("Error updating post-assessment:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to update assessment";
      toast.error(errorMessage);

      // This is a backend bug - the duplicate check should exclude the current exam
      if (error.response?.status === 409) {
        console.error(
          "Backend bug: Duplicate check is not excluding current exam ID during update"
        );
      }
    }
  };

  const handlePublishPostAssessment = async () => {
    if (!examId) {
      toast.error("No assessment to publish");
      return;
    }

    if (!questions || questions.length === 0) {
      toast.error("Cannot publish assessment without questions");
      return;
    }

    try {
      await publishExam.mutateAsync(examId);
      toast.success("Post-Assessment published successfully!");
      router.push("/admin/assessments");
    } catch (error: any) {
      console.error("Failed to publish post-assessment:", error);
      toast.error("Failed to publish assessment");
    }
  };

  return (
    <div className="relative h-screen">
      <Header>
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/admin/assessments")}
            className="text-white hover:text-gray-300"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Assessments
          </Button>
          <HeaderTitle>Post-Assessment</HeaderTitle>
        </div>
      </Header>
      <div className="px-6 py-4">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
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

          <TabsContent value="assessment-details" className="h-full max-w-5xl">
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
                  examId
                    ? handleUpdatePostAssessment
                    : handleCreatePostAssessment
                }
                isLoading={isCreating || isUpdatingDetails}
                formRef={formRef}
                examType="proctored"
                clearFormData={false}
                savedExamData={exam}
                assessmentType="post_assessment" // Pass assessment type to lock the field
                disableCourseChange={isEditMode} // Disable course change when editing
              />
            )}
          </TabsContent>

          <TabsContent value="questions" className="h-full">
            <ExamQuestionsSection
              examId={examId || ""}
              questions={questions || []}
              onCreateQuestion={(data) =>
                createQuestion({ ...data, examId: examId! })
              }
              onUpdateQuestion={updateQuestion}
              onDeleteQuestion={deleteQuestion}
              categories={categories || []}
              isLoadingCategories={isLoadingCategories}
              isCreatingQuestion={isCreatingQuestion}
              isUpdatingQuestion={isUpdatingQuestion}
              isDeletingQuestion={isDeletingQuestion}
              courseName={courseInfo?.name || ""}
              courseId={courseInfo?.id || ""}
              examCategory="post_assessment"
            />
          </TabsContent>

          <TabsContent value="preview" className="h-full">
            <Preview
              preview={preview}
              isLoading={isLoadingPreview}
              examId={examId}
              onPublish={handlePublishPostAssessment}
              isPublishing={isPublishing}
            />
          </TabsContent>
        </Tabs>

        {/* Footer Navigation */}
        <div className="flex justify-between items-center mt-6 pt-6 border-t border-gray-700">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={isCreating || isUpdatingDetails}
            className="text-white"
          >
            {currentTabIndex === 0 ? "Cancel" : "Back"}
          </Button>
          {!isLastTab && (
            <Button
              onClick={handleNext}
              disabled={isCreating || isUpdatingDetails}
              className="bg-[#0C5FED] hover:bg-[#0C5FED]/90"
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
    </div>
  );
}
