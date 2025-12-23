"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { CircleChevronLeft } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { examTabs } from "@/constants/exam-tabs";
import { usePracticumExam } from "@/hooks/use-practicum-exam";
import { ExamType } from "@/types/exam-type";
import { useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { useQueryState } from "nuqs";
import { useRef, useState } from "react";
import { ActionButtons } from "../../_components/action-buttons";
import { DetailForm } from "../../_components/detail-form";
import { Editor } from "../../_components/editor";
import Preview from "../../_components/preview";
import { TimeslotsSection } from "../../_components/timeslots-section";
import { useAuth } from "@/hooks/use-auth";
import { isSuperadminFromWhoami } from "@/lib/whoami-permissions";

export default function EditPracticumExamPage() {
  const type = ExamType.PRACTICUM;
  const params = useParams();
  const examId = params.id as string;
  const [activeTab, setActiveTab] = useQueryState("tab", { defaultValue: examTabs[type][0].value });
  const [isEditMode, setIsEditMode] = useState(true);
  const formRef = useRef<{ submit: () => void } | null>(null);
  const assessmentEditorRef = useRef<{ submit: () => void } | null>(null);
  const rubricsEditorRef = useRef<{ submit: () => void } | null>(null);
  const router = useRouter();

  const queryClient = useQueryClient();
  
  // Super admin detection
  const { whoamiUser } = useAuth();
  const isSuperAdmin = isSuperadminFromWhoami(whoamiUser);
  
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



  // Tab navigation logic
  const currentTabIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
  const isLastTab = currentTabIndex === examTabs[type].length - 1;

  const handleTabChange = (value: string) => {
    setActiveTab(value);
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

  // Handle exam updates
  const handleUpdatePracticumExam = (formData: {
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
    organizationId?: string; // Optional for super admin
  }) => {
    console.log("handleUpdatePracticumExam called", { examId, formData });



    updateExamDetails(
      {
        examId: examId!,
        data: {
          title: formData.examTitle || "",
          courseId: formData.course || "",
          duration: parseInt(formData.duration) || 30,
          examCategory: "practicum",
          examSubtype: formData.examType as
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
          // Only include organizationId for super admin
          ...(isSuperAdmin && formData.organizationId && { organizationId: formData.organizationId }),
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
  };

  // Handle assessment content updates
  const handleUpdateAssessment = (content: string) => {
    const parseProblemContent = (htmlContent: string) => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlContent, 'text/html');
      
      const title = doc.querySelector('h1')?.textContent?.replace('Problem Title: ', '') || 'Assessment Problem';
      
      // Find description by looking for h2 with "Problem Description:" text
      const descriptionHeading = Array.from(doc.querySelectorAll('h2')).find(
        (h2) => h2.textContent?.includes('Problem Description:')
      );
      const description = descriptionHeading?.nextElementSibling?.textContent || 
                         doc.querySelector('p')?.textContent || '';
      
      // Find functional requirements by looking for h2 with "Functional Requirements:" text
      const requirementsHeading = Array.from(doc.querySelectorAll('h2')).find(
        (h2) => h2.textContent?.includes('Functional Requirements:')
      );
      const functionalRequirements: string[] = [];
      
      if (requirementsHeading) {
        let nextElement = requirementsHeading.nextElementSibling;
        while (nextElement && nextElement.tagName !== 'H2') {
          if (nextElement.tagName === 'P' && nextElement.textContent?.trim()) {
            functionalRequirements.push(nextElement.textContent.trim());
          }
          nextElement = nextElement.nextElementSibling;
        }
      }

      // Find input format by looking for h2 with "Input Format:" text
      const inputHeading = Array.from(doc.querySelectorAll('h2')).find(
        (h2) => h2.textContent?.includes('Input Format:')
      );
      const inputFormat = inputHeading?.nextElementSibling?.textContent || '';

      // Find output format by looking for h2 with "Output Format:" text
      const outputHeading = Array.from(doc.querySelectorAll('h2')).find(
        (h2) => h2.textContent?.includes('Output Format:')
      );
      const outputFormat = outputHeading?.nextElementSibling?.textContent || '';

      return {
        title,
        description: htmlContent,
        functionalRequirements,
        inputFormat,
        outputFormat,
        testCases: []
      };
    };

    const problemData = parseProblemContent(content);
    
    updateProblem({
      examId,
      data: problemData
    });
  };

  // Handle rubrics content updates
  const handleUpdateRubrics = (content: string) => {
    const parseRubricContent = (htmlContent: string) => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlContent, 'text/html');
      
      const title = doc.querySelector('h1')?.textContent?.replace('Rubric Title: ', '') || 'Assessment Rubric';
      
      // Find instructions by looking for h2 with "Instructions:" text
      const instructionsHeading = Array.from(doc.querySelectorAll('h2')).find(
        (h2) => h2.textContent?.includes('Instructions:')
      );
      const instructions = instructionsHeading?.nextElementSibling?.textContent || 
                          doc.querySelector('p')?.textContent || '';
      
      const criteria: Record<string, { maxPoints: number; criteria: string }> = {};
      const criteriaElements = doc.querySelectorAll('h3, h4');
      
      criteriaElements.forEach((element) => {
        const criteriaName = element.textContent?.trim();
        if (criteriaName) {
          const nextElement = element.nextElementSibling;
          const criteriaText = nextElement?.textContent?.trim() || '';
          const pointsMatch = criteriaText.match(/(\d+)\s*points?/i);
          const maxPoints = pointsMatch ? parseInt(pointsMatch[1]) : 10;
          
          criteria[criteriaName] = {
            maxPoints,
            criteria: criteriaText
          };
        }
      });

      const totalPoints = Object.values(criteria).reduce((sum, criterion) => sum + criterion.maxPoints, 0);

      return {
        title,
        instructions,
        criteria,
        totalPoints
      };
    };

    const rubricData = parseRubricContent(content);
    
    updateRubric({
      examId,
      data: rubricData
    });
  };

  // Handle exam publishing
  const handlePublishPracticumExam = () => {
    publishExam({
      examId,
      data: {
        status: "published",
        isActive: true
      }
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

  if (isLoadingExam) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-gray-600">Loading exam...</p>
        </div>
      </div>
    );
  }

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
          <HeaderTitle>Edit Practicum Exam</HeaderTitle>
        </div>
      </Header>
      <div className="px-6 py-4">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="h-10 rounded">
            {examTabs[type].map((tab, index) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className={`text-xs rounded h-8 min-w-30 px-6 ${
                  index <= currentTabIndex ? 'text-blue-600' : ''
                }`}
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          
          <TabsContent value="exam-details" className="h-full max-w-5xl">
            <DetailForm 
              key={`practicum-details-${examId}`}
              onSubmit={handleUpdatePracticumExam}
              isLoading={isUpdatingDetails}
              formRef={formRef}
              examType="practicum"
              clearFormData={false} // Don't clear form data when editing
              savedExamData={exam}
            />
          </TabsContent>
          
          <TabsContent value="assessment" className="h-full">
            <Editor
              key={`assessment-${examId}`}
              defaultValue={exam?.problem?.description || ""}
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
                <Preview 
                  completeExam={completeExam}
                  exam={exam}
                />
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
      <div className="px-6 py-4 bg-gray-50 sticky bottom-0 left-0 right-0">
        <ActionButtons 
          submitLabel={isLastTab ? "Publish" : "Next"}
          onBack={handleBack}
          onSubmit={isLastTab ? handlePublishPracticumExam : () => {
            // Handle different tabs
            const currentIndex = examTabs[type].findIndex(tab => tab.value === activeTab);
            if (currentIndex === 0) {
              // First tab - trigger form submission
              if (formRef.current) {
                formRef.current.submit();
              } else {
                handleNext();
              }
            } else if (currentIndex === 1) {
              // Assessment tab - trigger editor submission and move to next tab
              if (assessmentEditorRef.current) {
                assessmentEditorRef.current.submit();
                // Move to next tab after submission
                setTimeout(() => handleNext(), 100);
              } else {
                handleNext();
              }
            } else if (currentIndex === 2) {
              // Rubrics tab - trigger editor submission and move to next tab
              if (rubricsEditorRef.current) {
                rubricsEditorRef.current.submit();
                // Move to next tab after submission
                setTimeout(() => handleNext(), 100);
              } else {
                handleNext();
              }
            } else if (currentIndex === 3) {
              // Timeslots tab - no submission needed, just move to next tab
              handleNext();
            } else if (currentIndex > 3) {
              handleNext();
            }
          }}
          isSubmitDisabled={isUpdatingDetails || isUpdatingProblem || isUpdatingRubric || isPublishing}
        />
      </div>
    </div>
  );
} 