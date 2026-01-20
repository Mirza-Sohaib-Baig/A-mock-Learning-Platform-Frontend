"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { CircleChevronLeft } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { examTabs } from "@/constants/exam-tabs";
import { useExamTimeslots } from "@/hooks/use-exam-timeslots";
import { usePracticeAssignment } from "@/hooks/use-practice-assignment";
import { useQuestionLibrary } from "@/hooks/use-question-library";
import { getCourseInfo } from "@/lib/course-utils";
import { ExamType } from "@/types/exam-type";
import { useRouter, usePathname } from "next/navigation";
import { useQueryState } from "nuqs";
import React from "react";
import { toast } from "sonner";
import { getExamsBasePath } from "@/lib/route-utils";
import { ActionButtons } from "../_components/action-buttons";
import { DetailForm } from "../_components/detail-form";
import { ExamQuestionsSection } from "../_components/exam-questions-section";
import Preview from "../_components/preview";
import { QuestionLibraryBrowser } from "../_components/question-library-browser";
import { QuestionsHeader } from "../_components/questions-header";
import { TimeslotsSection } from "../_components/timeslots-section";

export default function PracticeAssignmentPage() {
  const router = useRouter();
  const pathname = usePathname();
  const examsBasePath = getExamsBasePath(pathname);
  const type = ExamType.PRACTICE_ASSIGNMENT;

  // State management
  const [activeTab, setActiveTab] = useQueryState("tab", {
    defaultValue: "exam-details",
  });
  const [examId, setExamId] = React.useState<string | undefined>(undefined);
  const [isExamCreated, setIsExamCreated] = React.useState(false);
  const [courseInfo, setCourseInfo] = React.useState<{
    name: string;
    id: string;
  } | null>(null);
  const formRef = React.useRef<{ submit: () => void } | null>(null);

  // Practice assignment exam hooks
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

  // Get timeslots data to check if any exist
  const { data: timeslotsResponse } = useExamTimeslots(examId, { page: 1, limit: 1 });
  const hasTimeslots = timeslotsResponse?.data && timeslotsResponse.data.length > 0;

  // Question library hook for refetching
  const { refetchQuestions } = useQuestionLibrary();

  // Tab navigation logic
  const currentTabIndex = examTabs[type].findIndex(
    (tab) => tab.value === activeTab
  );
  const isLastTab = currentTabIndex === examTabs[type].length - 1;

  const handleTabChange = (value: string) => {
    // Don't allow tab changes if examId doesn't exist
    if (!examId) {
      return;
    }

    const currentTabIndex = examTabs[type].findIndex(
      (tab) => tab.value === activeTab
    );
    const targetTabIndex = examTabs[type].findIndex(
      (tab) => tab.value === value
    );

    // Allow going back to previous tabs
    if (targetTabIndex < currentTabIndex) {
      setActiveTab(value);
      return;
    }

    // For moving forward, validate prerequisites
    if (targetTabIndex === currentTabIndex + 1) {
      // Check if we can move to the next tab
      if (value === "questions" && !examId) {
        toast.error("Please complete exam details first");
        return;
      }
      if (value === "timeslots" && (!examId || !questions || questions.length === 0)) {
        toast.error("Please add at least one question before setting time slots");
        return;
      }
      if (value === "preview-publish" && (!examId || !questions || questions.length === 0)) {
        toast.error("Please add at least one question before previewing");
        return;
      }
      if (value === "preview-publish" && !hasTimeslots) {
        toast.error("Please add at least one timeslot before proceeding to preview");
        return;
      }
      setActiveTab(value);
    }
  };

  const handleNext = () => {
    const currentIndex = examTabs[type].findIndex(
      (tab) => tab.value === activeTab
    );
    if (currentIndex < examTabs[type].length - 1) {
      const nextTabValue = examTabs[type][currentIndex + 1].value;
      
      // Apply the same validation logic as handleTabChange
      if (nextTabValue === "questions" && !examId) {
        toast.error("Please complete exam details first");
        return;
      }
      if (nextTabValue === "timeslots" && (!examId || !questions || questions.length === 0)) {
        toast.error("Please add at least one question before setting time slots");
        return;
      }
      if (nextTabValue === "preview-publish" && (!examId || !questions || questions.length === 0)) {
        toast.error("Please add at least one question before previewing");
        return;
      }
      if (nextTabValue === "preview-publish" && !hasTimeslots) {
        toast.error("Please add at least one timeslot before proceeding to preview");
        return;
      }
      
      setActiveTab(nextTabValue);
    }
  };

  const handleBack = () => {
    const currentIndex = examTabs[type].findIndex(
      (tab) => tab.value === activeTab
    );
    if (currentIndex > 0) {
      setActiveTab(examTabs[type][currentIndex - 1].value);
    }
  };

  // Handle exam creation and updates
  const handleCreatePracticeAssignment = async (formData: {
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
    console.log("handleCreatePracticeAssignment called", {
      isExamCreated,
      examId,
      formData,
    });

    // Store course information for AI help
    const courseInfo = await getCourseInfo(formData.course);
    setCourseInfo(courseInfo);

    if (!isExamCreated) {
      const initialData = {
        title: formData.examTitle || "",
        courseId: formData.course || "",
        duration: parseInt(formData.duration) || 30,
        examCategory: "practice_assignment", // Category is always practice_assignment
        examSubtype: formData.examType as
          | "final"
          | "midterm"
          | "quiz"
          | "assignment"
          | "practical"
          | "project"
          | "homework", // Subtype is what was previously called examCategory
        examScore: parseInt(formData.examScore) || 100,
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
          const currentIndex = examTabs[type].findIndex(
            (tab) => tab.value === activeTab
          );
          if (currentIndex < examTabs[type].length - 1) {
            setActiveTab(examTabs[type][currentIndex + 1].value);
          }
        },
        onError: (error: any) => {
          console.error("Failed to create practice assignment exam:", error);
          toast.error("Failed to create exam");
        },
      });
    }
  };

  // Handle exam publishing
  const handlePublishPracticeAssignment = () => {
    if (!examId) {
      toast.error("No exam ID found. Please create an exam first.");
      return;
    }

    if (!questions || questions.length === 0) {
      toast.error("Please add at least one question before publishing");
      return;
    }

    if (!hasTimeslots) {
      toast.error("You need at least one timeslot to publish the exam. Please add timeslots in the Time Slots tab.");
      return;
    }

    publishExam.mutate(
      {
        examId,
        data: {
          status: "published",
          isActive: true,
        },
      },
      {
        onSuccess: () => {
          toast.success("Practice assignment exam published successfully!");
          router.push(examsBasePath);
        },
        onError: (error: any) => {
          console.error("Failed to publish practice assignment exam:", error);
          toast.error("Failed to publish exam");
        },
      }
    );
  };

  return (
    <div className="relative h-screen">
      <Header>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(examsBasePath)}
            className="text-gray-600 hover:text-gray-900"
          >
            <CircleChevronLeft className="h-4 w-4" />
          </Button>
          <HeaderTitle>Practice Assignment</HeaderTitle>
        </div>
      </Header>
      <div className="px-6 py-4">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="h-10 rounded">
            {examTabs[type].map((tab, index) => {
              // Determine if tab should be disabled based on validation
              let isDisabled = false;
              
              if (index > currentTabIndex + 1) {
                // Can't skip more than one step ahead
                isDisabled = true;
              } else if (index === 1 && !examId) {
                // Questions tab - need exam ID
                isDisabled = true;
              } else if (index === 2 && (!examId || !questions || questions.length === 0)) {
                // Time slots tab - need exam ID and at least one question
                isDisabled = true;
              } else if (index === 3 && (!examId || !questions || questions.length === 0 || !hasTimeslots)) {
                // Preview tab - need exam ID, at least one question, and at least one timeslot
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

          <TabsContent value="exam-details" className="h-full max-w-5xl">
            <DetailForm
              key={`details-${examId}-${exam?.title || ""}-${
                exam?.examType || ""
              }`}
              onSubmit={handleCreatePracticeAssignment}
              isLoading={isCreating || isUpdatingDetails}
              formRef={formRef}
              examType="practice_assignment"
              clearFormData={!examId} // Clear form data when creating new exam
              savedExamData={exam}
            />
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
                courseName={courseInfo?.name}
                courseId={courseInfo?.id}
                examCategory={exam?.examCategory}
              />

              {!examId ? (
                <div className="text-center py-12">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 max-w-md mx-auto">
                    <h3 className="text-lg font-semibold text-blue-900 mb-2">
                      Exam Not Created Yet
                    </h3>
                    <p className="text-blue-700 mb-4">
                      Please complete the exam details in the first tab and
                      click "Next" to create the exam before adding questions.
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
                    examQuestions={questions || []}
                    onQuestionsAdded={() => {
                      // This will trigger a refetch of exam questions through React Query invalidation
                      // The useProctoredExam hook will automatically refetch when questions are added
                    }}
                  />
                </>
              )}
            </div>
          </TabsContent>

          <TabsContent value="timeslots" className="h-full">
            <TimeslotsSection 
              examId={examId} 
              examDuration={exam?.duration} 
              examDate={exam?.examDate}
            />
          </TabsContent>

          <TabsContent value="preview-publish" className="space-y-6">
            <div>
              {isLoadingPreview ? (
                <div className="space-y-4">
                  <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-32 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-32 bg-gray-200 rounded animate-pulse"></div>
                </div>
              ) : (
                <Preview exam={exam} questions={questions} preview={preview} />
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
      <div className="px-6 py-4 bg-gray-50 sticky bottom-0 left-0 right-0">
        <ActionButtons
          submitLabel={isLastTab ? "Publish" : "Next"}
          onBack={handleBack}
          onSubmit={
            isLastTab
              ? handlePublishPracticeAssignment
              : () => {
                  // Handle different tabs
                  const currentIndex = examTabs[type].findIndex(
                    (tab) => tab.value === activeTab
                  );
                  if (currentIndex === 0) {
                    // First tab - trigger form submission
                    console.log("Triggering form submission for first tab");
                    if (formRef.current) {
                      formRef.current.submit();
                    } else {
                      console.log(
                        "formRef.current is null, moving to next tab"
                      );
                      handleNext();
                    }
                  } else if (currentIndex === 2) {
                    // Timeslots tab - check if timeslots exist before moving to next tab
                    console.log("Moving from timeslots tab to next tab");
                    if (!hasTimeslots) {
                      toast.error("Please add at least one timeslot before proceeding to preview");
                      return;
                    }
                    handleNext();
                  } else if (currentIndex > 0) {
                    handleNext();
                  }
                }
          }
          isSubmitDisabled={
            isCreating ||
            isUpdatingDetails ||
            isPublishing ||
            (isLastTab && (!examId || !questions || questions.length === 0 || !hasTimeslots))
          }
        />
      </div>
    </div>
  );
}
