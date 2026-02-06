"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { examTabs } from "@/constants/exam-tabs";
import { useEffect, useRef, useState } from "react";
import { use } from "react";
import { useRouter } from "next/navigation";
import { useQueryState } from "nuqs";
import { toast } from "sonner";
import { BackButton } from "@/app/(auth)/signup/_components/back-button";
import { useCourses } from "@/hooks/use-courses";
import { useProctoredExam } from "@/hooks/use-proctored-exam";
import { useQuestionLibrary } from "@/hooks/use-question-library";
import { ExamType } from "@/types/exam-type";
// Reuse admin exam components (one-to-one replica)
import { ActionButtons } from "../../../../../(admin-dashboard)/admin/exams/_components/action-buttons";
import { DetailForm } from "../../../../../(admin-dashboard)/admin/exams/_components/detail-form";
import { ExamQuestionsSection } from "../../../../../(admin-dashboard)/admin/exams/_components/exam-questions-section";
import Preview from "../../../../../(admin-dashboard)/admin/exams/_components/preview";
import { QuestionLibraryBrowser } from "../../../../../(admin-dashboard)/admin/exams/_components/question-library-browser";
import { QuestionsHeader } from "../../../../../(admin-dashboard)/admin/exams/_components/questions-header";
import { TimeslotsSection } from "../../../../../(admin-dashboard)/admin/exams/_components/timeslots-section";

