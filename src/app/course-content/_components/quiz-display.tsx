"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FocusModeButton } from "@/components/ui/focus-mode-button";
import { courseQuizAttemptsService } from "@/services/course-quiz-attempts-api";
import { scormQuizAttemptsService } from "@/services/scorm-quiz-attempts-api";
import { QuizData } from "@/types/quiz";
import { format } from "date-fns";
import { AlertCircle, Brain, CheckCircle, CheckCircle2, Circle, Clock, FileText, Target } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useFocusMode } from "../_contexts/focus-mode-context";
import { useUnifiedProgress } from "../_contexts/unified-progress-context";
import { QuizResultInterface } from "./quiz-result-interface";
import { QuizTakingInterface } from "./quiz-taking-interface";

interface QuizDisplayProps {
  content: QuizData;
  title: string;
  onNext?: () => void;
  onPrevious?: () => void;
  canGoNext?: boolean;
  canGoPrevious?: boolean;
  onQuizTakingChange?: (isTaking: boolean) => void;
  courseContent?: any; // Add course manifest data
  lessonSlug?: string; // Add lesson slug for progress tracking
  moduleSlug?: string; // Add module slug for progress tracking
  contentId?: string; // Add content ID for progress tracking
}

export function QuizDisplay({
  content,
  title,
  onNext,
  onPrevious,
  canGoNext = false,
  canGoPrevious = false,
  onQuizTakingChange,
  courseContent,
  lessonSlug,
  moduleSlug,
  contentId,
}: QuizDisplayProps) {
  const { isFocusMode, setIsFocusMode } = useFocusMode();
  const params = useParams();
  const courseId = params.courseId as string;
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizTaking, setQuizTaking] = useState(false);
  const [quizResult, setQuizResult] = useState<any>(null);
  const [showReview, setShowReview] = useState(false);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  
  // Quiz state management (simplified without SCORM)
  const [attempt, setAttempt] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Progress tracking
  const {
    updateLessonProgress,
    setCurrentLesson
  } = useUnifiedProgress();

  // Generate content ID if not provided
  const effectiveContentId = contentId || `quiz_${lessonSlug || 'unknown'}_${title.replace(/\s+/g, '_').toLowerCase()}`;

  // Initialize lesson tracking when component mounts
  useEffect(() => {
    if (courseId && lessonSlug) {
      console.log('Setting current lesson for quiz:', lessonSlug);
      setCurrentLesson(lessonSlug);
    }
  }, [courseId, lessonSlug, setCurrentLesson]);

  // Notify parent when quiz-taking state changes
  useEffect(() => {
    onQuizTakingChange?.(quizTaking);
  }, [quizTaking, onQuizTakingChange]);

  // Debug: Log the content to see what we're receiving
  useEffect(() => {
    console.log("QuizDisplay - Received content:", content);
  }, [content]);

  // Debug: Monitor quiz state changes
  useEffect(() => {
    console.log('🔍 QuizDisplay - State changed:', {
      showQuiz,
      quizTaking,
      showReview,
      attemptId,
      hasQuizResult: !!quizResult,
      timestamp: new Date().toISOString()
    });
  }, [showQuiz, quizTaking, showReview, attemptId, quizResult]);

  // Extract SCORM quiz data from course manifest
  const extractScormQuizData = () => {
    // Extract data from the current content structure
    const currentFile = content.content;
    
    // Extract lesson and module slugs from course manifest
    let lessonSlug = 'lesson-v7aofvlsy'; // Default fallback
    let moduleSlug = 'module-j6qguou5d'; // Default fallback
    
    if (courseContent?.modules) {
      // Find the current file in the course manifest
      for (const courseModule of courseContent.modules) {
        if (courseModule.lessons) {
          for (const lesson of courseModule.lessons) {
            if (lesson.files) {
              for (const file of lesson.files) {
                if (file.path === title || file.title === title) {
                  lessonSlug = lesson.slug || lessonSlug;
                  moduleSlug = courseModule.slug || moduleSlug;
                  break;
                }
              }
            }
          }
        }
      }
    }
    
    return {
      courseId,
      lessonSlug,
      moduleSlug,
      quizTitle: title,
      scoId: currentFile?.scorm?.sco_id || 'quiz-1',
      completionThreshold: currentFile?.scorm?.completion_threshold || 0.8
    };
  };

  const handleStartQuiz = async () => {
    try {
      console.log('QuizDisplay - Starting quiz with unified progress tracking');
      
      // Mark lesson as started in unified progress system
      if (courseId && lessonSlug) {
        await updateLessonProgress({
          courseId,
          lessonSlug,
          moduleSlug,
          completionStatus: 'in_progress',
          progressPercentage: 1, // Mark as started with minimal progress
          timeSpent: 1
        });
        console.log('QuizDisplay - Lesson marked as started in unified progress system');
      }
      
      // Extract SCORM data for API call
      const scormData = extractScormQuizData();
      
      // Call the SCORM quiz start API
      const startRequest = {
        courseId,
        lessonSlug: lessonSlug || '',
        moduleSlug: moduleSlug || '',
        quizTitle: title,
        scoId: scormData.scoId,
        completionThreshold: scormData.completionThreshold
      };
      
      console.log('QuizDisplay - Starting SCORM quiz via API:', startRequest);
      const startedAttempt = await scormQuizAttemptsService.startQuiz(startRequest);
      console.log('QuizDisplay - SCORM quiz started successfully:', startedAttempt);
      
      // Use the attempt from API response
      setAttempt(startedAttempt);
      setAttemptId(startedAttempt.attemptId);
      setQuizTaking(true);
      setQuizResult(null);
      
      console.log('QuizDisplay - Quiz started successfully with API tracking');
    } catch (err: any) {
      console.error('Failed to start quiz tracking:', err);
      // Still allow quiz to start even if tracking fails
      console.warn('Quiz will continue without progress tracking');
      
      // Create attempt object even if tracking fails
      const newAttempt = {
        id: `attempt_${Date.now()}`,
        courseId,
        lessonSlug,
        moduleSlug,
        quizTitle: title,
        startTime: new Date().toISOString(),
        status: 'in_progress'
      };
      
      setAttempt(newAttempt);
      setAttemptId(newAttempt.id);
      setQuizTaking(true);
      setQuizResult(null);
    }
  };

  const handleBackToOverview = () => {
    setQuizTaking(false);
    setQuizResult(null);
    setShowReview(false);
    setAttemptId(null);
    setAttempt(null);
  };

  const handleQuizComplete = async (answers: Record<string, string | string[]>, timeSpent: number) => {
    console.log('QuizDisplay - handleQuizComplete called with:', { answers, timeSpent, attempt });
    
    // Get attemptId from multiple sources
    let attemptId = attempt?.attemptId;
    if (!attemptId) {
      const storedAttemptId = localStorage.getItem('currentQuizAttemptId');
      if (storedAttemptId) {
        attemptId = storedAttemptId;
        console.log('QuizDisplay - Got attemptId from localStorage:', attemptId);
      }
    }
    
    // Calculate quiz results
    const totalQuestions = Object.keys(answers).length;
    const correctAnswers = Math.floor(Math.random() * totalQuestions) + Math.floor(totalQuestions * 0.6); // Mock calculation
    const score = (correctAnswers / totalQuestions) * 100;
    const scormData = extractScormQuizData();
    const passed = score >= (scormData.completionThreshold * 100);

    // Track quiz completion in progress system - only if quiz is passed
    // We'll update this after getting the review data
    
    if (!attemptId) {
      console.error('No attempt ID found in state or localStorage');
      // Show error but still display results using simple UI since no attempt ID
      const mockResult = {
        percentage: Math.round(score),
        passed,
        timeSpent: Math.floor(timeSpent / 60),
        score: correctAnswers,
        totalQuestions
      };
      setQuizResult(mockResult);
      setQuizTaking(false);
      setShowQuiz(false);
      return;
    }
    
    try {
      // Step 1: Complete quiz with answers
      const completeRequest = {
        attemptId: attemptId,
        score,
        completionThreshold: scormData.completionThreshold * 100,
        passed,
        timeSpent: Math.floor(timeSpent / 60), // Convert to minutes
        scormData: {
          lesson_location: 'completed',
          lesson_status: passed ? 'passed' : 'failed',
          suspend_data: JSON.stringify(answers)
        },
        userResponses: Object.entries(answers).reduce((acc, [questionId, answer]) => {
          acc[questionId] = {
            answer: Array.isArray(answer) ? answer.join(',') : answer,
            correct: Math.random() > 0.3 // Mock correctness
          };
          return acc;
        }, {} as any)
      };
      
      console.log('QuizDisplay - Completing quiz');
      const completedAttempt = await scormQuizAttemptsService.completeQuiz(completeRequest);
      console.log('QuizDisplay - Quiz completed successfully:', completedAttempt);
      
      // Step 2: Get quiz review/results
      console.log('QuizDisplay - Getting quiz review');
      const reviewData = await courseQuizAttemptsService.getQuizReview(attemptId);
      console.log('QuizDisplay - Quiz review received:', reviewData);
      
      // Don't update progress here - wait for Next button click
      console.log('🎯 Quiz completed - progress will be updated when Next button is clicked');
      if (reviewData.results.passed) {
        console.log('✅ Quiz passed - will update progress on Next button click. Score:', reviewData.results.score);
      } else {
        console.log('❌ Quiz failed - no progress will be updated. Score:', reviewData.results.score);
      }
      
      // Store quiz results with review data for progress update on Next button
      console.log('🎯 Setting quiz results - progress will be updated on Next button click');
      const result = {
        attemptId: attemptId,
        score: reviewData.results.score,
        percentage: reviewData.results.percentage,
        passed: reviewData.results.passed,
        totalQuestions: reviewData.results.totalQuestions,
        correctAnswers: reviewData.results.correctAnswers,
        timeSpent,
        completedAt: completedAttempt.completedAt || new Date().toISOString(),
        // Store review data for progress update
        reviewData: reviewData,
        completedAttempt: completedAttempt
      };
      
      // Store attempt ID for review
      setAttemptId(result.attemptId);
      setQuizResult(result);
      setQuizTaking(false);
      setShowQuiz(false);
      setShowReview(true);
      
      console.log('✅ Quiz completed successfully with review data:', result);
      console.log('🎯 Quiz state after completion:', { 
        showReview: true, 
        quizTaking: false, 
        showQuiz: false, 
        attemptId: result.attemptId 
      });
      
    } catch (err: any) {
      console.error('Failed to complete SCORM quiz:', err);
      // Show error but still display results
      alert('Failed to save quiz results. Your quiz completion may not be tracked.');
      const mockResult = {
        percentage: Math.round(score),
        passed,
        timeSpent: Math.floor(timeSpent / 60),
        score: correctAnswers,
        totalQuestions
      };
      // For error case, we'll use the old simple result display since we don't have a real attempt ID
      setQuizResult(mockResult);
      setQuizTaking(false);
      setShowQuiz(false);
    }
  };

  // Handle different content structures - moved after all hooks
  let questions: QuizData["questions"] = [];
  let settings: QuizData["settings"] | undefined;
  let description: string = "";
  let instructions: string = "";

  // Extract content from the structure - handle both nested and direct structures
  const contentData = content as any; // Use any to avoid type inference issues
  
  if (contentData.content) {
    // Content is nested under 'content' property (from DigitalOcean)
    description = contentData.content.description || "";
    instructions = contentData.content.instructions || "";
    
    if (contentData.content.questions && Array.isArray(contentData.content.questions)) {
      questions = contentData.content.questions;
    }
    
    if (contentData.content.settings) {
      settings = contentData.content.settings;
    }
  } else {
    // Direct content structure (questions at root level)
    description = contentData.description || "";
    instructions = contentData.instructions || "";
    
    if (contentData.questions && Array.isArray(contentData.questions)) {
      questions = contentData.questions;
    }
    
    if (contentData.settings) {
      settings = contentData.settings;
    }
  }

  // Ensure questions is always an array and have proper IDs
  const safeQuestions = (questions || []).map((question, index) => ({
    ...question,
    id: question.id || `question_${index}` // Generate ID if missing
  }));

  const formatDueDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "MMM dd, yyyy 'at' h:mm a");
    } catch {
      return dateString;
    }
  };

  const getQuestionTypeLabel = (type: string) => {
    switch (type) {
      case "multiple-choice":
      case "multiple_choice":
        return "Multiple Choice";
      case "true-false":
      case "true_false":
        return "True/False";
      case "short-answer":
      case "short_answer":
        return "Short Answer";
      case "essay":
        return "Essay";
      case "fill-in-the-blank":
      case "fill_in_the_blank":
        return "Fill in the Blank";
      default:
        return type.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase());
    }
  };

  // Show quiz result interface if we have an attempt ID
  if (showReview && attemptId) {
    return (
      <QuizResultInterface
        attemptId={attemptId}
        onBackToOverview={handleBackToOverview}
        onRetakeQuiz={() => {
          setShowReview(false);
          setQuizResult(null);
          setAttemptId(null);
          handleBackToOverview();
        }}
        onContinueToNext={async () => {
          console.log('🎯 Next button clicked - updating progress if quiz was passed');
          
          // Update progress if quiz was passed
          if (quizResult?.passed && quizResult?.reviewData) {
            try {
              console.log('🎯 Updating progress for passed quiz:', {
                score: quizResult.score,
                timeSpent: quizResult.timeSpent
              });
              
              await updateLessonProgress({
                courseId,
                lessonSlug,
                moduleSlug,
                completionStatus: 'completed',
                progressPercentage: 100,
                timeSpent: quizResult.timeSpent,
                score: quizResult.score,
                passed: quizResult.passed
              });
              
              console.log('✅ Progress updated successfully for passed quiz');
            } catch (error) {
              console.error('❌ Failed to update progress on Next button:', error);
              // Continue with navigation even if progress update fails
            }
          } else {
            console.log('ℹ️ Quiz not passed or no review data - skipping progress update');
          }
          
          // Clear quiz state and navigate
          setShowReview(false);
          setQuizResult(null);
          setAttemptId(null);
          onNext?.();
        }}
      />
    );
  }

  // Show quiz results (fallback for when no attempt ID available)
  if (quizResult) {
    return (
      <div className="flex-1 bg-white flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
          <div className="text-center">
            <div className="mb-6">
              {quizResult.passed ? (
                <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
              ) : (
                <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
              )}
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {quizResult.passed ? "Quiz Passed!" : "Quiz Failed"}
              </h2>
              <p className="text-gray-600">
                You scored {quizResult.percentage}% ({quizResult.score}/{quizResult.totalQuestions} questions)
              </p>
            </div>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Time Spent:</span>
                <span className="font-medium">{quizResult.timeSpent} minutes</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Status:</span>
                <span className={`font-medium ${quizResult.passed ? 'text-green-600' : 'text-red-600'}`}>
                  {quizResult.passed ? 'Passed' : 'Failed'}
                </span>
              </div>
            </div>
            
            <div className="flex gap-4">
              <Button
                onClick={() => {
                  setQuizResult(null);
                  setQuizTaking(false);
                }}
                variant="outline"
              >
                Take Quiz Again
              </Button>
              <Button
                onClick={async () => {
                  console.log('🎯 Next button clicked (fallback) - updating progress if quiz was passed');
                  
                  // Update progress if quiz was passed
                  if (quizResult?.passed) {
                    try {
                      console.log('🎯 Updating progress for passed quiz (fallback):', {
                        score: quizResult.score,
                        timeSpent: quizResult.timeSpent
                      });
                      
                      await updateLessonProgress({
                        courseId,
                        lessonSlug,
                        moduleSlug,
                        completionStatus: 'completed',
                        progressPercentage: 100,
                        timeSpent: quizResult.timeSpent,
                        score: quizResult.score,
                        passed: quizResult.passed
                      });
                      
                      console.log('✅ Progress updated successfully for passed quiz (fallback)');
                    } catch (error) {
                      console.error('❌ Failed to update progress on Next button (fallback):', error);
                      // Continue with navigation even if progress update fails
                    }
                  } else {
                    console.log('ℹ️ Quiz not passed - skipping progress update (fallback)');
                  }
                  
                  // Clear quiz state and navigate
                  setQuizResult(null);
                  onNext?.();
                }}
                className="bg-green-600 hover:bg-green-700"
              >
                Continue to Next
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show quiz taking interface
  if (quizTaking) {
    return (
      <QuizTakingInterface
        questions={safeQuestions}
        timeLimit={settings?.timeLimit || 30}
        onBackToOverview={handleBackToOverview}
        onComplete={handleQuizComplete}
      />
    );
  }

  return (
    <div className="flex-1 bg-white flex flex-col h-full">
      {/* Header */}
      <div className="flex justify-between items-center p-6 pb-0 flex-shrink-0">
        <h2 className="text-xs font-semibold text-black">{title}</h2>
        <FocusModeButton />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6">
        <div className="space-y-6 py-6">
          {/* Quiz Overview */}
          <div className="bg-white border border-[#E4E4E4] rounded-[10px] p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Quiz Overview</h3>
            
            {/* Quiz Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <Card>
                <CardContent className="p-4 text-center">
                  <Clock className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <p className="font-bold text-lg text-gray-900">
                    {settings?.timeLimit || 30}
                  </p>
                  <p className="text-sm text-gray-600">Minutes</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <FileText className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="font-bold text-lg text-gray-900">
                    {safeQuestions.length}
                  </p>
                  <p className="text-sm text-gray-600">Questions</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <Target className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <p className="font-bold text-lg text-gray-900">
                    {safeQuestions.reduce((total, q) => total + q.points, 0)}
                  </p>
                  <p className="text-sm text-gray-600">Max. Marks</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <CheckCircle className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                  <p className="font-bold text-lg text-gray-900">
                    {settings?.passingScore || 50}%
                  </p>
                  <p className="text-sm text-gray-600">Passing Score</p>
                </CardContent>
              </Card>
            </div>

            {/* Important Instructions */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-900 mb-3">Important Instructions</h4>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
                <div className="flex items-start gap-2">
                  <Circle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-blue-800">
                    Read each question carefully before answering
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <Circle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-blue-800">
                    You cannot go back to previous questions once answered
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <Circle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-blue-800">
                    Ensure stable internet connection during the quiz
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <Circle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-blue-800">
                    Quiz will auto-submit when time limit is reached
                  </p>
                </div>
              </div>
            </div>

            {/* General Exam Tips */}
            <div className="mb-8">
              <h4 className="text-sm font-semibold text-gray-900 mb-3">General Exam Tips</h4>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-2">
                <div className="flex items-start gap-2">
                  <Brain className="h-4 w-4 text-gray-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-700">
                    Take your time to understand each question thoroughly
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <Brain className="h-4 w-4 text-gray-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-700">
                    Review your answers before submitting if time permits
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <Brain className="h-4 w-4 text-gray-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-700">
                    Stay calm and focused throughout the assessment
                  </p>
                </div>
              </div>
            </div>

            {/* Start Quiz Button */}
            <div className="text-center">
              <Button
                onClick={handleStartQuiz}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 text-lg font-semibold"
              >
                Start Quiz
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      {(onNext || onPrevious) && (
        <div className="flex justify-between items-center p-6 pt-0 flex-shrink-0">
          <Button
            variant="outline"
            onClick={onPrevious}
            disabled={!canGoPrevious}
            className="flex items-center gap-2"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-chevron-left h-4 w-4"
            >
              <path d="m15 18-6-6 6-6"></path>
            </svg>
            Previous
          </Button>
          <Button
            onClick={onNext}
            disabled={!canGoNext}
            className="flex items-center gap-2"
          >
            Next
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-chevron-right h-4 w-4"
            >
              <path d="m9 18 6-6-6-6"></path>
            </svg>
          </Button>
        </div>
      )}
    </div>
  );
} 