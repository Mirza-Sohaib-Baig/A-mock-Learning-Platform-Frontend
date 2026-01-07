"use client";

import { ExamSummary } from "@/components/exam-summary";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useExamBooking } from "@/hooks/use-exam-booking";
import { useStartExam } from "@/hooks/use-exam-attempt";
import { useExamSummary } from "@/hooks/use-exam-summary";
import { AvailableExamsApiService } from "@/services/available-exams-api";
import { ExamBookingApiService } from "@/services/exam-booking-api";
import { PracticumExamApiService } from "@/services/practicum-exam-api";
import { AlertCircle, Brain, CheckCircle2, Clock, Target } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { use } from "react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { hasWhoamiPermission } from "@/lib/whoami-permissions";

interface ExamPageProps {
  params: Promise<{
    examId: string;
  }>;
}

const importantInstructions = [
  "Ensure you have a stable internet connection before starting",
  "Read each question carefully before selecting your answer",
  "You can navigate between questions using Previous/Next buttons",
  "Your progress will be saved automatically",
  "Submit your assessment only when you are confident with all answers",
  "You can not retake the assessment immediately after submission",
  "There is no negative marking & you need to score at least 70 % to pass the assessment.",
  "After completing the assessment you will have a Performance Report",
];

const assessmentInstructions = [
  "Ensure you have a stable internet connection before starting",
  "Read each question carefully before selecting your answer",
  "You can navigate between questions using Previous/Next buttons",
  "Your progress will be saved automatically",
  "Submit your assessment only when you are confident with all answers",
  "You can not retake the assessment immediately after submission",
  "Assessments are not graded and are used for learning purposes only.",
  "After completing the assessment you can return to your course.",
];

const examTips = [
  {
    icon: Clock,
    title: "Time Management",
    description:
      "Read each question carefully but don't spend too much time on one question. You can always come back to it.",
  },
  {
    icon: Brain,
    title: "Think Logically",
    description:
      "Use your understanding of the concepts rather than trying to memorize everything.",
  },
  {
    icon: Target,
    title: "Process of Elimination",
    description:
      "Eliminate obviously wrong answers first. This increases your chances of getting the right answer.",
  },
  {
    icon: CheckCircle2,
    title: "Double Check",
    description:
      "Before moving to the next question, review your answer to make sure it makes sense.",
  },
];

