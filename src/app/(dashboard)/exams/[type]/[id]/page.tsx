"use client";

import React, { useState, useRef, useEffect } from "react";
import { ExamType } from "@/types/exam-type";
import { Header, HeaderTitle } from "../../../_components/header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { examTabs } from "@/constants/exam-tabs";
import { DetailForm } from "../_components/detail-form";
import { Editor } from "../_components/editor";
import Preview from "../_components/preview";
import { QuestionLibrary } from "../_components/question-library";
import { use } from "react";
import { ActionButtons } from "../_components/action-buttons";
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
  `

export default function EditExamPage({
  params,
}: {
  params: Promise<{ type: ExamType; id: string }>;
}) {
  const { type, id: examId } = use(params);
  const [activeTab, setActiveTab] = useState(examTabs[type][0].value);
  const [isExamCreated, setIsExamCreated] = useState(true); // Always true in edit mode
  const [isEditMode, setIsEditMode] = useState(true); // Always true in edit mode
  const formRef = useRef<{ submit: () => void } | null>(null);
  const assessmentEditorRef = useRef<{ submit: () => void } | null>(null);
  const rubricsEditorRef = useRef<{ submit: () => void } | null>(null);
  const router = useRouter();

  // Debug refs and examId
  React.useEffect(() => {
    console.log("Edit mode state updated:", {
      examId,
      isExamCreated,
      isEditMode,
      activeTab,
      formRef: formRef.current,
      assessmentEditorRef: assessmentEditorRef.current,
      rubricsEditorRef: rubricsEditorRef.current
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
  console.log("Edit mode - Current exam data:", exam);
  console.log("Edit mode - Current preview data:", preview);
  console.log("Edit mode - Current completeExam data:", completeExam);
  console.log("Edit mode - isLoadingCompleteExam:", isLoadingCompleteExam);
  console.log("Edit mode - completeExamError:", completeExamError);

  const isPracticum = type === ExamType.PRACTICUM;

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
    if (activeTab === "preview-publish" && examId && isPracticum) {
      console.log("Reached review tab, forcing exam data refresh...");
      // Force a refetch of the exam data
      queryClient.invalidateQueries({ queryKey: ["practicum-exam", examId] });
      queryClient.invalidateQueries({ queryKey: ["practicum-exam-preview", examId] });
      queryClient.invalidateQueries({ queryKey: ["practicum-exam-complete", examId] });
      
      // Also force a refetch
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ["practicum-exam", examId] });
        queryClient.refetchQueries({ queryKey: ["practicum-exam-preview", examId] });
        queryClient.refetchQueries({ queryKey: ["practicum-exam-complete", examId] });
      }, 100);
    }
  }, [activeTab, examId, isPracticum, queryClient]);

  const handleTabChange = (value: string) => {
    if (isPracticum) {
      // For Practicum exams, only allow navigation to completed tabs or the next available tab
      const currentTabIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
      const targetTabIndex = examTabs[type].findIndex(tab => tab.value === value);
      
      if (targetTabIndex <= currentTabIndex + 1) {
        setActiveTab(value);
      }
    } else {
      setActiveTab(value);
    }
  };

  const handleNext = () => {
    const currentIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
    if (currentIndex < examTabs[type].length - 1) {
      setActiveTab(examTabs[type][currentIndex + 1].value);
    }
  };

  const handleBack = () => {
    const currentIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
    if (currentIndex > 0) {
      setActiveTab(examTabs[type][currentIndex - 1].value);
    }
  };

  const handleCreatePracticumExam = (formData: {
    examTitle: string;
    examCategory: string;
    noOfAttempt: string;
    course: string;
    passingScore: string;
    examScore: string;
    examInstructions: string;
    duration: string;
    date: Date;
    description: string;
  }) => {
    console.log("handleCreatePracticumExam called", { isExamCreated, examId, formData });
    
    if (!isExamCreated) {
      // Create new exam
      console.log("Creating new exam");
      const initialData: CreatePracticumExamRequest = {
        title: formData.examTitle,
        description: formData.description,
        courseId: formData.course,
        duration: parseInt(formData.duration),
        examType: type as "practicum" | "proctored" | "practice_assignment",
        examCategory: formData.examCategory as "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework",
        examScore: parseInt(formData.examScore),
        passingScore: parseInt(formData.passingScore),
        examDate: formData.date.toISOString(),
        maxAttempts: parseInt(formData.noOfAttempt),
        instructions: formData.examInstructions,
      };

      createExam(initialData, {
        onSuccess: (data: any) => {
          console.log("Exam created successfully:", data);
          const currentIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
          if (currentIndex < examTabs[type].length - 1) {
            setActiveTab(examTabs[type][currentIndex + 1].value);
          }
        },
        onError: (error) => {
          console.error("Failed to create exam:", error);
        }
      });
    } else {
      // Update existing exam details
      console.log("Updating existing exam details");
      updateExamDetails({
        examId: examId!,
        data: {
          title: formData.examTitle,
          description: formData.description,
          courseId: formData.course,
          duration: parseInt(formData.duration),
          examType: type as "practicum" | "proctored" | "practice_assignment",
          examCategory: formData.examCategory as "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework",
          examScore: parseInt(formData.examScore),
          passingScore: parseInt(formData.passingScore),
          examDate: formData.date.toISOString(),
          maxAttempts: parseInt(formData.noOfAttempt),
          instructions: formData.examInstructions,
        },
      }, {
        onSuccess: () => {
          console.log("Exam details updated successfully");
          const currentIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
          if (currentIndex < examTabs[type].length - 1) {
            setActiveTab(examTabs[type][currentIndex + 1].value);
          }
        },
        onError: (error) => {
          console.error("Failed to update exam details:", error);
          // Fallback: move to next tab even if update fails
          const currentIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
          if (currentIndex < examTabs[type].length - 1) {
            setActiveTab(examTabs[type][currentIndex + 1].value);
          }
        }
      });
    }
  };

  const handleUpdateAssessment = (content: string) => {
    console.log("handleUpdateAssessment called with content:", content);
    console.log("examId:", examId);
    
    if (!examId) {
      console.error("examId is not available - exam must be created first");
      return;
    }

    // Parse the HTML content to extract structured data
    const parseProblemContent = (htmlContent: string) => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlContent, 'text/html');
      
      // Extract title from h1
      const titleElement = doc.querySelector('h1');
      const title = titleElement ? titleElement.textContent?.replace('Problem Title: ', '') || 'Assessment Problem' : 'Assessment Problem';
      
      // Extract description from h2 and p elements
      const descriptionElement = doc.querySelector('h2');
      const description = descriptionElement ? htmlContent : htmlContent;
      
      // Extract functional requirements
      const functionalRequirements = Array.from(doc.querySelectorAll('h2')).map(h2 => {
        if (h2.textContent?.includes('Functional Requirements')) {
          const nextElements = [];
          let current = h2.nextElementSibling;
          while (current && current.tagName !== 'H2') {
            nextElements.push(current.textContent);
            current = current.nextElementSibling;
          }
          return nextElements.filter(text => text && text.trim()).map(text => text?.trim() || '');
        }
        return [];
      }).flat();

      return {
        title,
        description,
        functionalRequirements,
        inputFormat: 'Standard input format',
        outputFormat: 'Standard output format',
        testCases: []
      };
    };

    const problemData = parseProblemContent(content);
    console.log("Parsed problem data:", problemData);
    console.log("Calling updateProblem with data:", problemData);

    updateProblem({
      examId,
      data: problemData,
    }, {
      onSuccess: () => {
        console.log("Assessment updated successfully");
        const currentIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
        if (currentIndex < examTabs[type].length - 1) {
          setActiveTab(examTabs[type][currentIndex + 1].value);
        }
      },
      onError: (error) => {
        console.error("Failed to update assessment:", error);
      },
    });
  };

  const handleUpdateRubrics = (content: string) => {
    console.log("handleUpdateRubrics called with content:", content);
    console.log("examId:", examId);
    
    if (!examId) {
      console.error("examId is not available - exam must be created first");
      return;
    }

    // Parse the HTML content to extract structured data
    const parseRubricContent = (htmlContent: string) => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlContent, 'text/html');
      
      // Extract title from h1 or h2
      const titleElement = doc.querySelector('h1, h2');
      const title = titleElement ? (titleElement.textContent || 'Grading Rubric') : 'Grading Rubric';
      
      // Extract criteria from the content
      const criteria = {
        clarity: { maxPoints: 25, criteria: 'Clear and well-structured content' },
        completeness: { maxPoints: 25, criteria: 'Complete coverage of requirements' },
        accuracy: { maxPoints: 25, criteria: 'Accurate implementation and logic' },
        presentation: { maxPoints: 25, criteria: 'Professional presentation and formatting' }
      };

      return {
        title,
        criteria,
        totalPoints: 100,
        instructions: htmlContent
      };
    };

    const rubricData = parseRubricContent(content);
    console.log("Parsed rubric data:", rubricData);
    console.log("Calling updateRubric with data:", rubricData);

    updateRubric({
      examId,
      data: rubricData,
    }, {
      onSuccess: () => {
        console.log("Rubrics updated successfully");
        const currentIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
        if (currentIndex < examTabs[type].length - 1) {
          setActiveTab(examTabs[type][currentIndex + 1].value);
        }
      },
      onError: (error) => {
        console.error("Failed to update rubrics:", error);
      },
    });
  };

  const handlePublishPracticumExam = () => {
    if (examId) {
      publishExam({
        examId,
        data: {
          status: "published",
          isActive: true,
        },
      }, {
        onSuccess: () => {
          // Navigate back to exams list or show success message
          console.log("Exam published successfully");
          // Redirect to exams listing page
          window.location.href = "/exams";
        },
      });
    }
  };

  const isLastTab = activeTab === "preview-publish";
  const currentTabIndex = examTabs[type].findIndex(tab => tab.value === activeTab);

  return (
    <div className="relative h-screen">
      <Header>
        <HeaderTitle>Edit Exam</HeaderTitle>
      </Header>
      {/* Loading state when exam data is being fetched */}
      {(isLoadingExam || isLoadingCompleteExam) && (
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
            {examTabs[type].map((tab, index) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className={`text-xs rounded h-8 min-w-30 px-6 ${
                  isPracticum && index <= currentTabIndex ? 'text-blue-600' : ''
                }`}
                disabled={isPracticum && index > currentTabIndex + 1}
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="exam-details" className="h-full max-w-5xl">
            <DetailForm 
              key={`details-${examId}-${completeExam?.title || exam?.title || ""}-${completeExam?.examType || exam?.examType || ""}`}
              onSubmit={isPracticum ? handleCreatePracticumExam : undefined}
              isLoading={isCreating || isUpdatingDetails}
              formRef={formRef}
              savedExamData={completeExam || exam}
            />
          </TabsContent>
          <TabsContent value="assessment" className="h-full max-w-5xl">
            {isPracticum ? (
              <Editor 
                key={`assessment-${examId}-${completeExam?.problem?.description || exam?.problem?.description || ""}`}
                defaultValue={completeExam?.problem?.description || exam?.problem?.description || "<h2>Assessment Problem</h2><p>Write your assessment problem here...</p>"}
                onSubmit={handleUpdateAssessment}
                isLoading={isUpdatingProblem}
                editorRef={assessmentEditorRef}
              />
            ) : (
              <Editor defaultValue={assessmentContent} />
            )}
          </TabsContent>
          <TabsContent value="questions" className="h-full max-w-5xl">
            <QuestionLibrary />
          </TabsContent>
          <TabsContent value="rubrics" className="h-full max-w-5xl">
            {isPracticum ? (
              <Editor 
                key={`rubrics-${examId}-${completeExam?.rubric?.instructions || exam?.rubric?.instructions || ""}`}
                defaultValue={completeExam?.rubric?.instructions || exam?.rubric?.instructions || "<h2>Grading Rubric</h2><p>Write your grading rubric here...</p>"}
                onSubmit={handleUpdateRubrics}
                isLoading={isUpdatingRubric}
                editorRef={rubricsEditorRef}
              />
            ) : (
              <Editor defaultValue="<h1>Rubrics</h1>" />
            )}
          </TabsContent>
          <TabsContent value="preview-publish" className="h-full max-w-6xl">
            {isPracticum ? (
              <div>
                {completeExam && completeExam.examId ? (
                  <Preview 
                    exam={exam} 
                    preview={preview} 
                    completeExam={completeExam}
                  />
                ) : (
                  <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                      <div className="text-gray-400 mb-2">
                        <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <h3 className="text-sm font-medium text-gray-900 mb-1">Loading exam data...</h3>
                      <p className="text-xs text-gray-500">Please wait while we load the exam information.</p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Preview 
                exam={exam} 
                preview={preview} 
                completeExam={completeExam}
              />
            )}
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
        <ActionButtons 
          submitLabel={isLastTab ? "Publish" : "Next"}
          onBack={isPracticum ? handleBack : undefined}
          onSubmit={isPracticum ? (isLastTab ? handlePublishPracticumExam : () => {
            // Handle different tabs
            const currentIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
            if (currentIndex === 0) {
              // First tab - trigger form submission
              console.log("Triggering form submission for first tab");
              console.log("formRef.current:", formRef.current);
              console.log("isCreating:", isCreating);
              console.log("isUpdatingDetails:", isUpdatingDetails);
              // If exam is not created yet, create it with default values
              if (!isExamCreated) {
                console.log("Creating exam with default values");
                const defaultFormData = {
                  examTitle: "New Exam",
                  examCategory: "final",
                  noOfAttempt: "3",
                  course: "550e8400-e29b-41d4-a716-446655440002",
                  passingScore: "50",
                  examScore: "100",
                  examInstructions: "Default instructions",
                  duration: "60",
                  date: new Date(),
                  description: "Default description"
                };
                handleCreatePracticumExam(defaultFormData);
              } else {
                // If exam already exists, trigger form submission to save any changes
                console.log("Exam exists, triggering form submission to save changes");
                if (formRef.current) {
                  formRef.current.submit();
                } else {
                  console.log("formRef.current is null, moving to next tab");
                  handleNext();
                }
              }
            } else if (currentIndex === 1 && !isUpdatingProblem) {
              // Assessment tab - trigger editor submission
              console.log("Triggering assessment submission");
              console.log("assessmentEditorRef.current:", assessmentEditorRef.current);
              if (assessmentEditorRef.current) {
                assessmentEditorRef.current.submit();
              } else {
                console.error("assessmentEditorRef.current is null");
                // Fallback: just move to next tab for now
                handleNext();
              }
            } else if (currentIndex === 3 && !isUpdatingRubric) {
              // Rubrics tab - trigger editor submission
              console.log("Triggering rubrics submission");
              if (rubricsEditorRef.current) {
                rubricsEditorRef.current.submit();
              } else {
                console.error("rubricsEditorRef.current is null");
                // Fallback: just move to next tab for now
                handleNext();
              }
            } else if (currentIndex > 0) {
              handleNext();
            }
          }) : undefined}
          isSubmitDisabled={isPracticum && (isCreating || isUpdatingDetails || isUpdatingProblem || isUpdatingRubric || isPublishing)}
        />
      </div>
    </div>
  );
} 