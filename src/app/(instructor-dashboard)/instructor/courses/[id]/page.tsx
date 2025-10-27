"use client";

import { InstructorHeader } from "@/app/(instructor-dashboard)/_components/instructor-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCourseById, useCourseOutline, useCourseProgress } from "@/hooks/use-instructor-courses";
import { ArrowLeft, BookOpen, Calendar, Clock, Users } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function InstructorCourseDetails() {
  const params = useParams();
  const courseId = params.id as string;

  const { data: courseResponse, isLoading: courseLoading } = useCourseById(courseId);
  const { data: outlineResponse, isLoading: outlineLoading } = useCourseOutline(courseId);
  const { data: progressResponse, isLoading: progressLoading } = useCourseProgress(courseId);

  const course = courseResponse?.data;
  const outline = outlineResponse?.data;
  const progress = progressResponse?.data;

  if (courseLoading) {
    return (
      <>
        <InstructorHeader>
          <div>
            <h5 className="font-semibold text-base text-black">Loading Course...</h5>
          </div>
        </InstructorHeader>
        <div className="p-6 bg-gray-50">
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Loading course details...</div>
          </div>
        </div>
      </>
    );
  }

  if (!course) {
    return (
      <>
        <InstructorHeader>
          <div>
            <h5 className="font-semibold text-base text-black">Course Not Found</h5>
          </div>
        </InstructorHeader>
        <div className="p-6 bg-gray-50">
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Course not found</div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <InstructorHeader>
        <div className="flex items-center gap-4">
          <Link href="/instructor/courses">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Courses
            </Button>
          </Link>
          <div>
            <h5 className="font-semibold text-base text-black">{course.title}</h5>
            <p className="text-sm text-gray-600">Course Details & Management</p>
          </div>
        </div>
      </InstructorHeader>

      <div className="p-6 bg-gray-50">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Course Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Course Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold">{course.title}</h3>
                  <p className="text-gray-600 mt-2">{course.description}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">{course.level || "N/A"}</Badge>
                  <Badge variant="secondary">{course.language || "N/A"}</Badge>
                  <Badge variant="secondary">{course.deliveryMode || "N/A"}</Badge>
                  {course.isInstructorLed && (
                    <Badge variant="default">Instructor Led</Badge>
                  )}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                  <div className="text-center">
                    <Clock className="h-6 w-6 mx-auto text-blue-600" />
                    <p className="text-sm text-gray-600 mt-1">Duration</p>
                    <p className="font-semibold">{course.duration ? `${course.duration} min` : "N/A"}</p>
                  </div>
                  <div className="text-center">
                    <Users className="h-6 w-6 mx-auto text-green-600" />
                    <p className="text-sm text-gray-600 mt-1">Enrollment</p>
                    <p className="font-semibold">{course.enrollmentCount || course.enrolledUsers || 0}</p>
                  </div>
                  <div className="text-center">
                    <Calendar className="h-6 w-6 mx-auto text-purple-600" />
                    <p className="text-sm text-gray-600 mt-1">Created</p>
                    <p className="font-semibold">
                      {course.createdAt 
                        ? new Date(course.createdAt).toLocaleDateString()
                        : course.dateCreated 
                        ? new Date(course.dateCreated).toLocaleDateString()
                        : "N/A"
                      }
                    </p>
                  </div>
                  <div className="text-center">
                    <BookOpen className="h-6 w-6 mx-auto text-orange-600" />
                    <p className="text-sm text-gray-600 mt-1">Modules</p>
                    <p className="font-semibold">{outline?.outline?.modules?.length || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Course Content Tabs */}
            <Tabs defaultValue="outline" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="outline">Course Outline</TabsTrigger>
                <TabsTrigger value="progress">Student Progress</TabsTrigger>
                <TabsTrigger value="students">Enrolled Students</TabsTrigger>
              </TabsList>

              <TabsContent value="outline" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Course Structure</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {outlineLoading ? (
                      <div className="text-center py-4">Loading outline...</div>
                    ) : outline?.outline?.modules?.length ? (
                      <div className="space-y-4">
                        {outline.outline.modules.map((module, index) => (
                          <div key={index} className="border rounded-lg p-4">
                            <h4 className="font-semibold mb-2">
                              Module {module.order}: {module.title}
                            </h4>
                            <div className="space-y-2 ml-4">
                              {module.lessons?.map((lesson, lessonIndex) => (
                                <div key={lessonIndex} className="flex items-center gap-2">
                                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                  <span className="text-sm">
                                    Lesson {lesson.order}: {lesson.title}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-4 text-gray-500">
                        No course outline available
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="progress" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Overall Progress</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {progressLoading ? (
                      <div className="text-center py-4">Loading progress...</div>
                    ) : progress ? (
                      <div className="space-y-4">
                        <div className="text-center">
                          <div className="text-3xl font-bold text-blue-600">
                            {progress.progressPercentage}%
                          </div>
                          <p className="text-gray-600">Overall Progress</p>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Modules Completed</span>
                              <span>{progress.completedModules}/{progress.totalModules}</span>
                            </div>
                            <Progress 
                              value={(progress.completedModules / progress.totalModules) * 100} 
                              className="h-2"
                            />
                          </div>
                          
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Lessons Completed</span>
                              <span>{progress.completedLessons}/{progress.totalLessons}</span>
                            </div>
                            <Progress 
                              value={(progress.completedLessons / progress.totalLessons) * 100} 
                              className="h-2"
                            />
                          </div>
                        </div>

                        {progress.moduleProgress?.length > 0 && (
                          <div className="mt-6">
                            <h4 className="font-semibold mb-3">Module Progress</h4>
                            <div className="space-y-2">
                              {progress.moduleProgress.map((module, index) => (
                                <div key={index} className="border rounded p-3">
                                  <div className="flex justify-between items-center mb-2">
                                    <span className="font-medium">{module.moduleTitle}</span>
                                    <span className="text-sm text-gray-600">
                                      {module.completedLessons}/{module.totalLessons} lessons
                                    </span>
                                  </div>
                                  <Progress value={module.progressPercentage} className="h-2" />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-4 text-gray-500">
                        No progress data available
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="students" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Enrolled Students</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {course.enrolledStudents?.length ? (
                      <div className="space-y-3">
                        {course.enrolledStudents.map((student, index) => (
                          <div key={index} className="flex items-center justify-between border rounded p-3">
                            <div>
                              <p className="font-medium">{student.firstName} {student.lastName}</p>
                              <p className="text-sm text-gray-600">{student.email}</p>
                              <p className="text-xs text-gray-500">
                                Enrolled: {new Date(student.enrollmentDate).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-medium">{student.progressPercentage}%</div>
                              <Progress value={student.progressPercentage} className="w-20 h-2" />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-4 text-gray-500">
                        No enrolled students
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full" variant="outline">
                  Edit Course
                </Button>
                <Button className="w-full" variant="outline">
                  Add Content
                </Button>
                <Button className="w-full" variant="outline">
                  View Analytics
                </Button>
                <Button className="w-full" variant="outline">
                  Export Data
                </Button>
              </CardContent>
            </Card>

            {/* Course Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Course Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Students</span>
                  <span className="font-semibold">{course.enrollmentCount || course.enrolledUsers || 0}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-gray-600">Completion Rate</span>
                  <span className="font-semibold">
                    {progress ? `${progress.progressPercentage}%` : "N/A"}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-gray-600">Last Updated</span>
                  <span className="font-semibold">
                    {course.updatedAt 
                      ? new Date(course.updatedAt).toLocaleDateString()
                      : "N/A"
                    }
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}

