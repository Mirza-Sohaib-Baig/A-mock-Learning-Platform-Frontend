"use client";

import React, { useState, useRef, useEffect } from "react";
import { Header, HeaderTitle } from "../../_components/header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { examTabs } from "@/constants/exam-tabs";
import { DetailForm } from "../[type]/_components/detail-form";
import { QuestionLibrary } from "../[type]/_components/question-library";

import { use } from "react";
import { ActionButtons } from "../[type]/_components/action-buttons";
import { useProctoredExam } from "@/hooks/use-proctored-exam";
import { CreateProctoredExamRequest } from "@/services/proctored-exam-api";
import { useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { ExamType } from "@/types/exam-type";

export default function ProctoredExamPage({
  params,
}: {
  params: Promise<{ id?: string }>;
}) {
  const { id: examIdFromUrl } = use(params);
  const [activeTab, setActiveTab] = useState(examTabs[ExamType.PROCTORED][0].value);
  const [examId, setExamId] = useState<string | undefined>(examIdFromUrl);
  const [isExamCreated, setIsExamCreated] = useState(!!examIdFromUrl);
  const [isEditMode, setIsEditMode] = useState(!!examIdFromUrl);
  const formRef = useRef<{ submit: () => void } | null>(null);
  const router = useRouter();

  const queryClient = useQueryClient();
  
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
    isLoadingExam,
    isLoadingQuestions,
    isLoadingPreview,
    examError,
    questionsError,
    previewError,
  } = useProctoredExam(examId);

  const isLastTab = activeTab === "preview-publish";
  const currentTabIndex = examTabs[ExamType.PROCTORED].findIndex(tab => tab.value === activeTab);

  // Initialize exam data when in edit mode
  useEffect(() => {
    if (isEditMode && examId) {
      console.log("Edit mode detected, initializing proctored exam data for:", examId);
    }
  }, [isEditMode, examId]);

  const handleTabChange = (value: string) => {
    const currentTabIndex = examTabs[ExamType.PROCTORED].findIndex(tab => tab.value === activeTab);
    const targetTabIndex = examTabs[ExamType.PROCTORED].findIndex(tab => tab.value === value);
    
    if (targetTabIndex <= currentTabIndex + 1) {
      setActiveTab(value);
    }
  };

  const handleNext = () => {
    const currentIndex = examTabs[ExamType.PROCTORED].findIndex(tab => tab.value === activeTab);
    if (currentIndex < examTabs[ExamType.PROCTORED].length - 1) {
      setActiveTab(examTabs[ExamType.PROCTORED][currentIndex + 1].value);
    }
  };

  const handleBack = () => {
    const currentIndex = examTabs[ExamType.PROCTORED].findIndex(tab => tab.value === activeTab);
    if (currentIndex > 0) {
      setActiveTab(examTabs[ExamType.PROCTORED][currentIndex - 1].value);
    }
  };

  const handleCreateProctoredExam = (formData: {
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
    console.log("handleCreateProctoredExam called", { isExamCreated, examId, formData });
    
    if (!isExamCreated) {
      // Create new exam
      console.log("Creating new proctored exam");
      const initialData: CreateProctoredExamRequest = {
        title: formData.examTitle,
        description: formData.description,
        examType: "proctored",
        examCategory: formData.examCategory as "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework",
        courseId: formData.course,
        duration: parseInt(formData.duration),
        examDate: formData.date.toISOString(),
        maxAttempts: parseInt(formData.noOfAttempt),
        passingScore: parseInt(formData.passingScore),
        instructions: formData.examInstructions,
      };

      createExam.mutate(initialData, {
        onSuccess: (data: any) => {
          console.log("Proctored exam created successfully:", data);
          const newExamId = data.data?.examId || data.examId;
          setExamId(newExamId);
          setIsExamCreated(true);
          const currentIndex = examTabs[ExamType.PROCTORED].findIndex(tab => tab.value === activeTab);
          if (currentIndex < examTabs[ExamType.PROCTORED].length - 1) {
            setActiveTab(examTabs[ExamType.PROCTORED][currentIndex + 1].value);
          }
        },
        onError: (error: any) => {
          console.error("Failed to create proctored exam:", error);
        }
      });
    } else {
      // Update existing exam details
      console.log("Updating existing proctored exam details");
      updateExamDetails.mutate({
        examId: examId!,
        data: {
          title: formData.examTitle,
          description: formData.description,
          examType: "proctored",
          examCategory: formData.examCategory as "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework",
          courseId: formData.course,
          duration: parseInt(formData.duration),
          examDate: formData.date.toISOString(),
          maxAttempts: parseInt(formData.noOfAttempt),
          passingScore: parseInt(formData.passingScore),
          instructions: formData.examInstructions,
        },
      }, {
        onSuccess: () => {
          console.log("Proctored exam details updated successfully");
          const currentIndex = examTabs[ExamType.PROCTORED].findIndex(tab => tab.value === activeTab);
          if (currentIndex < examTabs[ExamType.PROCTORED].length - 1) {
            setActiveTab(examTabs[ExamType.PROCTORED][currentIndex + 1].value);
          }
        },
        onError: (error: any) => {
          console.error("Failed to update proctored exam details:", error);
          // Fallback: move to next tab even if update fails
          const currentIndex = examTabs[ExamType.PROCTORED].findIndex(tab => tab.value === activeTab);
          if (currentIndex < examTabs[ExamType.PROCTORED].length - 1) {
            setActiveTab(examTabs[ExamType.PROCTORED][currentIndex + 1].value);
          }
        }
      });
    }
  };

  const handlePublishProctoredExam = () => {
    if (examId) {
      publishExam.mutate({
        examId,
        data: {
          status: "published",
          isActive: true,
        },
      }, {
        onSuccess: () => {
          console.log("Proctored exam published successfully");
          window.location.href = "/exams";
        },
      });
    }
  };

  return (
    <div className="relative h-screen">
      <Header>
        <HeaderTitle>{isEditMode ? "Edit Proctored Exam" : "Create Proctored Exam"}</HeaderTitle>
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
                  index <= currentTabIndex ? 'text-blue-600' : ''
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
              savedExamData={exam}
            />
          </TabsContent>
          
          <TabsContent value="questions" className="h-full max-w-5xl">
            <QuestionLibrary />
          </TabsContent>
          
          <TabsContent value="preview-publish" className="h-full max-w-6xl">
            <div>
              {preview && preview.examId ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-lg border">
                      <h3 className="text-sm font-medium text-gray-500">Duration</h3>
                      <p className="text-2xl font-bold text-gray-900">{preview.summary.duration} min</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg border">
                      <h3 className="text-sm font-medium text-gray-500">Questions</h3>
                      <p className="text-2xl font-bold text-gray-900">{preview.summary.questions}</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg border">
                      <h3 className="text-sm font-medium text-gray-500">Max Marks</h3>
                      <p className="text-2xl font-bold text-gray-900">{preview.summary.maxMarks}</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg border">
                      <h3 className="text-sm font-medium text-gray-500">Passing Score</h3>
                      <p className="text-2xl font-bold text-gray-900">{preview.summary.passingScore}%</p>
                    </div>
                  </div>
                  
                  <div className="bg-white p-6 rounded-lg border">
                    <h2 className="text-lg font-semibold mb-4">Validation Status</h2>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${preview.validation.hasQuestions ? 'bg-green-500' : 'bg-red-500'}`}></div>
                        <span className="text-sm">Has Questions: {preview.validation.hasQuestions ? 'Yes' : 'No'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${preview.validation.allQuestionsHaveDifficulty ? 'bg-green-500' : 'bg-red-500'}`}></div>
                        <span className="text-sm">All Questions Have Difficulty: {preview.validation.allQuestionsHaveDifficulty ? 'Yes' : 'No'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${preview.validation.isComplete ? 'bg-green-500' : 'bg-red-500'}`}></div>
                        <span className="text-sm">Exam Complete: {preview.validation.isComplete ? 'Yes' : 'No'}</span>
                      </div>
                    </div>
                  </div>
                </div>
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
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
        <ActionButtons 
          submitLabel={isLastTab ? "Publish" : "Next"}
          onBack={handleBack}
          onSubmit={isLastTab ? handlePublishProctoredExam : () => {
            const currentIndex = examTabs[ExamType.PROCTORED].findIndex(tab => tab.value === activeTab);
            
            if (currentIndex === 0) {
              // First tab - trigger form submission
              console.log("Triggering form submission for first tab");
              if (formRef.current) {
                formRef.current.submit();
              } else {
                console.log("formRef.current is null, moving to next tab");
                handleNext();
              }
            } else {
              // Other tabs - just move to next
              handleNext();
            }
          }}
          isSubmitDisabled={isCreating || isUpdatingDetails || isCreatingQuestion || isUpdatingQuestion || isDeletingQuestion || isPublishing}
        />
      </div>
    </div>
  );
} 