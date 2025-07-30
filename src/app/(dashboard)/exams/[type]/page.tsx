"use client";

import React, { useState, useRef, useEffect } from "react";
import { ExamType } from "@/types/exam-type";
import { Header, HeaderTitle } from "../../_components/header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { examTabs } from "@/constants/exam-tabs";
import { DetailForm } from "./_components/detail-form";
import { Editor } from "./_components/editor";
import Preview from "./_components/preview";

import { use } from "react";
import { ActionButtons } from "./_components/action-buttons";
import { RichEditorProvider } from "@/components/ui/rich-editor";
import { usePracticumExam } from "@/hooks/use-practicum-exam";
import { CreatePracticumExamRequest } from "@/types/practicum-exam";
import { useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";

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

export default function ExamsPage({
  params,
}: {
  params: Promise<{ type: ExamType; id?: string }>;
}) {
  const { type, id: examIdFromUrl } = use(params);
  const [activeTab, setActiveTab] = useState(examTabs[type][0].value);
  const [examId, setExamId] = useState<string | undefined>(examIdFromUrl);
  const [isExamCreated, setIsExamCreated] = useState(!!examIdFromUrl);
  const [isEditMode, setIsEditMode] = useState(!!examIdFromUrl);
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
    completeExamError,
  } = usePracticumExam(examId);

  // Debug exam data
  console.log("Current exam data:", exam);
  console.log("Current preview data:", preview);
  console.log("Current completeExam data:", completeExam);
  console.log("isLoadingCompleteExam:", isLoadingCompleteExam);
  console.log("completeExamError:", completeExamError);

  // Initialize exam data when in edit mode
  useEffect(() => {
    if (isEditMode && examId) {
      console.log("Edit mode detected, initializing exam data for:", examId);
      // The usePracticumExam hook will automatically fetch the exam data
      // when examId is provided
    }
  }, [isEditMode, examId]);

  // Force refresh exam data when reaching review tab
  React.useEffect(() => {
    if (activeTab === "preview-publish" && examId) {
      console.log("Reached review tab, forcing exam data refresh...");
      // Force a refetch of the exam data
      queryClient.invalidateQueries({ queryKey: ["practicum-exam", examId] });
      queryClient.invalidateQueries({
        queryKey: ["practicum-exam-preview", examId],
      });
      queryClient.invalidateQueries({
        queryKey: ["practicum-exam-complete", examId],
      });

      // Also force a refetch
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ["practicum-exam", examId] });
        queryClient.refetchQueries({
          queryKey: ["practicum-exam-preview", examId],
        });
        queryClient.refetchQueries({
          queryKey: ["practicum-exam-complete", examId],
        });
      }, 100);
    }
  }, [activeTab, examId, queryClient]);

  const handleTabChange = (value: string) => {
    // For Practicum exams, only allow navigation to completed tabs or the next available tab
    const currentTabIndex = examTabs[type].findIndex(
      (tab) => tab.value === activeTab
    );
    const targetTabIndex = examTabs[type].findIndex(
      (tab) => tab.value === value
    );

    if (targetTabIndex <= currentTabIndex + 1) {
      setActiveTab(value);
    }
  };

  const handleNext = () => {
    const currentIndex = examTabs[type].findIndex(
      (tab) => tab.value === activeTab
    );
    if (currentIndex < examTabs[type].length - 1) {
      setActiveTab(examTabs[type][currentIndex + 1].value);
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
        examType: type as "practicum" | "proctored" | "practice_assignment",
        examCategory: formData.examType as
          | "final"
          | "midterm"
          | "quiz"
          | "assignment"
          | "practical"
          | "project"
          | "homework",
        examScore: parseInt(formData.examScore) || 20,
        passingScore: parseInt(formData.passingScore) || 70,
        examDate: formData.date?.toISOString() || new Date().toISOString(),
        maxAttempts: parseInt(formData.noOfAttempt) || -1,
        instructions: formData.examInstructions || "",
        description: formData.description || "",
      };

      console.log("Creating exam with data:", initialData);
      createExam(initialData, {
        onSuccess: (data: any) => {
          console.log("Exam created successfully:", data);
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
          console.error("Failed to create exam:", error);
        },
      });
    } else {
      console.log("Updating existing exam details");
      // Update existing exam details
      updateExamDetails(
        {
          examId: examId!,
          data: {
            title: formData.examTitle || "",
            courseId: formData.course || "",
            duration: parseInt(formData.duration) || 30,
            examType: type as "practicum" | "proctored" | "practice_assignment",
            examCategory: formData.examType as
              | "final"
              | "midterm"
              | "quiz"
              | "assignment"
              | "practical"
              | "project"
              | "homework",
            examScore: parseInt(formData.examScore) || 20,
            passingScore: parseInt(formData.passingScore) || 70,
            examDate: formData.date?.toISOString() || new Date().toISOString(),
            maxAttempts: parseInt(formData.noOfAttempt) || -1,
            instructions: formData.examInstructions || "",
            description: formData.description || "",
          },
        },
        {
          onSuccess: () => {
            console.log("Exam details updated successfully");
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
          onError: (error) => {
            console.error("Failed to update exam details:", error);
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

  const handleUpdateAssessment = (content: string) => {
    console.log("handleUpdateAssessment called with content:", content);
    console.log("examId:", examId);

    if (!examId) {
      console.error("examId is not available - exam must be created first");
      // If no examId, we need to create the exam first
      // For now, just move to next tab as fallback
      const currentIndex = examTabs[type].findIndex(
        (tab) => tab.value === activeTab
      );
      if (currentIndex < examTabs[type].length - 1) {
        setActiveTab(examTabs[type][currentIndex + 1].value);
      }
      return;
    }

    // Parse the HTML content to extract problem data
    const parseProblemContent = (htmlContent: string) => {
      // Create a temporary DOM element to parse HTML
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlContent, "text/html");

      // Extract title from h1
      const titleElement = doc.querySelector("h1");
      const title = titleElement
        ? titleElement.textContent?.replace("Problem Title:", "").trim() ||
          "Assessment Problem"
        : "Assessment Problem";

      // Extract description from h2 + p after "Problem Description:"
      let description = "";
      const descriptionHeading = Array.from(doc.querySelectorAll("h2")).find(
        (h2) => h2.textContent?.includes("Problem Description")
      );
      if (descriptionHeading) {
        const nextElement = descriptionHeading.nextElementSibling;
        if (nextElement && nextElement.tagName === "P") {
          description = nextElement.textContent || "";
        }
      }

      // Extract functional requirements from ul after "Functional Requirements:"
      const requirements: string[] = [];
      const requirementsHeading = Array.from(doc.querySelectorAll("h2")).find(
        (h2) => h2.textContent?.includes("Functional Requirements")
      );
      if (requirementsHeading) {
        const nextElement = requirementsHeading.nextElementSibling;
        if (nextElement && nextElement.tagName === "UL") {
          const listItems = nextElement.querySelectorAll("li");
          listItems.forEach((li) => {
            const text = li.textContent?.trim();
            if (text) requirements.push(text);
          });
        }
      }

      // Extract input format from h2 + p after "Input Format:"
      let inputFormat = "";
      const inputHeading = Array.from(doc.querySelectorAll("h2")).find((h2) =>
        h2.textContent?.includes("Input Format")
      );
      if (inputHeading) {
        const nextElement = inputHeading.nextElementSibling;
        if (nextElement && nextElement.tagName === "P") {
          inputFormat = nextElement.textContent || "";
        }
      }

      // Extract output format from h2 + p after "Output Format:"
      let outputFormat = "";
      const outputHeading = Array.from(doc.querySelectorAll("h2")).find((h2) =>
        h2.textContent?.includes("Output Format")
      );
      if (outputHeading) {
        const nextElement = outputHeading.nextElementSibling;
        if (nextElement && nextElement.tagName === "P") {
          outputFormat = nextElement.textContent || "";
        }
      }

      return {
        title,
        description: description || content, // Fallback to full content if parsing fails
        functionalRequirements:
          requirements.length > 0
            ? requirements
            : ["Requirement 1", "Requirement 2"],
        inputFormat: inputFormat || "Standard input format",
        outputFormat: outputFormat || "Standard output format",
        testCases: [],
      };
    };

    const problemData = parseProblemContent(content);
    console.log("Parsed problem data:", problemData);
    console.log("Calling updateProblem with data:", problemData);

    updateProblem(
      {
        examId,
        data: problemData,
      },
      {
        onSuccess: () => {
          console.log("Assessment updated successfully");
          const currentIndex = examTabs[type].findIndex(
            (tab) => tab.value === activeTab
          );
          if (currentIndex < examTabs[type].length - 1) {
            setActiveTab(examTabs[type][currentIndex + 1].value);
          }
        },
        onError: (error) => {
          console.error("Failed to update assessment:", error);
        },
      }
    );
  };

  const handleUpdateRubrics = (content: string) => {
    console.log("handleUpdateRubrics called with content:", content);
    console.log("examId:", examId);

    if (!examId) {
      console.error("examId is not available - exam must be created first");
      // If no examId, we need to create the exam first
      // For now, just move to next tab as fallback
      const currentIndex = examTabs[type].findIndex(
        (tab) => tab.value === activeTab
      );
      if (currentIndex < examTabs[type].length - 1) {
        setActiveTab(examTabs[type][currentIndex + 1].value);
      }
      return;
    }

    // Parse the HTML content to extract rubric data
    const parseRubricContent = (htmlContent: string) => {
      // Create a temporary DOM element to parse HTML
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlContent, "text/html");

      // Extract title from h1
      const titleElement = doc.querySelector("h1");
      const title = titleElement
        ? titleElement.textContent?.replace("Rubric Title:", "").trim() ||
          "Grading Rubric"
        : "Grading Rubric";

      // Extract criteria from the content
      // For now, we'll use a default structure but parse the content for instructions
      const criteria = {
        functionality: {
          maxPoints: 40,
          criteria: "Code works correctly and handles edge cases",
        },
        codeQuality: {
          maxPoints: 30,
          criteria: "Clean, readable, and well-structured code",
        },
        documentation: {
          maxPoints: 20,
          criteria: "Clear comments and documentation",
        },
        efficiency: {
          maxPoints: 10,
          criteria: "Optimal algorithm and performance",
        },
      };

      return {
        title,
        criteria,
        totalPoints: 100,
        instructions: content, // Use the full content as instructions
      };
    };

    const rubricData = parseRubricContent(content);
    console.log("Parsed rubric data:", rubricData);
    console.log("Calling updateRubric with data:", rubricData);

    updateRubric(
      {
        examId,
        data: rubricData,
      },
      {
        onSuccess: () => {
          console.log("Rubrics updated successfully");
          const currentIndex = examTabs[type].findIndex(
            (tab) => tab.value === activeTab
          );
          if (currentIndex < examTabs[type].length - 1) {
            setActiveTab(examTabs[type][currentIndex + 1].value);
          }
        },
        onError: (error) => {
          console.error("Failed to update rubrics:", error);
        },
      }
    );
  };

  const handlePublishPracticumExam = () => {
    if (examId) {
      publishExam(
        {
          examId,
          data: {
            status: "published",
            isActive: true,
          },
        },
        {
          onSuccess: () => {
            // Navigate back to exams list using Next.js router instead of window.location
            console.log("Exam published successfully");
            router.push("/exams");
          },
          onError: (error) => {
            console.error("Failed to publish exam:", error);
            // Don't navigate on error, let the user see the error message
          },
        }
      );
    }
  };

  const isLastTab = activeTab === "preview-publish";
  const currentTabIndex = examTabs[type].findIndex(
    (tab) => tab.value === activeTab
  );

  return (
    <div className="relative h-screen">
      <Header>
        <HeaderTitle>Exam</HeaderTitle>
      </Header>
      <div className="px-6 py-4">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="h-10 rounded">
            {examTabs[type].map((tab, index) => (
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
              key={`details-${examId}-${
                completeExam?.title || exam?.title || ""
              }-${completeExam?.examType || exam?.examType || ""}`}
              onSubmit={handleCreatePracticumExam}
              isLoading={isCreating || isUpdatingDetails}
              formRef={formRef}
              savedExamData={completeExam || exam}
            />
          </TabsContent>
          <TabsContent value="assessment" className="h-full max-w-5xl">
            <RichEditorProvider immediatelyRender>
              <Editor
                key={`assessment-${examId}-${
                  completeExam?.problem?.description ||
                  exam?.problem?.description ||
                  ""
                }`}
                defaultValue={
                  completeExam?.problem?.description ||
                  exam?.problem?.description ||
                  "<h2>Assessment Problem</h2><p>Write your assessment problem here...</p>"
                }
                onSubmit={handleUpdateAssessment}
                isLoading={isUpdatingProblem}
                editorRef={assessmentEditorRef}
              />
            </RichEditorProvider>
          </TabsContent>
          <TabsContent value="rubrics" className="h-full max-w-5xl">
            <RichEditorProvider immediatelyRender>
              <Editor
                key={`rubrics-${examId}-${
                  completeExam?.rubric?.instructions ||
                  exam?.rubric?.instructions ||
                  ""
                }`}
                defaultValue={
                  completeExam?.rubric?.instructions ||
                  exam?.rubric?.instructions ||
                  "<h2>Grading Rubric</h2><p>Write your grading rubric here...</p>"
                }
                onSubmit={handleUpdateRubrics}
                isLoading={isUpdatingRubric}
                editorRef={rubricsEditorRef}
              />
            </RichEditorProvider>
          </TabsContent>
          <TabsContent value="preview-publish" className="h-full max-w-6xl">
            <div>
              {isLoadingCompleteExam && (
                <div className="text-center py-4">
                  Loading complete exam data...
                </div>
              )}
              {completeExam && completeExam.examId && (
                <Preview completeExam={completeExam} />
              )}
              {(!completeExam || !completeExam.examId) &&
                !isLoadingCompleteExam && (
                  <div className="text-center py-4 text-red-600">
                    No exam data available. Please ensure all previous tabs are
                    completed.
                  </div>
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
                  } else if (currentIndex === 1 && !isUpdatingProblem) {
                    // Assessment tab - trigger editor submission
                    console.log("Triggering assessment submission");
                    if (assessmentEditorRef.current) {
                      assessmentEditorRef.current.submit();
                    } else {
                      console.error("assessmentEditorRef.current is null");
                      handleNext();
                    }
                  } else if (currentIndex === 2 && !isUpdatingRubric) {
                    // Rubrics tab - trigger editor submission
                    console.log("Triggering rubrics submission");
                    if (rubricsEditorRef.current) {
                      rubricsEditorRef.current.submit();
                    } else {
                      console.error("rubricsEditorRef.current is null");
                      handleNext();
                    }
                  } else if (currentIndex > 0) {
                    handleNext();
                  }
                }
          }
          isSubmitDisabled={
            isCreating ||
            isUpdatingDetails ||
            isUpdatingProblem ||
            isUpdatingRubric ||
            isPublishing
          }
        />
      </div>
    </div>
  );
}
