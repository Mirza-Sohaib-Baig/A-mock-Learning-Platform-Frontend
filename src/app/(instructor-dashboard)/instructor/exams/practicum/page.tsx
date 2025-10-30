"use client";

import { Header, HeaderTitle } from "@/components/header";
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
    if (!examId) {
      return;
    }

    const currentTabIndex = examTabs[type].findIndex(
      (tab) => tab.value === activeTab
    );
    const targetTabIndex = examTabs[type].findIndex(
      (tab) => tab.value === value
    );

    if (targetTabIndex < currentTabIndex) {
      setActiveTab(value);
      return;
    }

    if (targetTabIndex === currentTabIndex + 1) {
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
    if (currentIndex < examTabs[type].length - 1) {
      const nextTab = examTabs[type][currentIndex + 1].value;
      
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
    if (!isExamCreated) {
      const initialData: CreatePracticumExamRequest = {
        title: formData.examTitle || "",
        courseId: formData.course || "",
        duration: parseInt(formData.duration) || 30,
        examType: type as "practicum",
        examCategory: formData.examType as
          | "final"
          | "midterm"
          | "quiz"
          | "assignment"
          | "practical"
          | "project"
          | "homework",
        examScore: parseInt(formData.examScore) || 100,
        passingScore: parseInt(formData.passingScore) || 70,
        examDate: formData.date?.toISOString() || new Date().toISOString(),
        maxAttempts: parseInt(formData.noOfAttempt) || -1,
        instructions: formData.examInstructions || "",
        description: formData.description || "",
      };

      createExam(initialData, {
        onSuccess: (data: any) => {
          const newExamId = data.data?.examId || data.examId;
          setExamId(newExamId);
          setIsExamCreated(true);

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
      updateExamDetails(
        {
          examId: examId!,
          data: {
            title: formData.examTitle || "",
            courseId: formData.course || "",
            duration: parseInt(formData.duration) || 30,
            examType: type as "practicum",
            examCategory: formData.examType as
              | "final"
              | "midterm"
              | "quiz"
              | "assignment"
              | "practical"
              | "project"
              | "homework",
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
            const currentIndex = examTabs[type].findIndex(
              (tab) => tab.value === activeTab
            );
            if (currentIndex < examTabs[type].length - 1) {
              const nextTab = examTabs[type][currentIndex + 1].value;
              setActiveTab(nextTab);
            }
          },
          onError: (error: any) => {
            console.error("Failed to update practicum exam details:", error);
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
      
      const descriptionHeading = Array.from(doc.querySelectorAll("h2")).find(
        (h2) => h2.textContent?.includes("Problem Description:")
      );
      const description = descriptionHeading?.nextElementSibling?.textContent ||
        doc.querySelector("p")?.textContent ||
        "";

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

      const inputHeading = Array.from(doc.querySelectorAll("h2")).find(
        (h2) => h2.textContent?.includes("Input Format:")
      );
      const inputFormat = inputHeading?.nextElementSibling?.textContent || "";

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

  const handlePublishPracticumExam = () => {
    if (!examId) {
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
        router.push("/instructor/exams");
      },
      onError: (error) => {
        console.error("Failed to publish exam:", error);
      },
    });
  };

  return (
    <div className="relative h-screen">
      <Header>
        <HeaderTitle>Practicum Exam</HeaderTitle>
      </Header>
      <div className="px-6 py-4">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="h-10 rounded">
            {examTabs[type].map((tab, index) => {
              let isDisabled = false;
              
              if (index > currentTabIndex + 1) {
                isDisabled = true;
              } else if (index === 1 && !examId) {
                isDisabled = true;
              } else if (index === 2 && !examId) {
                isDisabled = true;
              } else if (index === 3 && !examId) {
                isDisabled = true;
              } else if (index === 4 && (!examId || !hasTimeslots)) {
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
              clearFormData={!examId}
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
                  const currentIndex = examTabs[type].findIndex(
                    (tab) => tab.value === activeTab
                  );
                  if (currentIndex === 0) {
                    if (formRef.current) {
                      formRef.current.submit();
                    } else {
                      handleNext();
                    }
                  } else if (currentIndex === 1) {
                    if (assessmentEditorRef.current) {
                      assessmentEditorRef.current.submit();
                      setTimeout(() => handleNext(), 100);
                    } else {
                      handleNext();
                    }
                  } else if (currentIndex === 2) {
                    if (rubricsEditorRef.current) {
                      rubricsEditorRef.current.submit();
                      setTimeout(() => handleNext(), 100);
                    } else {
                      handleNext();
                    }
                  } else if (currentIndex === 3) {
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
