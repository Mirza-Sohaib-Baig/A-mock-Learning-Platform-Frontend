"use client";

import { Header, HeaderTitle } from "@/app/(dashboard)/_components/header";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  useResponseQuestions,
  useSetCareerStage,
  useStartAssessment,
} from "@/hooks/use-rq-resilience-learner";
import { Loader2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const CAREER_STAGES = [
  "New to Workforce",
  "Individual Contributors",
  "Managers",
  "Executives",
];

export default function RQResilienceQuestionsPage() {
  const params = useParams();
  const router = useRouter();
  const assessmentId = params.assessmentId as string;

  const [responseId, setResponseId] = useState<string | null>(null);
  const [selectedCareerStage, setSelectedCareerStage] = useState<string>("");

  const startAssessmentMutation = useStartAssessment();
  const setCareerStageMutation = useSetCareerStage();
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

  const handleNext = async () => {
    if (!responseId || !selectedCareerStage) {
      return;
    }

    try {
      await setCareerStageMutation.mutateAsync({
        responseId,
        careerStage: selectedCareerStage,
      });
      // TODO: Navigate to next question or section
      // For now, we'll just show a success message
    } catch (error) {
      console.error("Failed to save career stage:", error);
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
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-500">Loading assessment...</p>
            </div>
          </div>
        ) : (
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
                    key={stage}
                    className="flex items-center space-x-3"
                  >
                    <RadioGroupItem value={stage} id={stage} />
                    <Label
                      htmlFor={stage}
                      className="text-base text-gray-700 cursor-pointer"
                    >
                      {stage}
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

