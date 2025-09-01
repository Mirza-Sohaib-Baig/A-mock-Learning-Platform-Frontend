"use client";

import { Header } from "@/app/(dashboard)/_components/header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useCourseById } from "@/hooks/use-courses";
import { format } from "date-fns";
import {
    AlertCircle,
    ArrowLeft,
    BookOpen,
    Calendar,
    Clock,
    Github,
    Globe,
    Loader2,
    MessageSquare,
    User,
    Users
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";

export default function CourseDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;

  const { course, loading, error } = useCourseById(courseId);

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return "-";
    try {
      return format(new Date(dateString), "MMM dd, yyyy");
    } catch {
      return "-";
    }
  };

  const formatDateTime = (dateString: string | undefined) => {
    if (!dateString) return "-";
    try {
      return format(new Date(dateString), "MMM dd, yyyy 'at' h:mm a");
    } catch {
      return "-";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading course details...</p>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Course</h3>
          <p className="text-gray-600 mb-4">
            {error ? "Failed to load course details. Please try again." : "Course not found."}
          </p>
          <Button onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Header>
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Courses
          </Button>
          <div>
            <h5 className="font-semibold text-base text-black">Course Details</h5>
          </div>
        </div>
      </Header>
      <div className="p-6 bg-gray-50">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Course Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-blue-600" />
                  Course Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-32 h-20 bg-blue-100 rounded-lg flex items-center justify-center overflow-hidden">
                    {course.imageUrl ? (
                      <img src={course.imageUrl} alt={course.title} className="w-full h-full object-cover" />
                    ) : (
                      <BookOpen className="h-10 w-10 text-blue-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900">{course.title}</h3>
                    {course.description && (
                      <p className="text-gray-600 mt-1">{course.description}</p>
                    )}
                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                      {course.level && (
                        <Badge variant="outline" className="text-xs">
                          {course.level}
                        </Badge>
                      )}
                      {course.language && (
                        <Badge variant="outline" className="text-xs">
                          {course.language}
                        </Badge>
                      )}
                      {course.deliveryMode && (
                        <Badge variant="outline" className="text-xs">
                          {course.deliveryMode}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Course Details */}
            <Card>
              <CardHeader>
                <CardTitle>Course Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {course.duration && (
                    <div className="flex items-center gap-3">
                      <Clock className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Duration</p>
                        <p className="text-gray-900">{course.duration} hours</p>
                      </div>
                    </div>
                  )}
                  
                  {course.instructor && (
                    <div className="flex items-center gap-3">
                      <User className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Instructor</p>
                        <p className="text-gray-900">
                          {course.instructor.firstName} {course.instructor.lastName}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <Users className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Enrolled Users</p>
                      <p className="text-gray-900">{course.enrolledStudentsCount || course.enrolledUsers || 0}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <MessageSquare className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Pending Comments</p>
                      <p className="text-gray-900">{course.pendingComments || 0}</p>
                    </div>
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-3">
                  {course.bucketUrl && (
                    <div className="flex items-center gap-3">
                      <Globe className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Bucket URL</p>
                        <a href={course.bucketUrl} target="_blank" rel="noopener noreferrer" 
                           className="text-blue-600 hover:underline break-all">
                          {course.bucketUrl}
                        </a>
                      </div>
                    </div>
                  )}
                  
                  {course.githubRepoUrl && (
                    <div className="flex items-center gap-3">
                      <Github className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">GitHub Repository</p>
                        <a href={course.githubRepoUrl} target="_blank" rel="noopener noreferrer" 
                           className="text-blue-600 hover:underline break-all">
                          {course.githubRepoUrl}
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* System Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">System Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Created</p>
                    <p className="text-gray-900">{formatDate(course.dateCreated)}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Last Updated</p>
                    <p className="text-gray-900">{formatDateTime(course.updatedAt)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}