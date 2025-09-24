"use client";

import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BookOpen, CheckCircle2, Clock, PlayCircle } from "lucide-react";
import { useEffect } from "react";
import { useProgress } from "../_contexts/progress-context";

interface ProgressIndicatorProps {
  courseId: string;
  compact?: boolean;
  showDetails?: boolean;
}

export function ProgressIndicator({ 
  courseId, 
  compact = false, 
  showDetails = true 
}: ProgressIndicatorProps) {
  const {
    courseProgressStats,
    allLessonProgress,
    refreshCourseProgress,
    isLoading,
    error
  } = useProgress();

  // Refresh progress data on mount
  useEffect(() => {
    // Only refresh if we don't have data yet
    if (!courseProgressStats.total && !isLoading) {
      refreshCourseProgress();
    }
  }, [refreshCourseProgress, courseProgressStats.total, isLoading]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 80) return "bg-green-500";
    if (percentage >= 50) return "bg-yellow-500";
    return "bg-red-500";
  };

  const getTextColor = (percentage: number) => {
    if (percentage >= 80) return "text-green-600";
    if (percentage >= 50) return "text-yellow-600";
    return "text-red-600";
  };

  if (isLoading) {
    return (
      <div className={`${compact ? 'p-2' : 'p-4'} space-y-2`}>
        <div className="animate-pulse space-y-2">
          <div className="h-3 bg-gray-200 rounded w-3/4"></div>
          <div className="h-2 bg-gray-200 rounded"></div>
          {!compact && <div className="h-6 bg-gray-200 rounded"></div>}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`${compact ? 'p-2' : 'p-4'} text-center`}>
        <p className="text-xs text-red-600">Failed to load progress</p>
      </div>
    );
  }

  if (compact) {
    return (
      <div className="p-2 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-700">Progress</span>
          <span className={`text-xs font-bold ${getTextColor(courseProgressStats.completionRate)}`}>
            {courseProgressStats.completionRate}%
          </span>
        </div>
        <Progress value={courseProgressStats.completionRate} className="h-1.5" />
        <div className="flex justify-between text-xs text-gray-500">
          <span>{courseProgressStats.completed}/{courseProgressStats.total}</span>
          <span>{formatTime(courseProgressStats.totalTimeSpent)}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 bg-white border border-gray-200 rounded-lg">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Course Progress</h3>
        <span className={`text-sm font-bold ${getTextColor(courseProgressStats.completionRate)}`}>
          {courseProgressStats.completionRate}%
        </span>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <Progress value={courseProgressStats.completionRate} className="h-3" />
        <div className="flex justify-between text-xs text-gray-600">
          <span>{courseProgressStats.completed} of {courseProgressStats.total} lessons completed</span>
        </div>
      </div>

      {showDetails && (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center p-2 bg-green-50 rounded">
              <div className="flex items-center justify-center mb-1">
                <CheckCircle2 className="h-3 w-3 text-green-600" />
              </div>
              <div className="text-sm font-bold text-green-600">{courseProgressStats.completed}</div>
              <div className="text-xs text-green-600">Done</div>
            </div>
            <div className="text-center p-2 bg-yellow-50 rounded">
              <div className="flex items-center justify-center mb-1">
                <PlayCircle className="h-3 w-3 text-yellow-600" />
              </div>
              <div className="text-sm font-bold text-yellow-600">{courseProgressStats.inProgress}</div>
              <div className="text-xs text-yellow-600">Active</div>
            </div>
            <div className="text-center p-2 bg-gray-50 rounded">
              <div className="flex items-center justify-center mb-1">
                <BookOpen className="h-3 w-3 text-gray-600" />
              </div>
              <div className="text-sm font-bold text-gray-600">{courseProgressStats.notStarted}</div>
              <div className="text-xs text-gray-600">Todo</div>
            </div>
          </div>

          {/* Time and Score */}
          <div className="flex justify-between items-center pt-2 border-t border-gray-100">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3 text-gray-500" />
              <span className="text-xs text-gray-600">{formatTime(courseProgressStats.totalTimeSpent)}</span>
            </div>
            {courseProgressStats.averageScore > 0 && (
              <div className="flex items-center gap-1">
                <span className="text-xs text-gray-600">Avg:</span>
                <span className={`text-xs font-medium ${getTextColor(courseProgressStats.averageScore)}`}>
                  {courseProgressStats.averageScore}%
                </span>
              </div>
            )}
          </div>

          {/* Recent Lessons */}
          <div className="space-y-1">
            <h4 className="text-xs font-medium text-gray-700">Recent Lessons</h4>
            <div className="space-y-1 max-h-20 overflow-y-auto">
              {allLessonProgress
                .filter(lesson => lesson.updatedAt)
                .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
                .slice(0, 3)
                .map((lesson) => (
                  <div key={lesson.id} className="flex items-center gap-2 p-1 text-xs">
                    <div className={`w-1.5 h-1.5 rounded-full ${
                      lesson.completionStatus === 'completed' ? 'bg-green-500' :
                      lesson.completionStatus === 'in_progress' ? 'bg-yellow-500' :
                      'bg-gray-300'
                    }`} />
                    <span className="flex-1 truncate text-gray-700">
                      {lesson.lessonSlug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </span>
                    <span className={`font-medium ${getTextColor(lesson.progressPercentage)}`}>
                      {lesson.progressPercentage}%
                    </span>
                  </div>
                ))}
              
              {allLessonProgress.length === 0 && (
                <div className="text-xs text-gray-500 text-center py-2">
                  No lessons started yet
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Lesson-specific progress indicator
export function LessonProgressIndicator({ 
  lessonSlug, 
  contentId 
}: { 
  lessonSlug: string; 
  contentId?: string; 
}) {
  const { currentLessonProgress, isLoading } = useProgress();

  if (isLoading || !currentLessonProgress) {
    return (
      <div className="p-2 space-y-1">
        <div className="animate-pulse space-y-1">
          <div className="h-2 bg-gray-200 rounded w-1/2"></div>
          <div className="h-1 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-50';
      case 'in_progress':
        return 'text-yellow-600 bg-yellow-50';
      case 'not_started':
        return 'text-gray-600 bg-gray-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'in_progress':
        return 'In Progress';
      case 'not_started':
        return 'Not Started';
      default:
        return status;
    }
  };

  return (
    <div className="p-2 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-700">Lesson Progress</span>
        <Badge className={`text-xs px-2 py-0.5 ${getStatusColor(currentLessonProgress.completionStatus)}`}>
          {getStatusLabel(currentLessonProgress.completionStatus)}
        </Badge>
      </div>
      
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-gray-600">
          <span>{currentLessonProgress.progressPercentage}% complete</span>
          {currentLessonProgress.timeSpent > 0 && (
            <span>{Math.floor(currentLessonProgress.timeSpent / 60)}m spent</span>
          )}
        </div>
        <Progress value={currentLessonProgress.progressPercentage} className="h-1.5" />
      </div>

      {currentLessonProgress.score && (
        <div className="text-xs text-gray-600">
          Score: <span className="font-medium">{currentLessonProgress.score}%</span>
          {currentLessonProgress.passed !== undefined && (
            <span className={`ml-2 ${currentLessonProgress.passed ? 'text-green-600' : 'text-red-600'}`}>
              {currentLessonProgress.passed ? '✓ Passed' : '✗ Failed'}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
