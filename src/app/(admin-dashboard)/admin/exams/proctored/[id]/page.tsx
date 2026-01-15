"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { CircleChevronLeft } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { examTabs } from "@/constants/exam-tabs";
import { useEffect, useRef, useState } from "react";
import { DetailForm } from "../../_components/detail-form";
import { ExamQuestionsSection } from "../../_components/exam-questions-section";
import { QuestionLibraryBrowser } from "../../_components/question-library-browser";
import { QuestionsHeader } from "../../_components/questions-header";
import { TimeslotsSection } from "../../_components/timeslots-section";

import { useCourses } from "@/hooks/use-courses";
import { useProctoredExam } from "@/hooks/use-proctored-exam";
import { useQuestionLibrary } from "@/hooks/use-question-library";
import { ExamType } from "@/types/exam-type";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useQueryState } from "nuqs";
import { use } from "react";
import { toast } from "sonner";
import { ActionButtons } from "../../_components/action-buttons";
import Preview from "../../_components/preview";

export default function EditProctoredExamPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: examId } = use(params);
  
  console.log("EditProctoredExamPage - params:", params, "examId:", examId);
  const [activeTab, setActiveTab] = useQueryState("tab", {
    defaultValue: examTabs[ExamType.PROCTORED][0].value,
  });
  const [isExamCreated, setIsExamCreated] = useState(true); // Always true in edit mode
  const [isEditMode, setIsEditMode] = useState(true); // Always true in edit mode
  const [courseInfo, setCourseInfo] = useState<{
    name: string;
    id: string;
  } | null>(null);
  const formRef = useRef<{ submit: () => void } | null>(null);
  const router = useRouter();

  const queryClient = useQueryClient();

  // Fetch courses to get course info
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
    examError,
    questionsError,
    previewError,
    categoriesError,
  } = useProctoredExam(examId);

  // Debug exam data
  console.log("Exam data debug:", {
    exam,
    examCourseId: exam?.courseId,
    examTitle: exam?.title,
    examId: exam?.examId,
    examKeys: exam ? Object.keys(exam) : null,
    fullExamData: exam ? JSON.stringify(exam, null, 2) : null
  });

  // Debug course info
  console.log("Course info debug:", {
    courseInfo,
    courseName: courseInfo?.name || `Course ${exam?.courseId || ''}`,
    courseId: courseInfo?.id || exam?.courseId || ''
  });

  // Question library hook for refetching
  const { refetchQuestions } = useQuestionLibrary();

  const isLastTab = activeTab === "preview-publish";
  const currentTabIndex = examTabs[ExamType.PROCTORED].findIndex(
    (tab) => tab.value === activeTab
  );

  // Initialize exam data when in edit mode
  useEffect(() => {
    if (isEditMode && examId) {
      console.log(
        "Edit mode detected, initializing proctored exam data for:",
        examId
      );
    }
  }, [isEditMode, examId]);

  // Set course info when exam data is loaded
  useEffect(() => {
    if (exam?.courseId) {
      // First try to find the course in the courses data
      if (coursesData?.data?.items && coursesData.data.items.length > 0) {
        const course = coursesData.data.items.find((c: any) => c.courseId === exam.courseId);
        
        if (course) {
          const info = {
            name: course.title,
            id: course.courseId,
          };
          setCourseInfo(info);
          return;
        }
      }
      
      // If course not found in API data, create a fallback using the courseId
      const fallbackInfo = {
        name: `Course ${exam.courseId}`,
        id: exam.courseId,
      };
      setCourseInfo(fallbackInfo);
    } else {
      // Set a default fallback even if no courseId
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
    console.log("handleCreateProctoredExam called", {
      isExamCreated,
      examId,
      formData,
    });

    // Get course name from courses data
    let courseName = "Course";
    console.log("Looking for course with ID:", formData.course);
    console.log("Available courses:", coursesData?.data?.items);
    if (coursesData?.data?.items && coursesData.data.items.length > 0) {
      const course = coursesData.data.items.find((c: any) => c.courseId === formData.course);
      console.log("Found course:", course);
      if (course) {
        courseName = course.title;
        console.log("Using course name:", courseName);
      }
    }

    if (isExamCreated) {
      // Update existing exam details
      console.log("Updating existing proctored exam details");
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
          onSuccess: (response) => {
            console.log("Proctored exam updated successfully:", response);
            // Save course info to localStorage
            console.log("Saving to localStorage - courseId:", formData.course, "courseName:", courseName);
            localStorage.setItem('currentExamCourseId', formData.course);
            localStorage.setItem('currentExamCourseName', courseName);
            console.log("localStorage after saving:", {
              courseId: localStorage.getItem('currentExamCourseId'),
              courseName: localStorage.getItem('currentExamCourseName')
            });
            handleNext();
          },
          onError: (error) => {
            console.error("Failed to update proctored exam:", error);
            toast.error("Failed to update exam details. Please try again.");
          },
        }
      );
    } else {
      // Create new exam
      console.log("Creating proctored exam with data:", {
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
      });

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
          onSuccess: (response) => {
            console.log("Proctored exam created successfully:", response);
            const newExamId = response.data.examId;
            console.log("Setting examId to:", newExamId);
            setIsExamCreated(true);
            // Save course info to localStorage
            console.log("Saving to localStorage - courseId:", formData.course, "courseName:", courseName);
            localStorage.setItem('currentExamCourseId', formData.course);
            localStorage.setItem('currentExamCourseName', courseName);
            console.log("localStorage after saving:", {
              courseId: localStorage.getItem('currentExamCourseId'),
              courseName: localStorage.getItem('currentExamCourseName')
            });
            handleNext();
          },
          onError: (error) => {
            console.error("Failed to create proctored exam:", error);
            toast.error("Failed to create exam. Please try again.");
          },
        }
      );
      
      // Test localStorage saving immediately
      console.log("Testing localStorage saving immediately - courseId:", formData.course, "courseName:", courseName);
      localStorage.setItem('testCourseId', formData.course);
      localStorage.setItem('testCourseName', courseName);
      console.log("Test localStorage values:", {
        testCourseId: localStorage.getItem('testCourseId'),
        testCourseName: localStorage.getItem('testCourseName')
      });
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
            console.log("Proctored exam published successfully");
            router.push("/admin/exams");
          },
          onError: (error) => {
            console.error("Failed to publish proctored exam:", error);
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
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/admin/exams")}
            className="text-gray-600 hover:text-gray-900"
          >
            <CircleChevronLeft className="h-4 w-4" />
          </Button>
          <HeaderTitle>Edit Proctored Exam</HeaderTitle>
        </div>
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
              key={`details-${examId}-${exam?.title || ""}-${
                exam?.examType || ""
              }`}
              onSubmit={handleCreateProctoredExam}
              isLoading={isCreating || isUpdatingDetails}
              formRef={formRef}
              examType="proctored"
              clearFormData={false} // Don't clear form data when editing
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
                courseName={courseInfo?.name || "Course"}
                courseId={courseInfo?.id || ""}
                examCategory={exam?.examCategory}
              />
              {/* Debug logging */}
              {(() => {
                console.log("QuestionsHeader props debug:", {
                  courseInfo,
                  courseName: courseInfo?.name,
                  courseId: courseInfo?.id
                });
                return null;
              })()}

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
                <Preview exam={exam} questions={questions as any} preview={preview} />
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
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
                  } else {
                    // Other tabs - just move to next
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