export default function EditProctoredExamPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: examId } = use(params);
  const [activeTab, setActiveTab] = useQueryState("tab", {
    defaultValue: examTabs[ExamType.PROCTORED][0].value,
  });
  const [isExamCreated, setIsExamCreated] = useState(true);
  const [isEditMode, setIsEditMode] = useState(true);
  const [courseInfo, setCourseInfo] = useState<{
    name: string;
    id: string;
  } | null>(null);
  const formRef = useRef<{ submit: () => void } | null>(null);
  const router = useRouter();

  const { data: coursesData } = useCourses({ search: "", page: 1, limit: 100 });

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
  } = useProctoredExam(examId);

  const { refetchQuestions } = useQuestionLibrary();

  const isLastTab = activeTab === "preview-publish";
  const currentTabIndex = examTabs[ExamType.PROCTORED].findIndex(
    (tab) => tab.value === activeTab
  );

  useEffect(() => {
    if (isEditMode && examId) {
      // Edit mode: exam data loaded by useProctoredExam
    }
  }, [isEditMode, examId]);

  useEffect(() => {
    if (exam?.courseId) {
      if (coursesData?.data?.items && coursesData.data.items.length > 0) {
        const course = coursesData.data.items.find((c: any) => c.courseId === exam.courseId);
        if (course) {
          setCourseInfo({
            name: course.title,
            id: course.courseId,
          });
          return;
        }
      }
      setCourseInfo({
        name: `Course ${exam.courseId}`,
        id: exam.courseId,
      });
    } else {
      setCourseInfo({
        name: "Course",
        id: "",
      });
    }
  }, [exam?.courseId, coursesData]);

  const handleTabChange = (value: string) => {
    const currentTabIndex = examTabs[ExamType.PROCTORED].findIndex(
      (tab) => tab.value === activeTab
    );
    const targetTabIndex = examTabs[ExamType.PROCTORED].findIndex(
      (tab) => tab.value === value
    );

    if (targetTabIndex <= currentTabIndex + 1) {
      setActiveTab(value);
    }
  };

  const handleNext = () => {
    const currentIndex = examTabs[ExamType.PROCTORED].findIndex(
      (tab) => tab.value === activeTab
    );
    if (currentIndex < examTabs[ExamType.PROCTORED].length - 1) {
      setActiveTab(examTabs[ExamType.PROCTORED][currentIndex + 1].value);
    }
  };

  const handleBack = () => {
    const currentIndex = examTabs[ExamType.PROCTORED].findIndex(
      (tab) => tab.value === activeTab
    );
    if (currentIndex > 0) {
      setActiveTab(examTabs[ExamType.PROCTORED][currentIndex - 1].value);
    }
  };

  const handleCreateProctoredExam = async (formData: {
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
    let courseName = "Course";
    if (coursesData?.data?.items && coursesData.data.items.length > 0) {
      const course = coursesData.data.items.find((c: any) => c.courseId === formData.course);
      if (course) {
        courseName = course.title;
      }
    }

    if (isExamCreated) {
      updateExamDetails.mutate(
        {
          examId: examId!,
          data: {
            title: formData.examTitle,
            description: formData.description,
            examCategory: "proctored",
            examSubtype: formData.examType as
              | "final"
              | "midterm"
              | "quiz"
              | "assignment"
              | "practical"
              | "project"
              | "homework",
            passingScore: parseInt(formData.passingScore),
            examScore: parseInt(formData.examScore),
            examDate: formData.date.toISOString(),
            maxAttempts: parseInt(formData.noOfAttempt),
            instructions: formData.examInstructions,
            duration: parseInt(formData.duration),
            courseId: formData.course,
          },
        },
        {
          onSuccess: () => {
            localStorage.setItem("currentExamCourseId", formData.course);
            localStorage.setItem("currentExamCourseName", courseName);
            handleNext();
          },
          onError: () => {
            toast.error("Failed to update exam details. Please try again.");
          },
        }
      );
    } else {
      createExam.mutate(
        {
          title: formData.examTitle,
          courseId: formData.course,
          duration: parseInt(formData.duration),
          examCategory: "proctored",
          examSubtype: formData.examType as
            | "final"
            | "midterm"
            | "quiz"
            | "assignment"
            | "practical"
            | "project"
            | "homework",
          passingScore: parseInt(formData.passingScore),
          examDate: formData.date.toISOString(),
          maxAttempts: parseInt(formData.noOfAttempt),
          instructions: formData.examInstructions,
          description: formData.description,
          examScore: parseInt(formData.examScore),
        },
        {
          onSuccess: () => {
            localStorage.setItem("currentExamCourseId", formData.course);
            localStorage.setItem("currentExamCourseName", courseName);
            handleNext();
          },
          onError: () => {
            toast.error("Failed to create exam. Please try again.");
          },
        }
      );
    }
  };

  const handlePublishProctoredExam = () => {
    if (examId) {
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
            router.push("/instructor/exams");
          },
          onError: () => {
            toast.error("Failed to publish exam");
          },
        }
      );
    }
  };

  return (
    <div className="relative h-screen">
      <Header>
        <div className="flex items-center gap-2">
          <BackButton />
          <HeaderTitle>Edit Proctored Exam</HeaderTitle>
        </div>
      </Header>

      {(isLoadingExam || isLoadingQuestions) && (
        <div className="absolute inset-0 bg-white/80 dark:bg-gray-900/80 flex items-center justify-center z-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Loading exam data...</p>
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
                  index <= currentTabIndex ? "text-blue-600" : ""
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
              examType="proctored"
              clearFormData={false}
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
                onSuccess={() => refetchQuestions()}
                courseName={courseInfo?.name || "Course"}
                courseId={courseInfo?.id || ""}
                examCategory={exam?.examCategory}
              />

              <ExamQuestionsSection
                questions={questions || []}
                isLoading={isLoadingQuestions}
                onDeleteQuestion={deleteQuestion.mutate}
                title="Current Exam Questions"
              />

              <QuestionLibraryBrowser
                examId={examId}
                isAddingQuestions={false}
                examQuestions={questions || []}
                onQuestionsAdded={() => {}}
              />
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
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </div>
              ) : (
                <Preview exam={exam} questions={questions as any} preview={preview} />
              )}
            </div>
          </TabsContent>
        </Tabs>

        <ActionButtons
          submitLabel={isLastTab ? "Publish" : "Next"}
          onBack={handleBack}
          onSubmit={
            isLastTab
              ? handlePublishProctoredExam
              : () => {
                  const currentIndex = examTabs[ExamType.PROCTORED].findIndex(
                    (tab) => tab.value === activeTab
                  );
                  if (currentIndex === 0) {
                    if (formRef.current) {
                      formRef.current.submit();
                    } else {
                      handleNext();
                    }
                  } else {
                    handleNext();
                  }
                }
          }
          isSubmitDisabled={
            isCreating ||
            isUpdatingDetails ||
            isCreatingQuestion ||
            isUpdatingQuestion ||
            isDeletingQuestion ||
            isPublishing
          }
        />
      </div>
    </div>
  );
}
