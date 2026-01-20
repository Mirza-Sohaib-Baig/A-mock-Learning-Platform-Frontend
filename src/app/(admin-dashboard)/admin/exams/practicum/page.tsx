"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { CircleChevronLeft } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { examTabs } from "@/constants/exam-tabs";
import { useExamTimeslots } from "@/hooks/use-exam-timeslots";
import { usePracticumExam } from "@/hooks/use-practicum-exam";
import { ExamType } from "@/types/exam-type";
import { CreatePracticumExamRequest } from "@/types/practicum-exam";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter, usePathname } from "next/navigation";
import { useQueryState } from "nuqs";
import React, { useRef, useState } from "react";
import { toast } from "sonner";
import { getExamsBasePath } from "@/lib/route-utils";
import { ActionButtons } from "../_components/action-buttons";
import { DetailForm } from "../_components/detail-form";
import { EditorRepeater } from "../_components/editor-repeater";
import Preview from "../_components/preview";
import { TimeslotsSection } from "../_components/timeslots-section";

export default function PracticumExamPage() {
  const type = ExamType.PRACTICUM;
  const [activeTab, setActiveTab] = useQueryState("tab", {
    defaultValue: examTabs[type][0].value,
  });
  const [examId, setExamId] = useState<string | undefined>(undefined);
  const [isExamCreated, setIsExamCreated] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const formRef = useRef<{ submit: () => void } | null>(null);
  const assessmentEditorRef = useRef<{ submit: () => void } | null>(null);
  const rubricsEditorRef = useRef<{ submit: () => void } | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const examsBasePath = getExamsBasePath(pathname);

  // State for repeater items
  const [assessmentItems, setAssessmentItems] = useState<Array<{ id: string; content: string; isRequired?: boolean; marks?: number }>>([]);
  const [rubricsItems, setRubricsItems] = useState<Array<{ id: string; content: string }>>([]);
  const [assessmentInitialized, setAssessmentInitialized] = useState(false);
  const [rubricsInitialized, setRubricsInitialized] = useState(false);
  const [isAssessmentValid, setIsAssessmentValid] = useState(false);

  // Debug refs and examId
  React.useEffect(() => {
    console.log("State updated:", {
      examId,
      isExamCreated,
      isEditMode,
      activeTab,
      formRef: formRef.current,
      assessmentEditorRef: assessmentEditorRef.current,
      rubricsEditorRef: rubricsEditorRef.current,
    });
  }, [activeTab, examId, isExamCreated, isEditMode]);

  // Debug activeTab changes specifically
  React.useEffect(() => {
    console.log("activeTab changed to:", activeTab);
  }, [activeTab]);

  const queryClient = useQueryClient();

  const {
    createExam,
    isCreating,
    updateExamDetails,
    isUpdatingDetails,
    updateProblem,
    isUpdatingProblem,
    updateRubric,
    isUpdatingRubric,
    publishExam,
    isPublishing,
    exam,
    preview,
    completeExam,
    isLoadingExam,
    isLoadingPreview,
    isLoadingCompleteExam,
  } = usePracticumExam(examId);

  // Get timeslots data to check if any exist
  const { data: timeslotsResponse } = useExamTimeslots(examId, { page: 1, limit: 1 });
  const hasTimeslots = timeslotsResponse?.data && timeslotsResponse.data.length > 0;

  // Initialize items from exam data (must be after exam is defined)
  React.useEffect(() => {
    if (assessmentInitialized || !exam) return;
    
    if (exam.problem?.questions && Array.isArray(exam.problem.questions)) {
      // If we have questions array (even if empty), use it
      if (exam.problem.questions.length > 0) {
        setAssessmentItems(
          exam.problem.questions.map((q) => ({
            id: q.id || `editor-${Date.now()}-${Math.random()}`,
            content: q.content || "",
            isRequired: q.required || false,
            marks: q.marks,
          }))
        );
      } else {
        // Empty array - initialize with one empty item
        setAssessmentItems([
          {
            id: `editor-${Date.now()}`,
            content: "",
            isRequired: false,
            marks: undefined,
          },
        ]);
      }
      setAssessmentInitialized(true);
    } else if (exam.problem?.description) {
      // Legacy: If we have old description format, convert to single question
      setAssessmentItems([
        {
          id: `editor-${Date.now()}`,
          content: exam.problem.description,
          isRequired: false,
          marks: undefined,
        },
      ]);
      setAssessmentInitialized(true);
    } else {
      // No problem data - initialize with empty content
      setAssessmentItems([
        {
          id: `editor-${Date.now()}`,
          content: "",
          isRequired: false,
          marks: undefined,
        },
      ]);
      setAssessmentInitialized(true);
    }
  }, [exam?.problem?.questions, exam?.problem?.description, exam, assessmentInitialized]);

  React.useEffect(() => {
    if (rubricsInitialized || !exam) return;
    
    if (exam.rubric?.criteria && Array.isArray(exam.rubric.criteria)) {
      // If we have criteria array (even if empty), use it
      if (exam.rubric.criteria.length > 0) {
        const criteriaArray = exam.rubric.criteria as Array<{ id?: string; content: string; order?: number }>;
        setRubricsItems(
          criteriaArray.map((c) => ({
            id: c.id || `editor-${Date.now()}-${Math.random()}`,
            content: c.content || "",
          }))
        );
      } else {
        // Empty array - initialize with one empty item
        setRubricsItems([
          {
            id: `editor-${Date.now()}`,
            content: "",
          },
        ]);
      }
      setRubricsInitialized(true);
    } else if (exam.rubric?.instructions) {
      // Legacy: If we have old instructions format, convert to single criterion
      setRubricsItems([
        {
          id: `editor-${Date.now()}`,
          content: exam.rubric.instructions,
        },
      ]);
      setRubricsInitialized(true);
    } else {
      // No rubric data - initialize with empty item
      setRubricsItems([
        {
          id: `editor-${Date.now()}`,
          content: "",
        },
      ]);
      setRubricsInitialized(true);
    }
  }, [exam?.rubric?.criteria, exam?.rubric?.instructions, exam, rubricsInitialized]);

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
      if (value === "assessment" && !examId) {
        toast.error("Please complete exam details first");
        return;
      }
      if (value === "rubrics" && !examId) {
        toast.error("Please complete exam details first");
        return;
      }
      if (value === "timeslots" && !examId) {
        toast.error("Please complete exam details first");
        return;
      }
      if (value === "preview-publish" && !examId) {
        toast.error("Please complete exam details first");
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
    console.log("handleNext called", {
      currentIndex,
      activeTab,
      totalTabs: examTabs[type].length,
    });
    if (currentIndex < examTabs[type].length - 1) {
      const nextTab = examTabs[type][currentIndex + 1].value;
      console.log("Moving to next tab:", nextTab);
      
      // Apply the same validation logic as handleTabChange
      if (nextTab === "assessment" && !examId) {
        toast.error("Please complete exam details first");
        return;
      }
      if (nextTab === "rubrics" && !examId) {
        toast.error("Please complete exam details first");
        return;
      }
      if (nextTab === "timeslots" && !examId) {
        toast.error("Please complete exam details first");
        return;
      }
      if (nextTab === "preview-publish" && !examId) {
        toast.error("Please complete exam details first");
        return;
      }
      if (nextTab === "preview-publish" && !hasTimeslots) {
        toast.error("Please add at least one timeslot before proceeding to preview");
        return;
      }
      
      setActiveTab(nextTab);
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
  const handleCreatePracticumExam = (formData: {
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
    console.log("handleCreatePracticumExam called", {
      isExamCreated,
      examId,
      formData,
    });

    if (!isExamCreated) {
      const initialData: CreatePracticumExamRequest = {
        title: formData.examTitle || "",
        courseId: formData.course || "",
        duration: parseInt(formData.duration) || 30,
        examCategory: "practicum", // Category is always practicum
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

      console.log("Creating practicum exam with data:", initialData);

      createExam(initialData, {
        onSuccess: (data: any) => {
          console.log("Practicum exam created successfully:", data);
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
          console.error("Failed to create practicum exam:", error);
        },
      });
    } else {
      console.log("Updating existing practicum exam details");
      updateExamDetails(
        {
          examId: examId!,
          data: {
            title: formData.examTitle || "",
            courseId: formData.course || "",
            duration: parseInt(formData.duration) || 30,
            examCategory: "practicum", // Category is always practicum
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
          },
        },
        {
          onSuccess: () => {
            console.log("Practicum exam details updated successfully");
            // Move to next tab after successful update
            const currentIndex = examTabs[type].findIndex(
              (tab) => tab.value === activeTab
            );
            if (currentIndex < examTabs[type].length - 1) {
              const nextTab = examTabs[type][currentIndex + 1].value;
              console.log("Moving to next tab:", nextTab);
              setActiveTab(nextTab);
            }
          },
          onError: (error: any) => {
            console.error("Failed to update practicum exam details:", error);
            // Fallback: move to next tab even if update fails
            console.log("Moving to next tab as fallback due to error");
            const currentIndex = examTabs[type].findIndex(
              (tab) => tab.value === activeTab
            );
            if (currentIndex < examTabs[type].length - 1) {
              setActiveTab(examTabs[type][currentIndex + 1].value);
            }
          },
        }
      );
    }
  };

  // Handle assessment content updates
  const handleUpdateAssessment = (items: Array<{ id: string; content: string; isRequired?: boolean; marks?: number }>) => {
    if (!examId) {
      console.error("No exam ID found for updating assessment");
      return;
    }

    // Format items according to the new DTO structure
    // marks is required, so ensure it's always a valid number
    const questions = items.map((item, index) => ({
      id: item.id,
      content: item.content,
      required: item.isRequired || false,
      order: index + 1,
      marks: item.marks !== undefined && item.marks !== null && !isNaN(item.marks) ? item.marks : 0,
    }));

    const problemData = {
      questions,
    };

    updateProblem({
      examId,
      data: problemData,
    });
  };

  // Handle rubrics content updates
  const handleUpdateRubrics = (items: Array<{ id: string; content: string }>) => {
    if (!examId) {
      console.error("No exam ID found for updating rubrics");
      return;
    }

    // Format items according to the new DTO structure
    const criteria = items.map((item, index) => ({
      id: item.id,
      content: item.content,
      order: index + 1,
    }));

    const rubricData = {
        criteria,
    };

    updateRubric({
      examId,
      data: rubricData,
    });
  };

  // Handle exam publishing
  const handlePublishPracticumExam = () => {
    if (!examId) {
      console.error("No exam ID found");
      toast.error("No exam ID found. Please create an exam first.");
      return;
    }



    if (!hasTimeslots) {
      toast.error("You need at least one timeslot to publish the exam. Please add timeslots in the Time Slots tab.");
      return;
    }

    publishExam({
      examId,
      data: {
        status: "published",
        isActive: true,
      },
    }, {
      onSuccess: () => {
        // Redirect to exams list page after successful publish - use role-aware path
        router.push(examsBasePath);
      },
      onError: (error) => {
        console.error("Failed to publish exam:", error);
        // Error handling is already done in the hook
      },
    });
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
          <HeaderTitle>Practicum Exam</HeaderTitle>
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
                // Assessment tab - need exam ID
                isDisabled = true;
              } else if (index === 2 && !examId) {
                // Rubrics tab - need exam ID (assessment has default content, so allow progression)
                isDisabled = true;
              } else if (index === 3 && !examId) {
                // Time slots tab - need exam ID (rubrics has default content, so allow progression)
                isDisabled = true;
              } else if (index === 4 && (!examId || !hasTimeslots)) {
                // Preview tab - need exam ID and at least one timeslot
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
              onSubmit={handleCreatePracticumExam}
              isLoading={isCreating || isUpdatingDetails}
              formRef={formRef}
              examType="practicum"
              clearFormData={!examId} // Clear form data when creating new exam
              savedExamData={exam}
            />
          </TabsContent>

          <TabsContent value="assessment" className="h-full">
            <EditorRepeater
              key={`assessment-${examId}`}
              items={assessmentItems}
              onChange={(items) => {
                setAssessmentItems(items);
                // Auto-save on change (optional, or remove this and only save on submit)
              }}
              showRequiredToggle={true}
              isLoading={isUpdatingProblem}
              editorRef={assessmentEditorRef}
              examScore={exam?.examScore}
              onValidationChange={setIsAssessmentValid}
            />
          </TabsContent>

          <TabsContent value="rubrics" className="h-full">
            <EditorRepeater
              key={`rubrics-${examId}`}
              items={rubricsItems}
              onChange={(items) => {
                setRubricsItems(items);
                // Auto-save on change (optional, or remove this and only save on submit)
              }}
              showRequiredToggle={false}
              isLoading={isUpdatingRubric}
              editorRef={rubricsEditorRef}
            />
          </TabsContent>

          <TabsContent value="timeslots" className="h-full">
            <TimeslotsSection 
              examId={examId} 
              examDuration={exam?.duration} 
              examDate={exam?.examDate}
            />
          </TabsContent>

          <TabsContent value="preview-publish" className="space-y-6">
            <div className="max-w-6xl">
              {isLoadingCompleteExam ? (
                <div className="space-y-4">
                  <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-32 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-32 bg-gray-200 rounded animate-pulse"></div>
                </div>
              ) : (
                <Preview completeExam={completeExam} exam={exam} />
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
              ? handlePublishPracticumExam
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
                  } else if (currentIndex === 1) {
                    // Assessment tab - validate marks match exactly before proceeding
                    if (!isAssessmentValid) {
                      toast.error("Total marks must exactly match exam score before proceeding");
                      return;
                    }
                    // Trigger editor submission and move to next tab
                    console.log("Triggering assessment editor submission");
                    handleUpdateAssessment(assessmentItems);
                      // Move to next tab after submission
                      setTimeout(() => handleNext(), 100);
                  } else if (currentIndex === 2) {
                    // Rubrics tab - trigger editor submission and move to next tab
                    console.log("Triggering rubrics editor submission");
                    handleUpdateRubrics(rubricsItems);
                      // Move to next tab after submission
                      setTimeout(() => handleNext(), 100);
                  } else if (currentIndex === 3) {
                    // Timeslots tab - check if timeslots exist before moving to next tab
                    console.log("Moving from timeslots tab to next tab");
                    if (!hasTimeslots) {
                      toast.error("Please add at least one timeslot before proceeding to preview");
                      return;
                    }
                    handleNext();
                  } else if (currentIndex > 3) {
                    handleNext();
                  }
                }
          }
          isSubmitDisabled={
            isCreating ||
            isUpdatingDetails ||
            isUpdatingProblem ||
            isUpdatingRubric ||
            isPublishing ||
            (isLastTab && (!examId || !hasTimeslots)) ||
            (activeTab === "assessment" && !isAssessmentValid)
          }
        />
      </div>
    </div>
  );
}
