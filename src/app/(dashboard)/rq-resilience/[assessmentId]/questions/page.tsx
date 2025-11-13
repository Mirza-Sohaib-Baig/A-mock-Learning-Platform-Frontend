"use client";

import { Header, HeaderTitle } from "@/app/(dashboard)/_components/header";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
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

  const startAssessmentMutation = useStartAssessment();
  const setCareerStageMutation = useSetCareerStage();
  const saveAnswersMutation = useSaveAnswers();
  const submitAssessmentMutation = useSubmitAssessment();
  const { data: questionsData, isLoading: isLoadingQuestions } =
    useResponseQuestions(responseId || undefined);

  // Start assessment when component mounts
  useEffect(() => {
    if (assessmentId && !responseId && !startAssessmentMutation.isPending) {
      startAssessmentMutation.mutate(assessmentId, {
        onSuccess: (response) => {
          setResponseId(response.responseId);
        },
      });
    }
  }, [assessmentId, responseId, startAssessmentMutation]);

  // Initialize answers from API response
  useEffect(() => {
    if (questionsData?.sections) {
      const sections = questionsData.sections || [];
      const questions = sections.flatMap((section: any) => 
        section.questions || []
      );
      
      const initialAnswers: Record<string, number> = {};
      questions.forEach((q: any) => {
        if (q.hasAnswer && q.answerValue !== null) {
          initialAnswers[q.questionId] = q.answerValue;
        }
      });
      
      if (Object.keys(initialAnswers).length > 0) {
        setAnswers((prev) => {
          // Only update if we don't have any answers yet
          if (Object.keys(prev).length === 0) {
            return initialAnswers;
          }
          return prev;
        });
      }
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
    } catch (error) {
      console.error("Failed to save career stage:", error);
    }
  };

  const handleAnswerChange = (questionId: string, value: number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleQuestionsNext = async () => {
    if (!responseId || !questionsData) {
      return;
    }

    // Extract all questions to get the current index
    const sections = questionsData.sections || [];
    const questions = sections.flatMap((section: any) => 
      section.questions || []
    ).sort((a: any, b: any) => a.order - b.order);

    // Convert answers object to array format
    const answersArray = Object.entries(answers).map(([questionId, answerValue]) => ({
      questionId,
      answerValue: answerValue as number,
    }));

    if (answersArray.length === 0) {
      toast.error("Please answer at least one question");
      return;
    }

    try {
      // Save answers first
      await saveAnswersMutation.mutateAsync({
        responseId,
        answers: answersArray,
        currentQuestionIndex: questionsData.currentQuestionIndex || questions.length,
      });
      
      // Then submit the assessment
      await submitAssessmentMutation.mutateAsync(responseId);
      
      // TODO: Navigate to results page
      // For now, just show success - you can add navigation here
      // router.push(`/rq-resilience/${assessmentId}/results`);
    } catch (error) {
      console.error("Failed to save/submit:", error);
    }
  };

  const handleQuestionsPrevious = () => {
    setShowQuestions(false);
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
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-500">Loading assessment...</p>
            </div>
          </div>
        ) : showQuestions ? (
          // Questions View
          <div className="max-w-7xl flex-1 flex flex-col">
            {/* Title */}
            <h1 className="text-2xl font-bold text-gray-900 mb-6">
              RQ Resilience
            </h1>

            {/* Questions List */}
            {(() => {
              // Extract questions from sections - flatten all questions from all sections
              const sections = questionsData?.sections || [];
              const questions = sections.flatMap((section: any) => 
                section.questions || []
              ).sort((a: any, b: any) => a.order - b.order);

              return questions.length > 0 ? (
                <div className="space-y-8 mb-8">
                  {questions.map((question: any, index: number) => (
                  <div key={question.questionId || index} className="space-y-4">
                    <h3 className="text-base font-medium text-gray-900">
                      {index + 1}. {question.questionText}
                    </h3>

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
                              className={`
                                flex-1 h-10 border border-gray-300 rounded transition-all duration-200 flex items-center justify-center text-sm font-medium
                                ${
                                  answers[question.questionId] === value
                                    ? "bg-blue-100 border-blue-500 text-blue-700"
                                    : "bg-white text-gray-700 hover:bg-gray-50"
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
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500">No questions available</p>
                </div>
              );
            })()}

            {/* Navigation Buttons */}
            <div className="mt-auto pt-6 pb-4 flex justify-between items-center border-t border-gray-200">
              <Button
                variant="outline"
                onClick={handleQuestionsPrevious}
                className="px-6"
              >
                Previous
              </Button>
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
                ) : (
                  "Next"
                )}
              </Button>
            </div>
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

