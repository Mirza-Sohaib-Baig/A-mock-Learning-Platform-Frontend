"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useExamResults } from "@/hooks/use-exam-attempt";
import { AlertCircle, Home } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";

interface AssessmentCompletePageProps {
  params: Promise<{
    instanceId: string;
  }>;
}

export default function AssessmentCompletePage({ params }: AssessmentCompletePageProps) {
  const router = useRouter();
  const [instanceId, setInstanceId] = useState<string | null>(null);
  const [resolvedParams, setResolvedParams] = useState<{ instanceId: string } | null>(null);

  // Resolve params promise
  useEffect(() => {
    const resolveParams = async () => {
      const resolved = await params;
      setResolvedParams(resolved);
      setInstanceId(resolved.instanceId);
    };
    resolveParams();
  }, [params]);

  // Set instance ID from params
  useEffect(() => {
    if (resolvedParams) {
      setInstanceId(resolvedParams.instanceId);
    }
  }, [resolvedParams]);

  const {
    data: examResults,
    isLoading,
    error,
    refetch,
  } = useExamResults(instanceId || "");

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
        <div className="bg-white rounded-lg border p-4">
          <Skeleton className="h-32 w-full" />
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
          {error?.message || "Unable to load the assessment results"}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push("/courses")}>
            Back to Courses
          </Button>
          <Button onClick={() => refetch()}>Try Again</Button>
        </div>
      </div>
    );
  }

  const { course, result } = examResults;
  const { submittedAt } = result;
  const courseId = course?.courseId;

  const handleReturnToCourse = () => {
    if (courseId) {
      router.push(`/course-content/${courseId}`);
    } else {
      toast.error("Course information not available");
      router.push("/courses");
    }
  };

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

        {/* Assessment Completion Card */}
        <motion.div
          className="bg-blue-50 rounded-xl px-4 py-5 sm:px-6 sm:py-6 relative"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          {/* Decorative circles */}
          <div className="absolute top-2 right-4 w-12 h-12 bg-white/30 rounded-full"></div>
          <div className="absolute bottom-3 left-4 w-8 h-8 bg-white/20 rounded-full"></div>

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 relative z-10">
            <motion.h2 
              className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-800 text-center sm:text-left"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.8 }}
            >
              Assessment Completed
            </motion.h2>
          </div>

          {/* Content */}
          <div className="space-y-4">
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

            <div className="pt-4">
              <p className="text-gray-700 text-sm mb-4">
                Your assessment has been completed. Assessments are not graded and are used for learning purposes only.
              </p>
              
              {courseId && (
                <Button
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-md"
                  onClick={handleReturnToCourse}
                >
                  Return to Course
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

