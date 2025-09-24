"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
    Award,
    BarChart3,
    BookOpen,
    Calendar,
    CheckCircle2,
    Clock,
    PlayCircle,
    Target,
    TrendingUp
} from "lucide-react";
import { useEffect } from "react";
import { useProgress } from "../_contexts/progress-context";

interface ProgressDashboardProps {
  courseId: string;
  onContinueLearning?: () => void;
}

export function ProgressDashboard({ courseId, onContinueLearning }: ProgressDashboardProps) {
  const {
    courseProgress,
    allLessonProgress,
    courseProgressStats,
    refreshCourseProgress,
    isLoading,
    error
  } = useProgress();

  // Refresh progress data on mount
  useEffect(() => {
    // Only refresh if we don't have data yet
    if (!courseProgress && !allLessonProgress.length && !isLoading) {
      refreshCourseProgress();
    }
  }, [refreshCourseProgress, courseProgress, allLessonProgress.length, isLoading]);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="text-center py-8">
          <p className="text-red-600 mb-4">Failed to load progress data</p>
          <Button onClick={refreshCourseProgress} variant="outline">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 80) return "text-green-600";
    if (percentage >= 50) return "text-yellow-600";
    return "text-red-600";
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>;
      case 'in_progress':
        return <Badge className="bg-yellow-100 text-yellow-800">In Progress</Badge>;
      case 'not_started':
        return <Badge className="bg-gray-100 text-gray-800">Not Started</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Course Progress</h1>
          <p className="text-gray-600">Track your learning journey and achievements</p>
        </div>
        {onContinueLearning && (
          <Button onClick={onContinueLearning} className="bg-blue-600 hover:bg-blue-700">
            Continue Learning
          </Button>
        )}
      </div>

      {/* Progress Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Overall Progress</p>
                <p className={`text-2xl font-bold ${getProgressColor(courseProgressStats.completionRate)}`}>
                  {courseProgressStats.completionRate}%
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-600" />
            </div>
            <Progress value={courseProgressStats.completionRate} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Lessons Completed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {courseProgressStats.completed}/{courseProgressStats.total}
                </p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
            <div className="mt-2 text-xs text-gray-500">
              {courseProgressStats.inProgress} in progress, {courseProgressStats.notStarted} not started
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Time Spent</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatTime(courseProgressStats.totalTimeSpent)}
                </p>
              </div>
              <Clock className="h-8 w-8 text-purple-600" />
            </div>
            <div className="mt-2 text-xs text-gray-500">
              Total learning time
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Average Score</p>
                <p className={`text-2xl font-bold ${getProgressColor(courseProgressStats.averageScore)}`}>
                  {courseProgressStats.averageScore > 0 ? `${courseProgressStats.averageScore}%` : 'N/A'}
                </p>
              </div>
              <Target className="h-8 w-8 text-orange-600" />
            </div>
            <div className="mt-2 text-xs text-gray-500">
              Quiz and assignment scores
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lesson Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Lesson Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {allLessonProgress.length > 0 ? (
                allLessonProgress.map((lesson) => (
                  <div key={lesson.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 truncate">
                        {lesson.lessonSlug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        {getStatusBadge(lesson.completionStatus)}
                        <span className="text-xs text-gray-500">
                          {formatTime(lesson.timeSpent)} spent
                        </span>
                        {lesson.score && (
                          <span className="text-xs text-gray-500">
                            Score: {lesson.score}%
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right min-w-0">
                      <div className={`text-sm font-medium ${getProgressColor(lesson.progressPercentage)}`}>
                        {lesson.progressPercentage}%
                      </div>
                      <Progress value={lesson.progressPercentage} className="w-16 mt-1" />
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <BookOpen className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p>No lesson progress data available</p>
                  <p className="text-xs">Start learning to see your progress here</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Content Type Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Content Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {courseProgress?.contentTypeProgress ? (
                Object.entries(courseProgress.contentTypeProgress).map(([type, progress]) => {
                  const percentage = progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0;
                  const icon = type === 'video' ? PlayCircle : 
                             type === 'quiz' ? Target : 
                             type === 'reading' ? BookOpen : 
                             type === 'assignment' ? Award : BookOpen;
                  const IconComponent = icon;

                  return (
                    <div key={type} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <IconComponent className="h-4 w-4 text-gray-600" />
                          <span className="text-sm font-medium text-gray-900 capitalize">
                            {type}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-medium">{progress.completed}/{progress.total}</span>
                          <div className={`text-xs ${getProgressColor(percentage)}`}>
                            {percentage}%
                          </div>
                        </div>
                      </div>
                      <Progress value={percentage} className="h-2" />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>{formatTime(progress.timeSpent)} spent</span>
                        {progress.averageScore && (
                          <span>Avg: {progress.averageScore}%</span>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <BarChart3 className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p>No content progress data available</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {allLessonProgress
              .filter(lesson => lesson.updatedAt)
              .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
              .slice(0, 5)
              .map((lesson) => (
                <div key={lesson.id} className="flex items-center gap-3 p-2 border rounded">
                  <div className={`w-2 h-2 rounded-full ${
                    lesson.completionStatus === 'completed' ? 'bg-green-500' :
                    lesson.completionStatus === 'in_progress' ? 'bg-yellow-500' :
                    'bg-gray-300'
                  }`} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {lesson.completionStatus === 'completed' ? 'Completed' : 'Updated'} {' '}
                      {lesson.lessonSlug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(lesson.updatedAt).toLocaleDateString()} at {new Date(lesson.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <div className="text-xs text-gray-500">
                    {lesson.progressPercentage}%
                  </div>
                </div>
              ))}
            
            {allLessonProgress.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>No recent activity</p>
                <p className="text-xs">Your learning activity will appear here</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Compact version for sidebar or smaller spaces
export function CompactProgressDashboard({ courseId }: { courseId: string }) {
  const { courseProgressStats, isLoading } = useProgress();

  if (isLoading) {
    return (
      <div className="p-4 space-y-3">
        <div className="animate-pulse space-y-2">
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-2 bg-gray-200 rounded"></div>
          <div className="h-8 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Your Progress</h3>
        <span className={`text-sm font-medium ${getProgressColor(courseProgressStats.completionRate)}`}>
          {courseProgressStats.completionRate}%
        </span>
      </div>
      
      <Progress value={courseProgressStats.completionRate} className="h-2" />
      
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="p-2 bg-green-50 rounded">
          <div className="text-lg font-bold text-green-600">{courseProgressStats.completed}</div>
          <div className="text-xs text-green-600">Done</div>
        </div>
        <div className="p-2 bg-yellow-50 rounded">
          <div className="text-lg font-bold text-yellow-600">{courseProgressStats.inProgress}</div>
          <div className="text-xs text-yellow-600">Active</div>
        </div>
        <div className="p-2 bg-gray-50 rounded">
          <div className="text-lg font-bold text-gray-600">{courseProgressStats.notStarted}</div>
          <div className="text-xs text-gray-600">Todo</div>
        </div>
      </div>

      <div className="text-xs text-gray-500 text-center">
        {formatTime(courseProgressStats.totalTimeSpent)} total time spent
      </div>
    </div>
  );
}

// Helper function for color coding (reused)
function getProgressColor(percentage: number) {
  if (percentage >= 80) return "text-green-600";
  if (percentage >= 50) return "text-yellow-600";
  return "text-red-600";
}

// Helper function for time formatting (reused)
function formatTime(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}
