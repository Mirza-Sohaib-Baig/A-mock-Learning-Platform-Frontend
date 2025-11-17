"use client";

import { Header, HeaderTitle } from "@/app/(dashboard)/_components/header";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  useCheckAssessmentResponse,
  useResponseQuestions,
  useSaveAnswers,
  useSetCareerStage,
  useStartAssessment,
  useSubmitAssessment,
} from "@/hooks/use-rq-resilience-learner";
import { Loader2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

// Career stages with display labels and API values
const CAREER_STAGES = [
  { label: "New to Workforce", value: "New to Workforce" },
  { label: "Individual Contributors", value: "Individual Contributor" },
  { label: "Managers", value: "Manager" },
  { label: "Executives", value: "Executive" },
];

export default function RQResilienceQuestionsPage() {
  const params = useParams();
  const router = useRouter();
  const assessmentId = params.assessmentId as string;

  const [responseId, setResponseId] = useState<string | null>(null);
  const [selectedCareerStage, setSelectedCareerStage] = useState<string>("");
  const [showQuestions, setShowQuestions] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);

  const startAssessmentMutation = useStartAssessment();
  const setCareerStageMutation = useSetCareerStage();
  const saveAnswersMutation = useSaveAnswers();
  const submitAssessmentMutation = useSubmitAssessment();
  const { data: questionsData, isLoading: isLoadingQuestions } =
    useResponseQuestions(responseId || undefined);
  
  // Check if assessment is already completed
  const { data: assessmentResponse, isLoading: isLoadingResponse } =
    useCheckAssessmentResponse(assessmentId);

  // Check if assessment is completed or in progress
  useEffect(() => {
    if (
      assessmentResponse?.hasResponse &&
      assessmentResponse.response?.responseId &&
      !responseId
    ) {
      // Use existing response (either completed or in progress)
      setResponseId(assessmentResponse.response.responseId);
      setShowQuestions(true);
      setCurrentSectionIndex(0);
    }
  }, [assessmentResponse, assessmentId, responseId]);

  // Start assessment when component mounts (only if not already in progress)
  useEffect(() => {
    if (
      assessmentId &&
      !responseId &&
      !startAssessmentMutation.isPending &&
      !isLoadingResponse &&
      (!assessmentResponse?.hasResponse || !assessmentResponse.response?.responseId)
    ) {
      startAssessmentMutation.mutate(assessmentId, {
        onSuccess: (response) => {
          setResponseId(response.responseId);
        },
        onError: (error: any) => {
          // If assessment is already completed, the API will reject it
          if (error?.response?.data?.message?.includes("already completed")) {
            toast.error("This assessment has already been completed.");
            // TODO: Navigate to results page
          }
        },
      });
    }
  }, [
    assessmentId,
    responseId,
    startAssessmentMutation,
    isLoadingResponse,
    assessmentResponse,
  ]);

  // Initialize answers from API response and track which questions are read-only
  const [readOnlyQuestions, setReadOnlyQuestions] = useState<Set<string>>(new Set());
  
  useEffect(() => {
    if (questionsData?.sections) {
      const sections = questionsData.sections || [];
      const questions = sections.flatMap((section: any) => 
        section.questions || []
      );
      
      const initialAnswers: Record<string, number> = {};
      const readOnlySet = new Set<string>();
      
      questions.forEach((q: any) => {
        // Check for hasAnswered field (API uses hasAnswered, not hasAnswer)
        if (q.hasAnswered && q.answerValue !== null && q.answerValue !== undefined) {
          initialAnswers[q.questionId] = q.answerValue;
          readOnlySet.add(q.questionId); // Mark as read-only - cannot be edited
        }
      });
      
      if (Object.keys(initialAnswers).length > 0) {
        setAnswers((prev) => {
          // Merge with existing answers, but don't overwrite read-only answers
          const merged = { ...prev };
          Object.entries(initialAnswers).forEach(([questionId, value]) => {
            if (!readOnlySet.has(questionId) || !merged[questionId]) {
              merged[questionId] = value;
            }
          });
          return merged;
        });
      }
      
      setReadOnlyQuestions(readOnlySet);
    }
  }, [questionsData]);

  const handleNext = async () => {
    if (!responseId || !selectedCareerStage) {
      return;
    }

    try {
      await setCareerStageMutation.mutateAsync({
        responseId,
        careerStage: selectedCareerStage,
      });
      // Show questions after career stage is saved
      setShowQuestions(true);
      setCurrentSectionIndex(0); // Start with first section
    } catch (error) {
      console.error("Failed to save career stage:", error);
    }
  };

  const handleAnswerChange = (questionId: string, value: number) => {
    // Don't allow changes to read-only questions (already submitted)
    if (readOnlyQuestions.has(questionId)) {
      return;
    }
    
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleQuestionsNext = async () => {
    if (!responseId || !questionsData) {
      return;
    }

    // If assessment is completed, just navigate through sections (view-only mode)
    if (assessmentResponse?.response?.isCompleted) {
      const sections = questionsData.sections || [];
      if (currentSectionIndex < sections.length - 1) {
        setCurrentSectionIndex(currentSectionIndex + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    const sections = questionsData.sections || [];
    const currentSection = sections[currentSectionIndex];
    
    if (!currentSection) {
      return;
    }

    // Get questions from current section
    const currentSectionQuestions = (currentSection.questions || []).sort(
      (a: any, b: any) => a.order - b.order
    );

    // Get answers for current section only (excluding already submitted answers)
    const currentSectionAnswers = currentSectionQuestions
      .filter((q: any) => 
        answers[q.questionId] !== undefined && 
        !readOnlyQuestions.has(q.questionId) // Don't include read-only (already submitted) answers
      )
      .map((q: any) => ({
        questionId: q.questionId,
        answerValue: answers[q.questionId],
      }));

    // Check if all required questions in current section are answered
    // Include both new answers and already submitted answers (hasAnswered)
    const requiredQuestions = currentSectionQuestions.filter(
      (q: any) => q.isRequired
    );
    const answeredRequired = requiredQuestions.filter(
      (q: any) => 
        q.hasAnswered || // Already answered (read-only)
        answers[q.questionId] !== undefined // Newly answered
    );

    if (requiredQuestions.length > 0 && answeredRequired.length < requiredQuestions.length) {
      toast.error("Please answer all required questions in this section");
      return;
    }

    try {
      // Save answers for current section (only if there are new answers to save)
      if (currentSectionAnswers.length > 0) {
        await saveAnswersMutation.mutateAsync({
          responseId,
          answers: currentSectionAnswers,
          currentQuestionIndex: questionsData.currentQuestionIndex || currentSectionQuestions.length,
        });
      }
      // If all answers are read-only (already submitted), skip the API call

      // Check if this is the last section
      if (currentSectionIndex < sections.length - 1) {
        // Move to next section
        setCurrentSectionIndex(currentSectionIndex + 1);
        // Scroll to top
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        // Last section - submit the assessment
        await submitAssessmentMutation.mutateAsync(responseId);
        // Navigate to results page
        router.push(`/rq-resilience/${assessmentId}/results?responseId=${responseId}`);
      }
    } catch (error) {
      console.error("Failed to save/submit:", error);
    }
  };

  const handleQuestionsPrevious = () => {
    const sections = questionsData?.sections || [];
    
    if (currentSectionIndex > 0) {
      // Go to previous section
      setCurrentSectionIndex(currentSectionIndex - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (!assessmentResponse?.response?.isCompleted) {
      // Go back to career stage selection (only if not completed)
      setShowQuestions(false);
    }
  };

  const handlePrevious = () => {
    router.back();
  };

  const isLoading = startAssessmentMutation.isPending || isLoadingQuestions;
  const isSaving = setCareerStageMutation.isPending;

  return (
    <>
      <Header>
        <HeaderTitle>RQ Resilience</HeaderTitle>
      </Header>

      {/* Main Content */}
      <div className="px-8 pt-5 pb-3 min-h-[calc(100vh-3.4rem)] flex flex-col">
        {isLoading || isLoadingResponse ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-500">Loading assessment...</p>
            </div>
          </div>
        ) : showQuestions || assessmentResponse?.response?.isCompleted ? (
          // Questions View - One Section Per Page
          <div className="max-w-7xl flex-1 flex flex-col">
            {(() => {
              const sections = questionsData?.sections || [];
              const currentSection = sections[currentSectionIndex];
              
              if (!currentSection) {
                return (
                  <div className="text-center py-12">
                    <p className="text-gray-500">No sections available</p>
                  </div>
                );
              }

              const questions = (currentSection.questions || []).sort(
                (a: any, b: any) => a.order - b.order
              );

              return (
                <>
                  {/* Section Header */}
                  <div className="mb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <h1 className="text-2xl font-bold text-gray-900">
                        {currentSection.title || "RQ Resilience"}
                      </h1>
                      {assessmentResponse?.response?.isCompleted && (
                        <span className="text-xs font-medium text-green-700 bg-green-100 px-3 py-1 rounded-full">
                          Completed
                        </span>
                      )}
                    </div>
                    {currentSection.description && (
                      <p className="text-base text-gray-600 mt-2">
                        {currentSection.description}
                      </p>
                    )}
                    <p className="text-sm text-gray-500 mt-2">
                      Section {currentSectionIndex + 1} of {sections.length}
                      {assessmentResponse?.response?.isCompleted && (
                        <span className="ml-2 text-gray-400">(View Only)</span>
                      )}
                    </p>
                  </div>

                  {/* Questions List - Current Section Only */}
                  {questions.length > 0 ? (
                    <div className="space-y-8 mb-8">
                      {questions.map((question: any, index: number) => {
                        const isReadOnly = readOnlyQuestions.has(question.questionId);
                        return (
                          <div key={question.questionId || index} className="space-y-4">
                            <div className="flex items-center gap-2">
                              <h3 className="text-base font-medium text-gray-900">
                                {index + 1}. {question.questionText}
                              </h3>
                              {isReadOnly && (
                                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                  Answered
                                </span>
                              )}
                            </div>

                    {/* 1-10 Likert Scale */}
                    <div className="space-y-2">
                      {/* Scale Numbers */}
                      <div className="flex gap-1 relative">
                        {Array.from({ length: 10 }, (_, i) => i + 1).map(
                          (value) => (
                            <button
                              key={value}
                              type="button"
                              onClick={() =>
                                handleAnswerChange(
                                  question.questionId,
                                  value
                                )
                              }
                              disabled={readOnlyQuestions.has(question.questionId)}
                              className={`
                                flex-1 h-10 border border-gray-300 rounded transition-all duration-200 flex items-center justify-center text-sm font-medium
                                ${
                                  readOnlyQuestions.has(question.questionId)
                                    ? "opacity-60 cursor-not-allowed"
                                    : "cursor-pointer"
                                }
                                ${
                                  answers[question.questionId] === value
                                    ? "bg-blue-100 border-blue-500 text-blue-700"
                                    : "bg-white text-gray-700 hover:bg-gray-50"
                                }
                                ${
                                  readOnlyQuestions.has(question.questionId) && 
                                  answers[question.questionId] === value
                                    ? "bg-blue-200 border-blue-600"
                                    : ""
                                }
                              `}
                            >
                              {value}
                            </button>
                          )
                        )}
                      </div>

                      {/* Labels - positioned below specific numbers */}
                      <div className="flex relative text-xs text-gray-600">
                        <div className="flex-1 flex flex-col items-start">
                          <span className="mt-1">Strongly Disagree</span>
                        </div>
                        <div className="flex-1 flex flex-col items-center">
                          <span className="mt-1">Neither Agree or Disagree</span>
                        </div>
                        <div className="flex-1 flex flex-col items-end">
                          <span className="mt-1">Strongly Agree</span>
                        </div>
                      </div>
                    </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-gray-500">No questions in this section</p>
                    </div>
                  )}

                  {/* Navigation Buttons */}
                  <div className="mt-auto pt-6 pb-4 flex justify-between items-center border-t border-gray-200">
                    <Button
                      variant="outline"
                      onClick={handleQuestionsPrevious}
                      disabled={assessmentResponse?.response?.isCompleted && currentSectionIndex === 0}
                      className="px-6"
                    >
                      Previous
                    </Button>
                    {assessmentResponse?.response?.isCompleted ? (
                      <Button
                        onClick={() => {
                          if (currentSectionIndex >= sections.length - 1 && responseId) {
                            // Navigate to results page
                            router.push(`/rq-resilience/${assessmentId}/results?responseId=${responseId}`);
                          } else {
                            handleQuestionsNext();
                          }
                        }}
                        disabled={currentSectionIndex >= sections.length - 1 && !responseId}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6"
                      >
                        {currentSectionIndex < sections.length - 1 ? (
                          "Next Section"
                        ) : (
                          "View Complete"
                        )}
                      </Button>
                    ) : (
                      <Button
                        onClick={handleQuestionsNext}
                        disabled={saveAnswersMutation.isPending || submitAssessmentMutation.isPending}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6"
                      >
                        {saveAnswersMutation.isPending || submitAssessmentMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            {submitAssessmentMutation.isPending ? "Submitting..." : "Saving..."}
                          </>
                        ) : currentSectionIndex < sections.length - 1 ? (
                          "Next Section"
                        ) : (
                          "Submit"
                        )}
                      </Button>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        ) : (
          // Career Stage View
          <div className="max-w-7xl flex-1 flex flex-col">
            {/* Title */}
            <h1 className="text-2xl font-bold text-gray-900 mb-6">
              Career Stage based Questions
            </h1>

            {/* Instructions */}
            <div className="space-y-4 mb-8">
              <h2 className="text-lg font-semibold text-gray-900">
                How to Use the Rating Scale
              </h2>
              <p className="text-base text-gray-700 leading-relaxed">
                For each statement, please select the number that best represents
                how often the statement is true for you{" "}
                <span className="font-semibold">
                  in your current work or life environment
                </span>
                .
              </p>
              <p className="text-base text-gray-700 leading-relaxed">
                Use the following scale to guide your responses:
              </p>

              {/* Rating Scale */}
              <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-3">
                <div className="text-base text-gray-700">
                  <span className="font-semibold text-gray-900">
                    1 – Rarely
                  </span>{" "}
                  This is seldom true for me; I experience or demonstrate this
                  behavior infrequently.
                </div>
                <div className="text-base text-gray-700">
                  <span className="font-semibold text-gray-900">
                    2 – Occasionally
                  </span>{" "}
                  This is sometimes true for me; I engage in this behavior now
                  and then.
                </div>
                <div className="text-base text-gray-700">
                  <span className="font-semibold text-gray-900">
                    3 – Sometimes
                  </span>{" "}
                  This is moderately true for me; I show this behavior in some
                  situations.
                </div>
                <div className="text-base text-gray-700">
                  <span className="font-semibold text-gray-900">4 – Often</span>{" "}
                  This is usually true for me; I demonstrate this behavior in
                  most situations.
                </div>
                <div className="text-base text-gray-700">
                  <span className="font-semibold text-gray-900">
                    5 – Consistently
                  </span>{" "}
                  This is almost always true for me; I regularly show this
                  behavior across settings.
                </div>
              </div>

              {/* Disclaimer */}
              <p className="text-sm text-gray-600 italic">
                There are no right or wrong answers. Please answer honestly to
                help identify where your resilience is strongest and where growth
                may be needed.
              </p>
            </div>

            {/* Career Stage Question */}
            <div className="space-y-4 mb-8">
              {/* Disclaimer appears again before question */}
              <p className="text-sm text-gray-600 italic mb-4">
                There are no right or wrong answers. Please answer honestly to
                help identify where your resilience is strongest and where growth
                may be needed.
              </p>

              <Label className="text-base font-semibold text-gray-900">
                1. Your current career stage
              </Label>
              <RadioGroup
                value={selectedCareerStage}
                onValueChange={setSelectedCareerStage}
                className="space-y-3 mt-4"
              >
                {CAREER_STAGES.map((stage) => (
                  <div
                    key={stage.value}
                    className="flex items-center space-x-3"
                  >
                    <RadioGroupItem value={stage.value} id={stage.value} />
                    <Label
                      htmlFor={stage.value}
                      className="text-base text-gray-700 cursor-pointer"
                    >
                      {stage.label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            {/* Navigation Buttons - Fixed at bottom */}
            <div className="mt-auto pt-6 pb-4 flex justify-between items-center border-t border-gray-200">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={isSaving}
                className="px-6"
              >
                Previous
              </Button>
              <Button
                onClick={handleNext}
                disabled={!selectedCareerStage || isSaving}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Next"
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

