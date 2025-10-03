"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatDuration } from "@/lib/utils";
import { LessonProgress } from "@/services/scorm-progress-api";
import {
    Award,
    BookOpen,
    CheckCircle,
    ChevronLeft,
    ChevronRight,
    FileText,
    Lock,
    PlayCircle,
    Target,
    TrendingUp,
    Video
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface SmartLessonNavigationProps {
  lessons: LessonProgress[];
  currentLessonSlug?: string;
  onLessonSelect: (lessonSlug: string) => void;
  onContentSelect: (lessonSlug: string, contentId: string) => void;
  className?: string;
}

interface NavigationItem {
  lessonSlug: string;
  title: string;
  status: 'completed' | 'in_progress' | 'not_started' | 'locked';
  progress: number;
  timeSpent: number;
  score?: number;
  contentItems: ContentNavigationItem[];
  isCurrent: boolean;
  isAccessible: boolean;
}

interface ContentNavigationItem {
  id: string;
  title: string;
  type: 'video' | 'reading' | 'quiz' | 'assignment';
  status: 'completed' | 'in_progress' | 'not_started' | 'locked';
  progress: number;
  timeSpent: number;
  score?: number;
  duration?: number;
  isCurrent: boolean;
  isAccessible: boolean;
}

export function SmartLessonNavigation({
  lessons,
  currentLessonSlug,
  onLessonSelect,
  onContentSelect,
  className
}: SmartLessonNavigationProps) {
  const [expandedLessons, setExpandedLessons] = useState<Set<string>>(new Set());
  const [showCompleted, setShowCompleted] = useState(true);

  // Process lessons into navigation items
  const navigationItems = useMemo((): NavigationItem[] => {
    return lessons.map((lesson, index) => {
      const isCurrent = lesson.lessonSlug === currentLessonSlug;
      const isAccessible = index === 0 || lessons[index - 1]?.completionStatus === 'completed';
      
      // Process content items
      const contentItems: ContentNavigationItem[] = Object.entries(lesson.contentProgress || {}).map(([contentId, content]) => ({
        id: contentId,
        title: contentId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        type: content.type,
        status: content.completed ? 'completed' : 
                content.progressPercentage > 0 ? 'in_progress' : 'not_started',
        progress: content.progressPercentage || 0,
        timeSpent: content.timeSpent || 0,
        score: content.score,
        duration: content.metadata?.duration,
        isCurrent: false, // Will be set based on current content
        isAccessible: isAccessible
      }));

      return {
        lessonSlug: lesson.lessonSlug,
        title: lesson.lessonSlug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        status: lesson.completionStatus === 'completed' ? 'completed' :
                lesson.completionStatus === 'in_progress' ? 'in_progress' : 'not_started',
        progress: lesson.progressPercentage || 0,
        timeSpent: lesson.timeSpent || 0,
        score: lesson.score,
        contentItems,
        isCurrent,
        isAccessible: isAccessible || lesson.completionStatus === 'in_progress'
      };
    });
  }, [lessons, currentLessonSlug]);

  // Auto-expand current lesson
  useEffect(() => {
    if (currentLessonSlug) {
      setExpandedLessons(prev => new Set([...prev, currentLessonSlug]));
    }
  }, [currentLessonSlug]);

  // Get next/previous accessible lessons
  const { nextLesson, previousLesson } = useMemo(() => {
    const currentIndex = navigationItems.findIndex(item => item.lessonSlug === currentLessonSlug);
    const accessibleItems = navigationItems.filter(item => item.isAccessible);
    const currentAccessibleIndex = accessibleItems.findIndex(item => item.lessonSlug === currentLessonSlug);
    
    return {
      nextLesson: currentAccessibleIndex < accessibleItems.length - 1 ? accessibleItems[currentAccessibleIndex + 1] : null,
      previousLesson: currentAccessibleIndex > 0 ? accessibleItems[currentAccessibleIndex - 1] : null
    };
  }, [navigationItems, currentLessonSlug]);

  // Toggle lesson expansion
  const toggleLesson = (lessonSlug: string) => {
    setExpandedLessons(prev => {
      const newSet = new Set(prev);
      if (newSet.has(lessonSlug)) {
        newSet.delete(lessonSlug);
      } else {
        newSet.add(lessonSlug);
      }
      return newSet;
    });
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'in_progress':
        return <PlayCircle className="h-4 w-4 text-blue-500" />;
      case 'locked':
        return <Lock className="h-4 w-4 text-gray-400" />;
      default:
        return <BookOpen className="h-4 w-4 text-gray-400" />;
    }
  };

  // Get content type icon
  const getContentIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="h-4 w-4" />;
      case 'reading':
        return <BookOpen className="h-4 w-4" />;
      case 'quiz':
        return <FileText className="h-4 w-4" />;
      case 'assignment':
        return <Award className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  // Get status badge variant
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return 'default';
      case 'in_progress':
        return 'secondary';
      case 'locked':
        return 'outline';
      default:
        return 'outline';
    }
  };

  // Filter lessons based on show completed setting
  const filteredItems = useMemo(() => {
    if (showCompleted) return navigationItems;
    return navigationItems.filter(item => item.status !== 'completed');
  }, [navigationItems, showCompleted]);

  // Calculate overall progress
  const overallProgress = useMemo(() => {
    if (navigationItems.length === 0) return 0;
    const totalProgress = navigationItems.reduce((sum, item) => sum + item.progress, 0);
    return Math.round(totalProgress / navigationItems.length);
  }, [navigationItems]);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Navigation Header */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center">
              <Target className="h-5 w-5 mr-2" />
              Course Progress
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowCompleted(!showCompleted)}
              >
                {showCompleted ? 'Hide' : 'Show'} Completed
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Overall Progress</span>
              <span>{overallProgress}%</span>
            </div>
            <Progress value={overallProgress} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>
                {navigationItems.filter(item => item.status === 'completed').length} of {navigationItems.length} lessons completed
              </span>
              <span>
                {formatDuration(navigationItems.reduce((sum, item) => sum + item.timeSpent, 0))} total time
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Navigation */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Quick Navigation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              onClick={() => previousLesson && onLessonSelect(previousLesson.lessonSlug)}
              disabled={!previousLesson}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            
            <div className="text-sm text-muted-foreground">
              {navigationItems.findIndex(item => item.lessonSlug === currentLessonSlug) + 1} of {navigationItems.length}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => nextLesson && onLessonSelect(nextLesson.lessonSlug)}
              disabled={!nextLesson}
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Lessons List */}
      <div className="space-y-2">
        {filteredItems.map((item) => (
          <Card key={item.lessonSlug} className={`${item.isCurrent ? 'ring-2 ring-primary' : ''}`}>
            <CardHeader 
              className="pb-3 cursor-pointer"
              onClick={() => toggleLesson(item.lessonSlug)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(item.status)}
                  <div>
                    <CardTitle className="text-base">{item.title}</CardTitle>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <span>{item.progress}% complete</span>
                      {item.timeSpent > 0 && (
                        <>
                          <span>•</span>
                          <span>{formatDuration(item.timeSpent)}</span>
                        </>
                      )}
                      {item.score !== undefined && (
                        <>
                          <span>•</span>
                          <span>Score: {item.score}%</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant={getStatusBadge(item.status)}>
                    {item.status.replace('_', ' ')}
                  </Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      onLessonSelect(item.lessonSlug);
                    }}
                    disabled={!item.isAccessible}
                  >
                    {expandedLessons.has(item.lessonSlug) ? '−' : '+'}
                  </Button>
                </div>
              </div>
            </CardHeader>
            
            {expandedLessons.has(item.lessonSlug) && (
              <CardContent className="pt-0">
                <div className="space-y-2">
                  <Progress value={item.progress} className="h-1" />
                  
                  {/* Content Items */}
                  <div className="space-y-1">
                    {item.contentItems.map((content) => (
                      <div
                        key={content.id}
                        className={`flex items-center justify-between p-2 rounded border cursor-pointer transition-colors ${
                          content.isCurrent ? 'bg-primary/10 border-primary' : 'hover:bg-muted'
                        }`}
                        onClick={() => onContentSelect(item.lessonSlug, content.id)}
                      >
                        <div className="flex items-center space-x-2">
                          {getContentIcon(content.type)}
                          <span className="text-sm">{content.title}</span>
                          {getStatusIcon(content.status)}
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-muted-foreground">
                            {content.progress}%
                          </span>
                          {content.duration && (
                            <span className="text-xs text-muted-foreground">
                              {formatDuration(content.duration)}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      {/* Progress Summary */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center">
            <TrendingUp className="h-4 w-4 mr-2" />
            Progress Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-muted-foreground">Completed</div>
              <div className="font-medium">
                {navigationItems.filter(item => item.status === 'completed').length}
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">In Progress</div>
              <div className="font-medium">
                {navigationItems.filter(item => item.status === 'in_progress').length}
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">Not Started</div>
              <div className="font-medium">
                {navigationItems.filter(item => item.status === 'not_started').length}
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">Total Time</div>
              <div className="font-medium">
                {formatDuration(navigationItems.reduce((sum, item) => sum + item.timeSpent, 0))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
