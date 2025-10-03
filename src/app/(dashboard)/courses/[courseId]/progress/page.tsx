"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUnifiedCourseProgress } from "@/hooks/use-unified-progress";
import { formatDate, formatDuration } from "@/lib/utils";
import {
    Award,
    BarChart3,
    BookMarked,
    BookOpen,
    Calendar,
    CheckCircle,
    Clock,
    FileText,
    PlayCircle,
    Target,
    TrendingUp,
    Video
} from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

interface ProgressStats {
  totalLessons: number;
  completedLessons: number;
  inProgressLessons: number;
  notStartedLessons: number;
  totalTimeSpent: number;
  averageScore: number;
  completionRate: number;
  lastAccessed: string;
}

interface ContentTypeStats {
  videos: { completed: number; total: number; timeSpent: number };
  readings: { completed: number; total: number; timeSpent: number };
  quizzes: { completed: number; total: number; averageScore: number };
  assignments: { completed: number; total: number; averageScore: number };
}

export default function CourseProgressPage() {
  const params = useParams();
  const courseId = params.courseId as string;
  
  const { 
    courseProgress, 
    allLessonProgress, 
    isLoading, 
    error,
    getProgressStats 
  } = useUnifiedCourseProgress(courseId);

  const [progressStats, setProgressStats] = useState<ProgressStats | null>(null);
  const [contentTypeStats, setContentTypeStats] = useState<ContentTypeStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  // Calculate detailed progress statistics
  useEffect(() => {
    if (allLessonProgress.length > 0) {
      const stats = getProgressStats();
      
      // Calculate content type statistics
      const contentStats: ContentTypeStats = {
        videos: { completed: 0, total: 0, timeSpent: 0 },
        readings: { completed: 0, total: 0, timeSpent: 0 },
        quizzes: { completed: 0, total: 0, averageScore: 0 },
        assignments: { completed: 0, total: 0, averageScore: 0 }
      };

      let totalVideoScore = 0;
      let totalQuizScore = 0;
      let totalAssignmentScore = 0;
      let videoCount = 0;
      let quizCount = 0;
      let assignmentCount = 0;

      allLessonProgress.forEach(lesson => {
        Object.values(lesson.contentProgress || {}).forEach(content => {
          switch (content.type) {
            case 'video':
              contentStats.videos.total++;
              if (content.completed) contentStats.videos.completed++;
              contentStats.videos.timeSpent += content.timeSpent || 0;
              break;
            case 'reading':
              contentStats.readings.total++;
              if (content.completed) contentStats.readings.completed++;
              contentStats.readings.timeSpent += content.timeSpent || 0;
              break;
            case 'quiz':
              contentStats.quizzes.total++;
              if (content.completed) {
                contentStats.quizzes.completed++;
                if (content.score !== undefined) {
                  totalQuizScore += content.score;
                  quizCount++;
                }
              }
              break;
            case 'assignment':
              contentStats.assignments.total++;
              if (content.completed) {
                contentStats.assignments.completed++;
                if (content.score !== undefined) {
                  totalAssignmentScore += content.score;
                  assignmentCount++;
                }
              }
              break;
          }
        });
      });

      contentStats.quizzes.averageScore = quizCount > 0 ? totalQuizScore / quizCount : 0;
      contentStats.assignments.averageScore = assignmentCount > 0 ? totalAssignmentScore / assignmentCount : 0;

      setContentTypeStats(contentStats);
      setProgressStats({
        ...stats,
        lastAccessed: courseProgress?.lastAccessed || new Date().toISOString()
      });

      // Generate recent activity
      const activity = allLessonProgress
        .filter(lesson => lesson.lastAccessed)
        .sort((a, b) => new Date(b.lastAccessed).getTime() - new Date(a.lastAccessed).getTime())
        .slice(0, 5)
        .map(lesson => ({
          type: 'lesson',
          title: lesson.lessonSlug,
          status: lesson.completionStatus,
          progress: lesson.progressPercentage,
          lastAccessed: lesson.lastAccessed,
          timeSpent: lesson.timeSpent
        }));

      setRecentActivity(activity);
    }
  }, [allLessonProgress, courseProgress, getProgressStats]);

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading progress data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Error Loading Progress</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Course Progress</h1>
          <p className="text-muted-foreground mt-2">
            Track your learning journey and completion status
          </p>
        </div>
        <Button variant="outline" size="sm">
          <FileText className="h-4 w-4 mr-2" />
          Export Progress
        </Button>
      </div>

      {/* Overall Progress Overview */}
      {progressStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progressStats.completionRate}%</div>
              <Progress value={progressStats.completionRate} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-2">
                {progressStats.completedLessons} of {progressStats.totalLessons} lessons completed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Time Spent</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatDuration(progressStats.totalTimeSpent)}</div>
              <p className="text-xs text-muted-foreground mt-2">
                Total learning time
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Score</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Math.round(progressStats.averageScore)}%</div>
              <p className="text-xs text-muted-foreground mt-2">
                Across all assessments
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Last Accessed</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatDate(progressStats.lastAccessed)}</div>
              <p className="text-xs text-muted-foreground mt-2">
                Most recent activity
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Detailed Progress Tabs */}
      <Tabs defaultValue="lessons" className="space-y-4">
        <TabsList>
          <TabsTrigger value="lessons">Lessons</TabsTrigger>
          <TabsTrigger value="content">Content Types</TabsTrigger>
          <TabsTrigger value="activity">Recent Activity</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Lessons Progress */}
        <TabsContent value="lessons" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Lesson Progress</CardTitle>
              <CardDescription>
                Detailed progress for each lesson in the course
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {allLessonProgress.map((lesson, index) => (
                  <div key={lesson.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        {lesson.completionStatus === 'completed' ? (
                          <CheckCircle className="h-6 w-6 text-green-500" />
                        ) : lesson.completionStatus === 'in_progress' ? (
                          <PlayCircle className="h-6 w-6 text-blue-500" />
                        ) : (
                          <BookOpen className="h-6 w-6 text-gray-400" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium">{lesson.lessonSlug}</h3>
                        <p className="text-sm text-muted-foreground">
                          {lesson.timeSpent > 0 ? formatDuration(lesson.timeSpent) : 'Not started'}
                          {lesson.score !== undefined && ` • Score: ${lesson.score}%`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="text-sm font-medium">{lesson.progressPercentage}%</div>
                        <Progress value={lesson.progressPercentage} className="w-24 h-2" />
                      </div>
                      <Badge variant={
                        lesson.completionStatus === 'completed' ? 'default' :
                        lesson.completionStatus === 'in_progress' ? 'secondary' : 'outline'
                      }>
                        {lesson.completionStatus.replace('_', ' ')}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Content Types Progress */}
        <TabsContent value="content" className="space-y-4">
          {contentTypeStats && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Video className="h-5 w-5 mr-2" />
                    Video Content
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Completed</span>
                      <span>{contentTypeStats.videos.completed}/{contentTypeStats.videos.total}</span>
                    </div>
                    <Progress 
                      value={contentTypeStats.videos.total > 0 ? (contentTypeStats.videos.completed / contentTypeStats.videos.total) * 100 : 0} 
                    />
                    <p className="text-sm text-muted-foreground">
                      Time spent: {formatDuration(contentTypeStats.videos.timeSpent)}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BookMarked className="h-5 w-5 mr-2" />
                    Reading Content
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Completed</span>
                      <span>{contentTypeStats.readings.completed}/{contentTypeStats.readings.total}</span>
                    </div>
                    <Progress 
                      value={contentTypeStats.readings.total > 0 ? (contentTypeStats.readings.completed / contentTypeStats.readings.total) * 100 : 0} 
                    />
                    <p className="text-sm text-muted-foreground">
                      Time spent: {formatDuration(contentTypeStats.readings.timeSpent)}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileText className="h-5 w-5 mr-2" />
                    Quizzes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Completed</span>
                      <span>{contentTypeStats.quizzes.completed}/{contentTypeStats.quizzes.total}</span>
                    </div>
                    <Progress 
                      value={contentTypeStats.quizzes.total > 0 ? (contentTypeStats.quizzes.completed / contentTypeStats.quizzes.total) * 100 : 0} 
                    />
                    <p className="text-sm text-muted-foreground">
                      Average score: {Math.round(contentTypeStats.quizzes.averageScore)}%
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Award className="h-5 w-5 mr-2" />
                    Assignments
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Completed</span>
                      <span>{contentTypeStats.assignments.completed}/{contentTypeStats.assignments.total}</span>
                    </div>
                    <Progress 
                      value={contentTypeStats.assignments.total > 0 ? (contentTypeStats.assignments.completed / contentTypeStats.assignments.total) * 100 : 0} 
                    />
                    <p className="text-sm text-muted-foreground">
                      Average score: {Math.round(contentTypeStats.assignments.averageScore)}%
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* Recent Activity */}
        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>
                Your recent learning activities and progress updates
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.length > 0 ? (
                  recentActivity.map((activity, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                          {activity.status === 'completed' ? (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          ) : (
                            <PlayCircle className="h-5 w-5 text-blue-500" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{activity.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {activity.timeSpent > 0 ? formatDuration(activity.timeSpent) : 'Started'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant={
                          activity.status === 'completed' ? 'default' : 'secondary'
                        }>
                          {activity.status.replace('_', ' ')}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDate(activity.lastAccessed)}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-center py-8">
                    No recent activity found. Start learning to see your progress here!
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics */}
        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                Learning Analytics
              </CardTitle>
              <CardDescription>
                Insights into your learning patterns and performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-3">Learning Pace</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Lessons per week</span>
                      <span>2.3</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Average time per lesson</span>
                      <span>45 min</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Completion rate</span>
                      <span>{progressStats?.completionRate}%</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-3">Performance Trends</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Quiz average</span>
                      <span>{contentTypeStats ? Math.round(contentTypeStats.quizzes.averageScore) : 0}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Assignment average</span>
                      <span>{contentTypeStats ? Math.round(contentTypeStats.assignments.averageScore) : 0}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Overall progress</span>
                      <span>{progressStats?.completionRate}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