function ExamPageContent({ examId }: { examId: string }) {
  const router = useRouter();
  const { data: examSummary, isLoading, error } = useExamSummary(examId);
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId")?.toString() || "";
  const startExamMutation = useStartExam();
  const examBookingMutation = useExamBooking();
  const [isPreAssessment, setIsPreAssessment] = useState(false);
  const { whoamiUser } = useAuth();
  const { selectedRoleId } = useSidebar();
  const canTake = hasWhoamiPermission(whoamiUser, "Assessments", "Assessment", "Take", selectedRoleId);
  const [isPostAssessment, setIsPostAssessment] = useState(false);
  const [isCheckingExamType, setIsCheckingExamType] = useState(true);
  const [examCourseId, setExamCourseId] = useState<string | null>(null);
  const [existingBookingId, setExistingBookingId] = useState<string | null>(null);
  const [isCheckingBooking, setIsCheckingBooking] = useState(false);
  const [practicumExam, setPracticumExam] = useState<any>(null);
  const [isPracticum, setIsPracticum] = useState(false);

  // Check if this is a pre-assessment or post-assessment by fetching exam details
  useEffect(() => {
    const checkExamType = async () => {
      if (!examId) {
        setIsCheckingExamType(false);
        return;
      }
      
      try {
        // Try to fetch as practicum exam first
        try {
          const practicumData = await PracticumExamApiService.getExamById(examId);
          console.log("Practicum API response:", {
            hasData: !!practicumData,
            examType: practicumData?.examType,
            examCategory: practicumData?.examCategory,
            hasProblem: !!practicumData?.problem,
            hasQuestions: !!practicumData?.problem?.questions,
            questionsLength: practicumData?.problem?.questions?.length
          });
          
          // Check if it's a practicum exam - check both examType and examCategory
          // Also check if it has problem.questions array (indicating it's a practicum)
          const isPracticumExam = practicumData && (
            practicumData.examType === "practicum" || 
            practicumData.examCategory === "practicum" ||
            (practicumData.problem && Array.isArray(practicumData.problem.questions))
          );
          
          if (isPracticumExam) {
            setIsPracticum(true);
            setPracticumExam(practicumData);
            setExamCourseId(practicumData.courseId || null);
            setIsCheckingExamType(false);
            console.log("Practicum exam loaded:", {
              examId: practicumData.examId,
              questionsCount: practicumData.problem?.questions?.length || 0,
              hasProblem: !!practicumData.problem,
              hasQuestions: !!practicumData.problem?.questions
            });
            return;
          }
        } catch (practicumError) {
          // Not a practicum exam, continue with regular exam check
          console.log("Not a practicum exam, checking regular exam...", practicumError);
        }

        const examDetails = await AvailableExamsApiService.getExamById(examId);
        const isPreAssess = examDetails.examCategory === "pre_assessment";
        const isPostAssess = examDetails.examCategory === "post_assessment";
        setIsPreAssessment(isPreAssess);
        setIsPostAssessment(isPostAssess);
        setExamCourseId(examDetails.courseId || null);
        
        // If it's a pre-assessment or post-assessment, check for existing bookings
        // Note: This is optional - if it fails, we can still create a new booking
        if ((isPreAssess || isPostAssess) && examDetails.courseId) {
          setIsCheckingBooking(true);
          try {
            const bookings = await ExamBookingApiService.getUserBookings({
              courseId: examDetails.courseId,
            });
            // Find booking for this exam
            const examBooking = bookings.find(
              (b) => b.examId === examId && b.status !== "cancelled"
            );
            if (examBooking) {
              setExistingBookingId(examBooking.id);
            }
          } catch (error: any) {
            // If fetching bookings fails (e.g., 500 error), it's OK - we'll create a new booking
            // This can happen if backend is still fixing the sorting issue with null timeslots
            console.warn("Could not fetch existing bookings (will create new booking if needed):", error?.response?.status || error?.message);
            // Don't block the user - they can still start the exam
          } finally {
            setIsCheckingBooking(false);
          }
        }
      } catch (error) {
        console.error("Error checking exam type:", error);
        // If we can't check, assume it's not an assessment (safer default)
        setIsPreAssessment(false);
        setIsPostAssessment(false);
      } finally {
        setIsCheckingExamType(false);
      }
    };

    checkExamType();
  }, [examId]);

  const canStartWithoutBooking = isPreAssessment || isPostAssessment;
  const effectiveBookingId = bookingId || existingBookingId || "";

  const handleStartExam = async () => {
    if (!examId) return;

    // If we have a bookingId (from URL or existing), use it
    if (effectiveBookingId) {
      console.log("Starting exam with existing booking:", { bookingId: effectiveBookingId, examId });
      try {
        const examSession = await startExamMutation.mutateAsync({ 
          bookingId: effectiveBookingId, 
          examId 
        });
        console.log("Exam started successfully, instanceId:", examSession.instanceId);
        // Navigate directly to ensure it happens
        if (examSession?.instanceId) {
          router.push(`/exam/${examSession.instanceId}/start`);
        }
      } catch (error: any) {
        console.error("Failed to start exam:", error);
        toast.error("Failed to start exam", {
          description: error.message || "Please try again.",
        });
      }
      return;
    }

    // For pre-assessments or post-assessments without booking, create one automatically
    // Assessments are available anytime without timeslots (backend now supports this)
    if ((isPreAssessment || isPostAssessment) && examCourseId) {
      try {
        setIsCheckingBooking(true);
        const assessmentType = isPreAssessment ? "pre-assessment" : "post-assessment";
        toast.info(`Setting up ${assessmentType}...`);
        
        // For assessments, create booking without timeslot (backend supports this)
        const booking = await examBookingMutation.mutateAsync({
          courseId: examCourseId,
          timeslotId: null, // Assessments don't require timeslots
          examId: examId,
        });
        
        console.log("Booking response:", booking);
        
        // Extract booking ID - try different possible field names
        const bookingId = booking?.id || booking?.bookingId || booking?.data?.id || booking?.data?.bookingId;
        
        if (bookingId) {
          console.log("Booking created, starting exam with:", { bookingId, examId });
          // Use mutateAsync to handle errors properly
          try {
            const examSession = await startExamMutation.mutateAsync({ 
              bookingId: bookingId, 
              examId 
            });
            console.log("Exam started successfully, instanceId:", examSession.instanceId);
            // Navigate directly to ensure it happens
            if (examSession?.instanceId) {
              router.push(`/exam/${examSession.instanceId}/start`);
            }
          } catch (startError: any) {
            console.error("Failed to start exam after booking:", startError);
            toast.error("Failed to start exam", {
              description: startError.message || "Please try again.",
            });
          }
          return;
        } else {
          console.error("Booking response structure:", JSON.stringify(booking, null, 2));
          throw new Error(`Booking created but no booking ID found. Response: ${JSON.stringify(booking)}`);
        }
      } catch (error: any) {
        console.error(`Error setting up ${isPreAssessment ? "pre-assessment" : "post-assessment"}:`, error);
        
        // Display backend error message if available
        const errorMessage = 
          error.response?.data?.message || 
          error.message || 
          `Failed to set up ${isPreAssessment ? "pre-assessment" : "post-assessment"}. Please try again.`;
        
        toast.error(errorMessage);
      } finally {
        setIsCheckingBooking(false);
      }
    } else {
      toast.error(`Booking ID is required to start this ${isAssessment ? "assessment" : "exam"}.`);
    }
  };

  const isAssessment = isPreAssessment || isPostAssessment;

  // Calculate problems count - use practicum exam data if available
  // Use data.problem.questions.length from API response
  let problemsCount = 0;
  if (isPracticum && practicumExam?.problem?.questions && Array.isArray(practicumExam.problem.questions)) {
    problemsCount = practicumExam.problem.questions.length;
  } else {
    problemsCount = examSummary?.totalQuestions || 0;
  }
  
  // Debug logging
  if (isPracticum) {
    console.log("Practicum exam data:", {
      hasPracticumExam: !!practicumExam,
      hasProblem: !!practicumExam?.problem,
      hasQuestions: !!practicumExam?.problem?.questions,
      questionsArray: practicumExam?.problem?.questions,
      questionsLength: practicumExam?.problem?.questions?.length,
      problemsCount
    });
  }

  // Get exam data - prefer practicum exam if available
  const examDuration = isPracticum && practicumExam
    ? practicumExam.duration
    : examSummary?.duration || 0;
  const examMaxMarks = isPracticum && practicumExam
    ? practicumExam.examScore
    : examSummary?.totalExamScore || 0;
  const examPassingScore = isPracticum && practicumExam
    ? practicumExam.passingScore
    : examSummary?.passingScore || 0;
  const examMaxAttempts = isPracticum && practicumExam
    ? practicumExam.maxAttempts
    : examSummary?.maxAttempts || 1;

  if ((error || !examSummary) && !isPracticum) {
    return (
      <div className="flex flex-col gap-5 min-h-[calc(100vh-10rem)] mt-10">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Failed to load {isAssessment ? "assessment" : "exam"} details</AlertTitle>
          <AlertDescription>
            Please try again or contact support if the problem persists.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 min-h-[calc(100vh-10rem)]">
      <ExamSummary
        duration={`${examDuration} minutes`}
        problems={problemsCount.toString()}
        maxMarks={examMaxMarks.toString()}
        passingScore={`${examPassingScore}%`}
        attempts={examMaxAttempts === -1 ? "Unlimited" : examMaxAttempts.toString()}
        isLoading={isLoading && !isPracticum}
        hideMaxMarks={isAssessment}
        hidePassingScore={isAssessment}
        hideAttempts={isAssessment}
      />
      {/* exam instructions and tips */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
        {/* Important Instructions */}
        <div>
          <h3 className="text-sm font-semibold text-black mb-4">
            Important Instructions
          </h3>
          <div className="bg-white border border-[#E4E4E4] rounded-lg p-8">
            <div className="space-y-4">
              {(isAssessment ? assessmentInstructions : importantInstructions).map((instruction, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="mt-1">
                    <svg
                      className="w-3.5 h-2.5"
                      viewBox="0 0 14 11"
                      fill="none"
                    >
                      <path
                        d="M12.0237 0.701727L4.87917 8.14678L1.71767 4.85228C1.31937 4.43723 0.697025 4.43723 0.298725 4.85228C-0.099575 5.26734 -0.099575 5.91586 0.298725 6.33091L4.15726 10.3518C4.35641 10.5593 4.60534 10.6631 4.85428 10.6631C5.10322 10.6631 5.37705 10.5593 5.55131 10.3518L13.3679 2.2063C13.7662 1.79125 13.7662 1.14272 13.3679 0.727668C13.0443 0.312613 12.3971 0.312613 12.0237 0.701727Z"
                        fill="url(#paint0_linear)"
                        fillOpacity="0.85"
                      />
                      <defs>
                        <linearGradient
                          id="paint0_linear"
                          x1="-1.04587e-07"
                          y1="1.56176"
                          x2="-1.415"
                          y2="19.6946"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop stopColor="#155BE9" />
                          <stop offset="1" stopColor="#BD23EF" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                  <p className="text-xs text-[#666666] leading-relaxed">
                    {instruction}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* General Exam Tips */}
        <div>
          <h3 className="text-sm font-semibold text-black mb-4">
            {isAssessment ? "General Assessment Tips" : "General Exam Tips"}
          </h3>
          <div className="bg-white border border-[#E4E4E4] rounded-lg p-8">
            <div className="space-y-6">
              {examTips.map((tip, index) => (
                <div key={index} className="flex items-start gap-4">
                  <div className="w-[41px] h-[41px] rounded-[12px] bg-gradient-to-br from-[#155BE9]/10 to-[#BD23EF]/10 flex items-center justify-center flex-shrink-0">
                    <div className="w-5 h-5 flex items-center justify-center">
                      <tip.icon className="size-4 text-primary" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-black mb-1">
                      {tip.title}
                    </h4>
                    <p className="text-xs text-[#666666] leading-[14px]">
                      {tip.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* action buttons */}
      <div className="flex justify-between items-center mt-auto">
        <Button variant="outline">Previous</Button>
        {canTake && (
          <Button
            className="w-23"
            disabled={
              (!effectiveBookingId && !canStartWithoutBooking) || 
              !examId || 
              startExamMutation.isPending ||
              isCheckingExamType ||
              isCheckingBooking
            }
            onClick={handleStartExam}
            title={isAssessment ? "Start your assessment" : "Start your exam"}
          >
            {startExamMutation.isPending 
              ? "Starting..." 
              : isCheckingExamType || isCheckingBooking
              ? "Loading..." 
              : "Begin"}
          </Button>
        )}
      </div>
    </div>
  );
}

export default function ExamPage({ params }: ExamPageProps) {
  const { examId } = use(params);
  
  return (
    <Suspense fallback={
      <div className="flex flex-col gap-5 min-h-[calc(100vh-10rem)] mt-10">
        <div className="flex items-center justify-center">
          <div className="text-center">
            <p className="text-muted-foreground">Loading exam details...</p>
          </div>
        </div>
      </div>
    }>
      <ExamPageContent examId={examId} />
    </Suspense>
  );
}
