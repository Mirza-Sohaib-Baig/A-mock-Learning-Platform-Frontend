"use client";

import { Header, HeaderTitle } from "@/app/(dashboard)/_components/header";
import { Button } from "@/components/ui/button";
import {
  useCheckAssessmentResponse,
  useLearnerAssessmentOverview,
} from "@/hooks/use-rq-resilience-learner";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

export default function RQResilienceStartPage() {
  const params = useParams();
  const router = useRouter();
  const assessmentId = params.assessmentId as string;

  const { data: assessment, isLoading } = useLearnerAssessmentOverview(assessmentId);
  const { data: assessmentResponse } = useCheckAssessmentResponse(assessmentId);

  const handleBegin = () => {
    // Navigate to questions page - if completed, it will show in view-only mode
    router.push(`/rq-resilience/${assessmentId}/questions`);
  };

  return (
    <>
      <Header>
        <HeaderTitle>RQ Resilience</HeaderTitle>
      </Header>

      {/* Main Content */}
      <div className="px-8 pt-5 pb-3 min-h-[calc(100vh-3.4rem)]">
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading assessment...</p>
          </div>
        ) : (
          <>
            <div className="max-w-7xl space-y-6">
            {/* Title */}
            <h1 className="text-3xl font-bold text-gray-900 leading-tight">
              Welcome to the Resilience Quotient RQ
            </h1>

            {/* Introduction */}
            <p className="text-base text-gray-700 leading-relaxed">
                The Resilience Quotient (RQ™) Assessment is a proprietary,
                neuroscience-informed tool developed by Nebula Academy to help
                individuals build greater self-awareness, adaptability, and
                confidence in navigating challenges across both professional and
                personal contexts. Designed for individuals at any stage of their
                career—from early workforce entrants to senior leaders—the RQ™
                provides an evidence-based framework for measuring and developing
                resilience capacity.
              </p>

            {/* Domains Section */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                The assessment evaluates eight key domains of personal and
                workplace resilience:
              </h2>

              {/* Domains List */}
              <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="text-gray-700 mt-0.5">•</span>
                    <div className="text-base text-gray-700">
                      <span className="font-semibold text-gray-900">
                        Voice & Contribution
                      </span>
                      <span className="text-gray-700">
                        {" "}
                        – Confidence to speak up and share ideas
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="text-gray-700 mt-0.5">•</span>
                    <div className="text-base text-gray-700">
                      <span className="font-semibold text-gray-900">
                        Clarity & Expectations
                      </span>
                      <span className="text-gray-700">
                        {" "}
                        – Comfort with ambiguity and role alignment
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="text-gray-700 mt-0.5">•</span>
                    <div className="text-base text-gray-700">
                      <span className="font-semibold text-gray-900">
                        Respect & Inclusion
                      </span>
                      <span className="text-gray-700">
                        {" "}
                        – Engagement with diverse perspectives and relationships
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="text-gray-700 mt-0.5">•</span>
                    <div className="text-base text-gray-700">
                      <span className="font-semibold text-gray-900">
                        Feedback & Growth
                      </span>
                      <span className="text-gray-700">
                        {" "}
                        – Openness to feedback and learning from experience
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="text-gray-700 mt-0.5">•</span>
                    <div className="text-base text-gray-700">
                      <span className="font-semibold text-gray-900">
                        Trust & Accountability
                      </span>
                      <span className="text-gray-700">
                        {" "}
                        – Reliability, ownership, and mutual support
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="text-gray-700 mt-0.5">•</span>
                    <div className="text-base text-gray-700">
                      <span className="font-semibold text-gray-900">
                        Adaptability & Support
                      </span>
                      <span className="text-gray-700">
                        {" "}
                        – Agility in response to change and pressure
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="text-gray-700 mt-0.5">•</span>
                    <div className="text-base text-gray-700">
                      <span className="font-semibold text-gray-900">
                        Meaning & Motivation
                      </span>
                      <span className="text-gray-700">
                        {" "}
                        – Alignment to purpose, values, and internal drive
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="text-gray-700 mt-0.5">•</span>
                    <div className="text-base text-gray-700">
                      <span className="font-semibold text-gray-900">
                        Problem Solving & Confidence
                      </span>
                      <span className="text-gray-700">
                        {" "}
                        – Constructive decision-making and perseverance
                      </span>
                    </div>
                  </div>
                </div>
              </div>

            {/* Assessment Mechanics */}
            <p className="text-base text-gray-700 leading-relaxed">
                Each participant responds to a series of reflection-based
                questions using a 5-point Likert scale. The results produce both
                domain-level insights and a composite{" "}
                <span className="font-semibold">Resilience Index Score</span>,
                offering a personalized profile of current resilience strengths
                and areas for development.
              </p>

            {/* Participant Deliverables */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                Participants receive:
              </h2>
              <ul className="list-disc list-inside space-y-1 text-gray-700 ml-4">
                <li>A customized RQ Assessment Report</li>
                <li>Domain-specific scores and interpretation</li>
              </ul>
            </div>

            {/* Research Basis */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                This assessment is based on research from the following
                entities:
              </h2>
              <ul className="list-disc list-inside space-y-1 text-gray-700 ml-4">
                <li>&quot;The Fearless Organization&quot; (Edmondson)</li>
                <li>
                  NeuroLeadership Institute literature (without using proprietary
                  models)
                </li>
                <li>
                  Research on psychological safety and cognitive load (Sweller,
                  1988; De Jong 2010)
                </li>
                <li>
                  Neuroplasticity and emotional safety (Siegel, Cozolino)
                </li>
              </ul>
            </div>

            {/* Privacy Statement */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="text-sm text-gray-600">
                When you submit this form, it will not automatically collect
                your details like name and email address unless you provide it
                yourself.
              </p>
            </div>
          </div>

            {/* Begin Button - Fixed/Affixed */}
            <div className="flex justify-end pt-4">
              <Button
                onClick={handleBegin}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2 text-base font-medium"
                size="lg"
              >
                {assessmentResponse?.response?.isCompleted ? "View Assessment" : "Begin"}
              </Button>
            </div>
          </>
        )}
      </div>
    </>
  );
}

