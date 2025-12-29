"use client";

import { useExamTitle } from "@/app/exam/_components/exam-title-context";
import { InlineExamReview } from "@/app/exam/_components/review";
import { Button } from "@/components/ui/button";
import { Certificate } from "@/components/ui/certificate";
import { Skeleton } from "@/components/ui/skeleton";
import { useExamResults } from "@/hooks/use-exam-attempt";
import { useExamAttemptsSummary } from "@/hooks/use-exam-attempts-summary";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { useStartExamAttempt } from "@/hooks/use-start-exam-attempt";

import { AnimatePresence, motion } from "framer-motion";
import html2canvas from 'html2canvas';
import {
  AlertCircle,
  Download,
  Home
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface ExamResultPageProps {
  params: Promise<{
    examId: string;
  }>;
}

export default function ExamResultPage({ params }: ExamResultPageProps) {
  const router = useRouter();
  const { setExamTitle } = useExamTitle();
  const [instanceId, setInstanceId] = useState<string | null>(null);
  const [showCertificatePreview, setShowCertificatePreview] = useState(false);
  const [showExamReview, setShowExamReview] = useState(false);
  const [resolvedParams, setResolvedParams] = useState<{ examId: string } | null>(null);

  // Resolve params promise
  useEffect(() => {
    const resolveParams = async () => {
      const resolved = await params;
      setResolvedParams(resolved);
      setInstanceId(resolved.examId);
    };
    resolveParams();
  }, [params]);

  // Set instance ID from params
  useEffect(() => {
    if (resolvedParams) {
      setInstanceId(resolvedParams.examId);
    }
  }, [resolvedParams]);

  const {
    data: examResults,
    isLoading,
    error,
    refetch,
  } = useExamResults(instanceId || "");

  // Hooks for retake controls (move to top-level to preserve hook order)
  const { start: startAttempt, isLoading: startingAttempt } = useStartExamAttempt();
  const examIdForSummary = examResults?.exam?.examId || instanceId || null;
  const { data: attemptsSummary, isLoading: attemptsLoading } = useExamAttemptsSummary(
    examIdForSummary
  );

  // Check if this is an assessment or practicum exam and redirect immediately
  useEffect(() => {
    if (examResults?.exam?.examCategory) {
      const examCategory = examResults.exam.examCategory;
      const examType = examResults.exam.examType;
      
      // Redirect assessments to assessment completion page
      if ((examCategory === "pre_assessment" || examCategory === "post_assessment") && instanceId) {
        console.log("Assessment detected in result page, redirecting immediately");
        router.replace(`/assessment/${instanceId}/complete`);
        return;
      }
      
      // Redirect practicum exams to dashboard (skip results page)
      if ((examCategory === "practicum" || examType === "practicum") && instanceId) {
        console.log("Practicum exam detected in result page, redirecting to dashboard");
        router.replace(`/home`);
        return;
      }
    }
  }, [examResults?.exam?.examCategory, examResults?.exam?.examType, instanceId, router]);

  // Set the exam title when data is loaded and check if it's an assessment
  useEffect(() => {
    if (examResults?.exam?.title) {
      setExamTitle(examResults.exam.title);
    }
    
    // Clean up the title when component unmounts
    return () => {
      setExamTitle(null);
    };
  }, [examResults, setExamTitle]);


  // Handle certificate download
  const handleDownloadCertificate = async () => {
    try {
      // Find the certificate element in the preview
      const certificateElement = document.querySelector('.certificate-preview .certificate-container');
      if (!certificateElement) {
        console.error('Certificate element not found');
        return;
      }

      // Show loading state
      const downloadButton = document.getElementById('download-certificate-btn');
      if (downloadButton) {
        downloadButton.innerHTML = 'Generating...';
        downloadButton.setAttribute('disabled', 'true');
      }

      // Convert certificate to canvas
      const canvas = await html2canvas(certificateElement as HTMLElement, {
        scale: 2, // Higher quality
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width: 800,
        height: 600,
      });

      // Convert canvas to blob
      canvas.toBlob((blob) => {
        if (blob) {
          // Create download link
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `Certificate_${examResults?.user?.firstName || 'Student'}_${examResults?.exam?.title || 'Exam'}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }
      }, 'image/png', 1.0);

      // Reset button state
      if (downloadButton) {
        downloadButton.innerHTML = 'Download Certificate';
        downloadButton.removeAttribute('disabled');
      }
      
    } catch (error) {
      console.error('Error downloading certificate:', error);
      // Reset button state
      const downloadButton = document.getElementById('download-certificate-btn');
      if (downloadButton) {
        downloadButton.innerHTML = 'Download Certificate';
        downloadButton.removeAttribute('disabled');
      }
    }
  };



  if (!instanceId) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Loading results...</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="text-center space-y-4">
          <Skeleton className="h-12 w-64 mx-auto" />
          <Skeleton className="h-6 w-48 mx-auto" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-lg border p-4">
              <div className="mb-2">
                <Skeleton className="h-6 w-24" />
              </div>
              <div>
                <Skeleton className="h-8 w-16" />
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-lg border p-4">
          <div className="mb-4">
            <Skeleton className="h-6 w-32" />
          </div>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex justify-between">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !examResults) {
    return (
      <div className="flex flex-col items-center justify-center h-64 max-w-md mx-auto text-center">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Failed to load results
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          {error?.message || "Unable to load the exam results"}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push("/exams")}>
            Back to Exams
          </Button>
          <Button onClick={() => refetch()}>Try Again</Button>
        </div>
      </div>
    );
  }

  const {
    exam,
    result,
  } = examResults;

  const {
    score,
    percentage,
    passed,
    totalQuestions,
    correctAnswers,
    timeSpent,
    submittedAt,
  } = result;

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  // Get course ID from exam results for assessment return button
  const courseId = examResults?.course?.courseId;

  // If someone navigates directly to exam result page for an assessment or practicum, redirect them immediately
  const examCategoryFromResults = examResults?.exam?.examCategory;
  const examTypeFromResults = examResults?.exam?.examType;
  const isActuallyAssessment = 
    examCategoryFromResults === "pre_assessment" || 
    examCategoryFromResults === "post_assessment";
  const isPracticumExam = 
    examCategoryFromResults === "practicum" || 
    examTypeFromResults === "practicum";

  // Show loading state while redirecting
  if ((isActuallyAssessment || isPracticumExam) && instanceId) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">
          {isPracticumExam ? "Redirecting to dashboard..." : "Redirecting to assessment completion page..."}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Go Home Button - Static at top */}
        <motion.div 
          className="mb-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1, duration: 0.4, ease: "easeOut" }}
        >
          <Button
            variant="outline"
            className="group inline-flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5 bg-white border-2 border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 rounded-lg shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 active:translate-y-0"
            onClick={() => router.push("/home")}
            aria-label="Go back to home dashboard"
          >
            <Home className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            <span className="hidden sm:inline-block font-medium text-sm">Go Home</span>
          </Button>
        </motion.div>

        {/* Main Result Card - Responsive and positioned at top */}
        <motion.div
          className={`${passed ? 'bg-green-100' : 'bg-red-50'} rounded-xl px-4 py-5 sm:px-6 sm:py-6 relative`}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          {/* Decorative circles - smaller for compact card */}
          <div className="absolute top-2 right-4 w-12 h-12 bg-white/30 rounded-full"></div>
          <div className="absolute bottom-3 left-4 w-8 h-8 bg-white/20 rounded-full"></div>
          <div className="absolute top-8 right-12 w-3 h-3 bg-pink-300/50 rounded-full"></div>
          <div className="absolute bottom-8 right-20 w-2 h-2 bg-yellow-300/40 rounded-full"></div>

          {/* Header row with title and buttons - Responsive */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 relative z-10">
            <motion.h2 
              className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-800 text-center sm:text-left"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.8 }}
            >
              {passed ? "You have Successfully Passed!" : "Almost There – Keep Going!"}
            </motion.h2>
            
            {/* Buttons - Responsive layout */}
            <motion.div 
              className="flex flex-wrap justify-center sm:justify-end gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.8 }}
            >
              {passed && (
                <Button 
                  variant="outline"
                  className="px-4 sm:px-6 py-2 border-gray-300 text-gray-700 hover:bg-gray-50 bg-white font-medium text-xs rounded-md h-8"
                  onClick={() => setShowCertificatePreview(true)}
                >
                  View Certificate
                </Button>
              )}
              {!passed && (
                (() => {
                  const disabledDueToNoAttempts =
                    attemptsSummary?.remainingAttempts !== null &&
                    attemptsSummary?.remainingAttempts === 0;

                  const disabled = startingAttempt || attemptsLoading || disabledDueToNoAttempts;

                  const handleRetakeClick = () => {
                    const eid = exam?.examId || examIdForSummary;
                    if (!eid) return;

                    // Try to locate a bookingId in the exam results payload
                    const bookingIdCandidate =
                      (examResults as any)?.nextActions?.bookingId ||
                      (examResults as any)?.bookingId ||
                      (examResults as any)?.exam?.bookingId ||
                      (examResults as any)?.result?.bookingId ||
                      (examResults as any)?.session?.bookingId ||
                      (examResults as any)?.data?.bookingId ||
                      null;

                    if (!bookingIdCandidate) {
                      // If we don't have a bookingId, inform the user — backend requires bookingId
                      toast.error("Cannot start retake: bookingId not found. Please re-book or use the Exams page to retake.");
                      // Optionally navigate to exams page or booking flow
                      router.push("/exams");
                      return;
                    }

                    startAttempt({ examId: eid, bookingId: bookingIdCandidate });
                  };

                  if (disabledDueToNoAttempts) {
                    return (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span>
                            <Button
                              variant="outline"
                              className="px-4 sm:px-8 py-2 border-gray-300 text-gray-700 hover:bg-gray-50 bg-white font-medium text-xs rounded-md h-8"
                              onClick={handleRetakeClick}
                              disabled={disabled}
                            >
                              Retake
                            </Button>
                          </span>
                        </TooltipTrigger>
                        <TooltipContent sideOffset={6}>
                          <span>No attempts remaining for this exam.</span>
                        </TooltipContent>
                      </Tooltip>
                    );
                  }

                  return (
                    <Button
                      variant="outline"
                      className="px-4 sm:px-8 py-2 border-gray-300 text-gray-700 hover:bg-gray-50 bg-white font-medium text-xs rounded-md h-8"
                      onClick={handleRetakeClick}
                      disabled={disabled}
                    >
                      {disabled ? "Starting..." : "Retake"}
                    </Button>
                  );
                })()
              )}
              
              <Button 
                className="px-3 py-2 bg-gray-800 hover:bg-gray-900 text-white font-medium text-xs rounded-md h-8"
                onClick={() => setShowExamReview(!showExamReview)}
              >
                {showExamReview ? 'Hide Feedback' : 'View Feedback'}
              </Button>
            </motion.div>
          </div>

          {/* Fuller confetti animation from center of entire card */}
          {passed && (
            <>
              {/* Main confetti particles - increased to 60 */}
              {Array.from({ length: 60 }).map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute rounded-full pointer-events-none"
                  style={{
                    backgroundColor: [
                      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
                      '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F', 
                      '#BB8FCE', '#85C1E9', '#F8C471', '#82E0AA',
                      '#FF69B4', '#FFD700', '#00CED1', '#FF4500'
                    ][i % 16],
                    width: `${Math.random() * 4 + 2}px`,
                    height: `${Math.random() * 4 + 2}px`,
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-50%, -50%)'
                  }}
                  initial={{ 
                    opacity: 0,
                    scale: 0,
                    x: 0,
                    y: 0,
                  }}
                  animate={{ 
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0.8],
                    x: (Math.random() - 0.5) * 600,
                    y: (Math.random() - 0.5) * 400,
                    rotate: Math.random() * 720,
                  }}
                  transition={{ 
                    duration: 3 + Math.random() * 1,
                    delay: 1.2 + Math.random() * 1.2,
                    ease: "easeOut"
                  }}
                />
              ))}


              {/* Heart confetti */}
              {Array.from({ length: 12 }).map((_, i) => (
                <motion.div
                  key={`heart-${i}`}
                  className="absolute pointer-events-none text-pink-400"
                  style={{
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-50%, -50%)',
                    fontSize: `${Math.random() * 6 + 6}px`
                  }}
                  initial={{ 
                    opacity: 0,
                    scale: 0,
                    x: 0,
                    y: 0,
                  }}
                  animate={{ 
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0.6],
                    x: (Math.random() - 0.5) * 480,
                    y: (Math.random() - 0.5) * 320,
                    rotate: Math.random() * 180,
                  }}
                  transition={{ 
                    duration: 3.2,
                    delay: 1.6 + Math.random() * 0.6,
                    ease: "easeOut"
                  }}
                >
                  💖
                </motion.div>
              ))}

              {/* Diamond shapes */}
              {Array.from({ length: 20 }).map((_, i) => (
                <motion.div
                  key={`diamond-${i}`}
                  className="absolute pointer-events-none"
                  style={{
                    width: '6px',
                    height: '6px',
                    backgroundColor: [
                      '#FFD700', '#FF69B4', '#00CED1', '#FF4500',
                      '#9370DB', '#32CD32', '#FF1493', '#00BFFF'
                    ][i % 8],
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-50%, -50%) rotate(45deg)',
                  }}
                  initial={{ 
                    opacity: 0,
                    scale: 0,
                    x: 0,
                    y: 0,
                  }}
                  animate={{ 
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0.4],
                    x: (Math.random() - 0.5) * 550,
                    y: (Math.random() - 0.5) * 380,
                    rotate: Math.random() * 360 + 45,
                  }}
                  transition={{ 
                    duration: 2.8,
                    delay: 1.3 + Math.random() * 1,
                    ease: "easeOut"
                  }}
                />
              ))}
              
              {/* Burst effect from center of card - enhanced */}
              {Array.from({ length: 12 }).map((_, i) => (
                <motion.div
                  key={`burst-${i}`}
                  className="absolute pointer-events-none rounded-full"
                  style={{
                    width: '2px',
                    height: `${Math.random() * 8 + 12}px`,
                    backgroundColor: [
                      '#FFD700', '#FF69B4', '#00CED1', '#FF4500'
                    ][i % 4],
                    left: '50%',
                    top: '50%',
                    transformOrigin: '50% 100%',
                    transform: 'translate(-50%, -50%)'
                  }}
                  initial={{ 
                    scale: 0,
                    rotate: i * 30,
                  }}
                  animate={{ 
                    scale: [0, 1, 0],
                    opacity: [0, 1, 0],
                  }}
                  transition={{ 
                    duration: 1.2,
                    delay: 1.5,
                    ease: "easeOut"
                  }}
                />
              ))}
            </>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Left section - Submitted and Attempts side by side, Score below */}
            <div className="space-y-4">
              {/* Top row - Submitted and Attempts horizontal */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-gray-800 font-semibold text-sm mb-1">Submitted</p>
                  <p className="text-gray-600 text-xs">
                    {new Date(submittedAt).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric', 
                      hour: '2-digit', 
                      minute: '2-digit',
                      timeZone: 'America/Los_Angeles'
                    })} PDT
                  </p>
                </div>
                
                <div>
                  <p className="text-gray-800 font-semibold text-sm mb-1">Attempts</p>
                  <p className="text-red-600 font-medium text-xs">
                    {examResults.nextActions?.remainingAttempts !== undefined 
                      ? `${examResults.nextActions.remainingAttempts} remaining`
                      : "Unlimited"
                    }
                  </p>
                </div>
              </div>

              {/* Large Score */}
              <motion.div
                className={`text-4xl font-bold ${passed ? 'text-green-600' : 'text-red-600'} leading-none`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 1, duration: 0.8, type: "spring" }}
              >
                {percentage.toFixed(2)}%
              </motion.div>
            </div>

            {/* Right section - Requirements text and Share button */}
            <div className="space-y-3 flex flex-col justify-end items-end">
              {/* Requirements text */}
              <div className="max-w-xs text-right">
                <p className="text-gray-700 text-xs leading-relaxed font-thinbold text-right">
                  To pass you need at least 80%. We Keep your highest score.
                </p>
              </div>
              {/* Share Achievement button - only show for passed exams */}
              {passed && (
                <Button 
                  variant="ghost"
                  className="px-4 py-2 text-gray-700 hover:bg-gray-100 font-medium text-xs rounded-md h-9 flex items-center justify-center gap-2"
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: 'Exam Achievement',
                        text: `I just passed ${exam?.title} with ${percentage.toFixed(1)}%!`,
                        url: window.location.href,
                      });
                    } else {
                      navigator.clipboard.writeText(
                        `I just passed ${exam?.title} with ${percentage.toFixed(1)}%! 🎉`
                      );
                      alert('Achievement copied to clipboard!');
                    }
                  }}
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z"/>
                  </svg>
                  Share Achievement
                </Button>
              )}
            </div>
          </div>
        </motion.div>
        {/* Inline Exam Review */}
        <AnimatePresence>
          {showExamReview && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <InlineExamReview
                instanceId={instanceId}
                percentage={percentage}
                passed={passed}
                submittedAt={submittedAt}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Certificate Preview Modal */}
      {showCertificatePreview && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-4xl max-h-[90vh] overflow-auto certificate-preview">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Certificate Preview</h3>
              <div className="flex gap-2">
                <Button
                  id="download-certificate-btn"
                  onClick={handleDownloadCertificate}
                  className="flex items-center gap-2"
                >
                  <Download className="w-4 h-4" /> Download Certificate
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCertificatePreview(false)}
                >
                  Close
                </Button>
              </div>
            </div>
            <div className="flex justify-center mb-4 certificate-container">
              <Certificate
                studentName={examResults.user?.firstName || examResults.user?.username || "Student"}
                courseName={examResults.course?.title || "Course"}
                examName={examResults.exam?.title || "Exam"}
                score={score}
                percentage={percentage}
                date={submittedAt}
                duration={formatTime(timeSpent)}
                totalQuestions={totalQuestions}
                correctAnswers={correctAnswers}
              />
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-3">
                Click Download Certificate to save this certificate as an image
              </p>
              <div className="flex justify-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowCertificatePreview(false)}
                >
                  Close Preview
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

