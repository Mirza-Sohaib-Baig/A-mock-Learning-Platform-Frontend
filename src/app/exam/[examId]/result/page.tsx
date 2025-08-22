"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CelebrationAnimation } from "@/components/ui/celebration-animation";
import { Certificate } from "@/components/ui/certificate";
import { Skeleton } from "@/components/ui/skeleton";
import { useExamResults } from "@/hooks/use-exam-attempt";
import { useUser } from "@/hooks/use-user";

import { motion } from "framer-motion";
import html2canvas from 'html2canvas';
import {
    AlertCircle,
    Award,
    CheckCircle,
    Clock,
    Download,
    FileText,
    PartyPopper,
    Sparkles,
    Star,
    Target,
    Trophy,
    XCircle
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface ExamResultPageProps {
  params: Promise<{
    examId: string;
  }>;
}

export default function ExamResultPage({ params }: ExamResultPageProps) {
  const router = useRouter();
  const [instanceId, setInstanceId] = useState<string | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationType, setCelebrationType] = useState<"pass" | "excellent">("pass");
  const [hasShownCelebration, setHasShownCelebration] = useState(false);
  const [showCertificatePreview, setShowCertificatePreview] = useState(false);
  const [resolvedParams, setResolvedParams] = useState<{ examId: string } | null>(null);

  // Get user information
  const user = useUser((state) => state.user);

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

  // Show celebration animation when exam results load and student passes (only once)
  useEffect(() => {
    if (examResults && examResults.result.passed && !hasShownCelebration) {
      // Determine celebration type based on score
      const type = examResults.result.percentage >= 90 ? "excellent" : "pass";
      setCelebrationType(type);
      setShowCelebration(true);
      setHasShownCelebration(true); // Mark as shown to prevent re-triggering
      
      // Play success sound (if supported)
      try {
        const audio = new Audio('/sounds/success.mp3'); // You can add this sound file
        audio.volume = 0.3;
        audio.play().catch(() => {
          // Ignore errors if audio fails to play
        });
      } catch (error) {
        // Ignore audio errors
      }
    }
  }, [examResults, hasShownCelebration]);

  const handleCelebrationComplete = () => {
    setShowCelebration(false);
  };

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
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex justify-between">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </CardContent>
        </Card>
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
    instanceId: resultInstanceId,
    exam,
    result,
    nextActions,
  } = examResults;

  const {
    score,
    percentage,
    passed,
    totalQuestions,
    correctAnswers,
    timeSpent,
    submittedAt,
    feedback,
  } = result;

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const getPassStatus = () => {
    if (passed) {
      return {
        icon: <CheckCircle className="h-8 w-8 text-green-600" />,
        title: "Congratulations! You Passed",
        subtitle: "Well done on completing your exam successfully",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
        textColor: "text-green-800",
      };
    } else {
      return {
        icon: <XCircle className="h-8 w-8 text-red-600" />,
        title: "Exam Not Passed",
        subtitle: "Don't worry, you can try again when available",
        bgColor: "bg-red-50",
        borderColor: "border-red-200",
        textColor: "text-red-800",
      };
    }
  };

  const status = getPassStatus();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {/* Celebration Animation */}
        <CelebrationAnimation
          isVisible={showCelebration}
          onComplete={handleCelebrationComplete}
          type={celebrationType}
        />

        {/* Floating celebration message after animation */}
        {examResults?.result.passed && !showCelebration && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2 }}
            className="text-center p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200 shadow-lg"
          >
            <div className="flex items-center justify-center gap-3 text-green-700">
              <PartyPopper className="w-6 h-6" />
              <span className="text-lg font-semibold">
                {examResults.result.percentage >= 90 
                  ? "🎉 Outstanding Achievement! You've proven your excellence! 🎉" 
                  : "🎊 Well done! Your hard work has paid off! 🎊"}
              </span>
              <Sparkles className="w-6 h-6" />
            </div>
          </motion.div>
        )}

        {/* Header */}
        <div
          className={`text-center p-6 rounded-lg border ${status.bgColor} ${status.borderColor}`}
        >
          <div className="flex justify-center mb-4">{status.icon}</div>
          <h1 className={`text-2xl font-bold mb-2 ${status.textColor}`}>
            {status.title}
          </h1>
          <p className="text-gray-600">{status.subtitle}</p>
          
          {/* Add celebration message for passed exams */}
          {examResults?.result.passed && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 1.2 }}
              className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200"
            >
              <div className="flex items-center justify-center gap-2 text-green-700">
                <PartyPopper className="w-5 h-5" />
                <span className="font-medium">
                  {examResults.result.percentage >= 90 
                    ? "Outstanding performance! You're a star! 🌟" 
                    : "Great job! You've successfully passed! 🎉"}
                </span>
                <Sparkles className="w-5 h-5" />
              </div>
            </motion.div>
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Final Score</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{percentage.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">
                {score} out of {totalQuestions} points
              </p>
              {/* Add celebration badge for high scores */}
              {passed && percentage >= 90 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 2, duration: 0.8 }}
                  className="mt-2 inline-flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-medium rounded-full"
                >
                  <Star className="w-3 h-3" />
                  Outstanding!
                </motion.div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Questions Correct
              </CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{correctAnswers}</div>
              <p className="text-xs text-muted-foreground">
                out of {totalQuestions} questions
              </p>
              {/* Add celebration for perfect scores */}
              {passed && correctAnswers === totalQuestions && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 2.5, duration: 0.8 }}
                  className="mt-2 inline-flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-purple-400 to-pink-500 text-white text-xs font-medium rounded-full"
                >
                  <Trophy className="w-3 h-3" />
                  Perfect Score!
                </motion.div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Time Spent</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatTime(timeSpent)}</div>
              <p className="text-xs text-muted-foreground">
                Submitted on {new Date(submittedAt).toLocaleDateString()}
              </p>
              {/* Add celebration for efficient completion */}
              {passed && timeSpent < 1800 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 3, duration: 0.8 }}
                  className="mt-2 inline-flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-blue-400 to-cyan-500 text-white text-xs font-medium rounded-full"
                >
                  <Sparkles className="w-3 h-3" />
                  Quick & Efficient!
                </motion.div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Feedback Section */}
        {feedback && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Feedback
                <Badge variant={passed ? "default" : "destructive"}>
                  {passed ? "Passed" : "Failed"}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700">{feedback}</p>
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        <div className="flex justify-center gap-4">
          <Button variant="outline" onClick={() => router.push("/exams")}>
            Back to Exams
          </Button>
          <Button onClick={() => window.print()}>Print Results</Button>
          <Button
            variant="outline"
            onClick={() => setShowCertificatePreview(!showCertificatePreview)}
            className="flex items-center gap-2"
          >
            <FileText className="w-4 h-4 mr-2" /> Preview Certificate
          </Button>
        </div>

        {/* Certificate Preview */}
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
    </div>
  );
}
