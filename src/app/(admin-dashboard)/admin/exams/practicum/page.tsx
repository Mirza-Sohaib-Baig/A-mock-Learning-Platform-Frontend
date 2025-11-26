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
import { useRouter } from "next/navigation";
import { useQueryState } from "nuqs";
import React, { useRef, useState } from "react";
import { toast } from "sonner";
import { ActionButtons } from "../_components/action-buttons";
import { DetailForm } from "../_components/detail-form";
import { Editor } from "../_components/editor";
import Preview from "../_components/preview";
import { TimeslotsSection } from "../_components/timeslots-section";


const assessmentContent = `
    <h1>Problem Title: Build a Functional Tic Tac Toe Game Engine</h1>

    <h2>Problem Description:</h2>
    <p>You are tasked with implementing the core game logic for a classic 3x3 Tic Tac Toe game. This will be part of a larger learning module on game development or algorithmic thinking.Your goal is to build a game engine that allows two players to play against each other in turns, detects winning conditions, and prevents invalid moves.</p>
    <p>You must write a program with the following features:</p>

    <h2>Functional Requirements:</h2>
    <p>Initialize an empty 3x3 board.<br>
    Alternate between Player X and Player O.<br>
    Accept input as a coordinate pair (row, column) for moves.<br>
    Validate moves:<br>
    • Reject moves to already occupied cells.<br>
    • Reject out-of-bound moves.<br>
    Display the current state of the board after each move.<br>
    Detect and declare:<br>
    • A winner if a player aligns three of their marks (horizontal, vertical, or diagonal).<br>
    • A draw if all cells are filled with no winner.</p>

    <h2>Input Format:</h2>
    <p>The game accepts a pair of integers for each turn:<br>
    Example:<br>
    Enter your move (row and column): 1 2<br>
    (Meaning row 1, column 2)<br>
    The first player is always X.</p>

    <h2>Output Format:</h2>
    <p>A board printed after every valid move.<br>
    A message printed when a player wins or the game ends in a draw.<br>
    Example:<br>
    Player X wins!<br>
    or<br>
    Game is a draw.</p>
  `;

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
  const handleUpdateAssessment = (content: string) => {
    if (!examId) {
      console.error("No exam ID found for updating assessment");
      return;
    }

    const parseProblemContent = (htmlContent: string) => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlContent, "text/html");

      const title =
        doc.querySelector("h1")?.textContent?.replace("Problem Title: ", "") ||
        "Assessment Problem";
      
      // Find description by looking for h2 with "Problem Description:" text
      const descriptionHeading = Array.from(doc.querySelectorAll("h2")).find(
        (h2) => h2.textContent?.includes("Problem Description:")
      );
      const description = descriptionHeading?.nextElementSibling?.textContent ||
        doc.querySelector("p")?.textContent ||
        "";

      // Find functional requirements by looking for h2 with "Functional Requirements:" text
      const requirementsHeading = Array.from(doc.querySelectorAll("h2")).find(
        (h2) => h2.textContent?.includes("Functional Requirements:")
      );
      const functionalRequirements: string[] = [];
      
      if (requirementsHeading) {
        let nextElement = requirementsHeading.nextElementSibling;
        while (nextElement && nextElement.tagName !== "H2") {
          if (nextElement.tagName === "P" && nextElement.textContent?.trim()) {
            functionalRequirements.push(nextElement.textContent.trim());
          }
          nextElement = nextElement.nextElementSibling;
        }
      }

      // Find input format by looking for h2 with "Input Format:" text
      const inputHeading = Array.from(doc.querySelectorAll("h2")).find(
        (h2) => h2.textContent?.includes("Input Format:")
      );
      const inputFormat = inputHeading?.nextElementSibling?.textContent || "";

      // Find output format by looking for h2 with "Output Format:" text
      const outputHeading = Array.from(doc.querySelectorAll("h2")).find(
        (h2) => h2.textContent?.includes("Output Format:")
      );
      const outputFormat = outputHeading?.nextElementSibling?.textContent || "";

      return {
        title,
        description: htmlContent,
        functionalRequirements,
        inputFormat,
        outputFormat,
        testCases: [],
      };
    };

    const problemData = parseProblemContent(content);

    updateProblem({
      examId,
      data: problemData,
    });
  };

  // Handle rubrics content updates
  const handleUpdateRubrics = (content: string) => {
    if (!examId) {
      console.error("No exam ID found for updating rubrics");
      return;
    }

    const parseRubricContent = (htmlContent: string) => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlContent, "text/html");

      const title =
        doc.querySelector("h1")?.textContent?.replace("Rubric Title: ", "") ||
        "Assessment Rubric";
      
      // Find instructions by looking for h2 with "Instructions:" text
      const instructionsHeading = Array.from(doc.querySelectorAll("h2")).find(
        (h2) => h2.textContent?.includes("Instructions:")
      );
      const instructions = instructionsHeading?.nextElementSibling?.textContent ||
        doc.querySelector("p")?.textContent ||
        "";

      const criteria: Record<string, { maxPoints: number; criteria: string }> =
        {};
      const criteriaElements = doc.querySelectorAll("h3, h4");

      criteriaElements.forEach((element) => {
        const criteriaName = element.textContent?.trim();
        if (criteriaName) {
          const nextElement = element.nextElementSibling;
          const criteriaText = nextElement?.textContent?.trim() || "";
          const pointsMatch = criteriaText.match(/(\d+)\s*points?/i);
          const maxPoints = pointsMatch ? parseInt(pointsMatch[1]) : 10;

          criteria[criteriaName] = {
            maxPoints,
            criteria: criteriaText,
          };
        }
      });

      const totalPoints = Object.values(criteria).reduce(
        (sum, criterion) => sum + criterion.maxPoints,
        0
      );

      return {
        title,
        instructions,
        criteria,
        totalPoints,
      };
    };

    const rubricData = parseRubricContent(content);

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
        // Redirect to exams list page after successful publish
        router.push("/admin/exams");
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
            onClick={() => router.push("/admin/exams")}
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
            <Editor
              key={`assessment-${examId}`}
              defaultValue={exam?.problem?.description || assessmentContent}
              onSubmit={handleUpdateAssessment}
              isLoading={isUpdatingProblem}
              editorRef={assessmentEditorRef}
            />
          </TabsContent>

          <TabsContent value="rubrics" className="h-full">
            <Editor
              key={`rubrics-${examId}`}
              defaultValue={exam?.rubric?.instructions || ""}
              onSubmit={handleUpdateRubrics}
              isLoading={isUpdatingRubric}
              editorRef={rubricsEditorRef}
            />
          </TabsContent>

          <TabsContent value="timeslots" className="h-full">
            <TimeslotsSection examId={examId} examDuration={exam?.duration} />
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
                    // Assessment tab - trigger editor submission and move to next tab
                    console.log("Triggering assessment editor submission");
                    if (assessmentEditorRef.current) {
                      assessmentEditorRef.current.submit();
                      // Move to next tab after submission
                      setTimeout(() => handleNext(), 100);
                    } else {
                      console.log(
                        "assessmentEditorRef.current is null, moving to next tab"
                      );
                      handleNext();
                    }
                  } else if (currentIndex === 2) {
                    // Rubrics tab - trigger editor submission and move to next tab
                    console.log("Triggering rubrics editor submission");
                    if (rubricsEditorRef.current) {
                      rubricsEditorRef.current.submit();
                      // Move to next tab after submission
                      setTimeout(() => handleNext(), 100);
                    } else {
                      console.log(
                        "rubricsEditorRef.current is null, moving to next tab"
                      );
                      handleNext();
                    }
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
            (isLastTab && (!examId || !hasTimeslots))
          }
        />
      </div>
    </div>
  );
}
