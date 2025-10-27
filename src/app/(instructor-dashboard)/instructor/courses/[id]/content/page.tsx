"use client";

import { InstructorHeader } from "@/app/(instructor-dashboard)/_components/instructor-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useCourseById } from "@/hooks/use-courses";
import { getFile } from "@/services/digital-ocean-api";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Brain,
  ChevronDown,
  Clock,
  Edit3,
  FileText,
  FolderOpen,
  Globe,
  Play,
  Plus,
  Users,
  Pencil,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { use, useState } from "react";

interface CourseDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function CourseDetailsPage({ params }: CourseDetailsPageProps) {
  const router = useRouter();
  const resolvedParams = use(params);
  const { course, loading, error } = useCourseById(resolvedParams.id);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(
    new Set()
  );
  const [expandedContent, setExpandedContent] = useState<Set<string>>(
    new Set()
  );
  const [contentData, setContentData] = useState<Record<string, any>>({});
  const [loadingContent, setLoadingContent] = useState<Set<string>>(new Set());

  const toggleModule = (moduleSlug: string) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(moduleSlug)) {
      newExpanded.delete(moduleSlug);
    } else {
      newExpanded.add(moduleSlug);
    }
    setExpandedModules(newExpanded);
  };

  const toggleContent = async (contentPath: string) => {
    const newExpanded = new Set(expandedContent);
    if (newExpanded.has(contentPath)) {
      newExpanded.delete(contentPath);
    } else {
      newExpanded.add(contentPath);
      // Set loading state immediately when expanding
      setLoadingContent((prev) => new Set(prev).add(contentPath));
      // Fetch content when expanding
      await fetchContent(contentPath);
    }
    setExpandedContent(newExpanded);
  };

  const fetchContent = async (contentPath: string) => {
    if (contentData[contentPath] || loadingContent.has(contentPath)) return;

    setLoadingContent((prev) => new Set(prev).add(contentPath));

    try {
      if (!course?.courseId) {
        console.error("No course ID available");
        return;
      }

      // Use the proper Digital Ocean API service like in lesson editor
      const response = await getFile(course.courseId, contentPath);

      if (response.code === 200 && response.data) {
        const content = response.data.content;
        const contentType = response.data.contentType;

        let parsedContent = content;

        // Parse content based on type and file extension
        if (
          contentType === "application/json" ||
          contentPath.endsWith(".json")
        ) {
          try {
            parsedContent = JSON.parse(content);
          } catch (e) {
            console.error("Failed to parse JSON content:", e);
            parsedContent = content;
          }
        }

        // Handle HTML content that might contain JSON
        if (contentType === "text/html" && typeof content === "string") {
          try {
            // Check if HTML content contains JSON
            if (
              content.trim().startsWith("{") ||
              content.trim().startsWith("[")
            ) {
              parsedContent = JSON.parse(content);
            }
          } catch (e) {
            // If parsing fails, keep as HTML
            parsedContent = content;
          }
        }

        setContentData((prev) => ({
          ...prev,
          [contentPath]: parsedContent,
        }));
      } else {
        throw new Error("Failed to fetch content from API");
      }
    } catch (error) {
      console.error("Error fetching content:", error);
      setContentData((prev) => ({
        ...prev,
        [contentPath]: { error: "Failed to load content" },
      }));
    } finally {
      setLoadingContent((prev) => {
        const newSet = new Set(prev);
        newSet.delete(contentPath);
        return newSet;
      });
    }
  };

  const expandAllContent = () => {
    if (!course) return;
    const allContentPaths = new Set<string>();
    course.manifest?.modules?.forEach((module: any) => {
      module.lessons?.forEach((lesson: any) => {
        lesson.files?.forEach((file: any) => {
          allContentPaths.add(file.path);
        });
      });
    });
    setExpandedContent(allContentPaths);
  };

  const collapseAllContent = () => {
    setExpandedContent(new Set());
  };

  const getContentTypeIcon = (type: string) => {
    switch (type) {
      case "lecture":
        return <FileText className="h-4 w-4 text-blue-500" />;
      case "video":
        return <Play className="h-4 w-4 text-green-500" />;
      case "quiz":
        return <Brain className="h-4 w-4 text-purple-500" />;
      case "assignment":
        return <Edit3 className="h-4 w-4 text-orange-500" />;
      default:
        return <FileText className="h-4 w-4 text-gray-500" />;
    }
  };

  const getContentTypeLabel = (type: string) => {
    switch (type) {
      case "lecture":
        return "Lecture";
      case "video":
        return "Video";
      case "quiz":
        return "Quiz";
      case "assignment":
        return "Assignment";
      default:
        return type.charAt(0).toUpperCase() + type.slice(1);
    }
  };

  const getContentTypeColor = (type: string) => {
    switch (type) {
      case "lecture":
        return "bg-blue-100 text-blue-800";
      case "video":
        return "bg-green-100 text-green-800";
      case "quiz":
        return "bg-purple-100 text-purple-800";
      case "assignment":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleEditContent = (file: any) => {
    // Navigate to lesson editor with specific file selected
    router.push(`/lesson-editor/${course.courseId}?file=${encodeURIComponent(file.path)}`);
  };

  const handleEditModule = (moduleSlug: string) => {
    // Navigate to lesson editor with module context
    router.push(`/lesson-editor/${course.courseId}?module=${moduleSlug}`);
  };

  const handleEditLesson = (moduleSlug: string, lessonSlug: string) => {
    // Navigate to lesson editor with lesson context
    router.push(`/lesson-editor/${course.courseId}?module=${moduleSlug}&lesson=${lessonSlug}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <InstructorHeader>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
          </div>
        </InstructorHeader>
        <div className="p-6">
          <div className="max-w-7xl mx-auto">
            <div className="space-y-6">
              <div className="h-8 w-64 bg-gray-200 rounded animate-pulse" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-32 bg-gray-200 rounded animate-pulse"
                  />
                ))}
              </div>
              <div className="h-96 bg-gray-200 rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-gray-50">
        <InstructorHeader>
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </InstructorHeader>
        <div className="p-6">
          <div className="max-w-7xl mx-auto text-center py-12">
            <div className="text-red-500 text-lg">
              Course not found or error occurred
            </div>
            <Button onClick={() => router.back()} className="mt-4">
              Go Back
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const totalLessons =
    course.manifest?.modules?.reduce(
      (acc: number, module: any) => acc + (module.lessons?.length || 0),
      0
    ) || 0;

  const totalContent =
    course.manifest?.modules?.reduce(
      (acc: number, module: any) =>
        acc +
        (module.lessons?.reduce(
          (lessonAcc: number, lesson: any) =>
            lessonAcc + (lesson.files?.length || 0),
          0
        ) || 0),
      0
    ) || 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <InstructorHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Courses
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <h1 className="text-xl font-semibold text-gray-900">
              Course Content
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => router.push(`/lesson-editor/${course.courseId}`)}
              className="flex items-center gap-2"
            >
              <Edit3 className="h-4 w-4" />
              Edit Content
            </Button>
            <Button 
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => router.push(`/lesson-editor/${course.courseId}`)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Module
            </Button>
          </div>
        </div>
      </InstructorHeader>

      <div className="p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Course Header */}
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-3xl font-bold text-gray-900">
                      {course.title}
                    </h1>
                    <Badge variant="outline" className="text-sm">
                      {course.level || "Not Set"}
                    </Badge>
                  </div>
                  <p className="text-lg text-gray-600 mb-4">
                    {course.description || "No description available"}
                  </p>
                  <div className="flex items-center gap-6 text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      {course.duration
                        ? `${course.duration} hours`
                        : "Duration not set"}
                    </div>
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      {course.language || "Language not set"}
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      {course.instructor
                        ? `${course.instructor.firstName} ${course.instructor.lastName}`
                        : "No instructor assigned"}
                    </div>
                  </div>
                </div>
                {course.imageUrl && (
                  <div className="flex-shrink-0">
                    <img
                      src={course.imageUrl}
                      alt={course.title}
                      className="w-32 h-20 object-cover rounded-lg border border-gray-200"
                    />
                  </div>
                )}
              </div>
            </CardHeader>
          </Card>

          {/* Course Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="border-0 shadow-sm bg-white">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <FolderOpen className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {course.manifest?.modules?.length || 0}
                    </p>
                    <p className="text-sm text-gray-500">Modules</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm bg-white">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <BookOpen className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {totalLessons}
                    </p>
                    <p className="text-sm text-gray-500">Lessons</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm bg-white">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-purple-100 rounded-lg">
                    <FileText className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {totalContent}
                    </p>
                    <p className="text-sm text-gray-500">Content Items</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm bg-white">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-orange-100 rounded-lg">
                    <Award className="h-6 w-6 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {course.deliveryMode || "Not Set"}
                    </p>
                    <p className="text-sm text-gray-500">Delivery Mode</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Course Content Structure */}
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-blue-600" />
                    Course Content Structure
                  </CardTitle>
                  <CardDescription>
                    Complete breakdown of modules, lessons, and content items
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={expandAllContent}
                    className="text-xs"
                  >
                    <ChevronDown className="h-3 w-3 mr-1" />
                    Expand All
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={collapseAllContent}
                    className="text-xs"
                  >
                    <ChevronDown className="h-3 w-3 mr-1 rotate-180" />
                    Collapse All
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {!course.manifest?.modules ||
              course.manifest.modules.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <FolderOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-lg font-medium">No modules created yet</p>
                  <p className="text-sm">
                    Start building your course by adding modules and lessons
                  </p>
                  <Button
                    onClick={() =>
                      router.push(`/lesson-editor/${course.courseId}`)
                    }
                    className="mt-4"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Module
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {course.manifest.modules.map(
                    (courseModule: any, moduleIndex: number) => (
                      <div
                        key={courseModule.slug}
                        className="border border-gray-200 rounded-lg overflow-hidden"
                      >
                        <div
                          className="bg-gray-50 px-4 py-3 cursor-pointer hover:bg-gray-100 transition-colors"
                          onClick={() => toggleModule(courseModule.slug)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <FolderOpen className="h-5 w-5 text-blue-600" />
                              <div>
                                <h3 className="font-semibold text-gray-900">
                                  Module {courseModule.order}: {courseModule.title}
                                </h3>
                                <p className="text-sm text-gray-500">
                                  {courseModule.lessons?.length || 0} lessons
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEditModule(courseModule.slug);
                                }}
                                className="h-8 w-8 p-0 hover:bg-blue-100"
                              >
                                <Pencil className="h-3 w-3 text-blue-600" />
                              </Button>
                              <Badge variant="outline" className="text-xs">
                                {courseModule.lessons?.reduce(
                                  (acc: number, lesson: any) =>
                                    acc + (lesson.files?.length || 0),
                                  0
                                ) || 0}{" "}
                                items
                              </Badge>
                              <ChevronDown
                                className={`h-4 w-4 text-gray-500 transition-transform ${
                                  expandedModules.has(courseModule.slug)
                                    ? "rotate-180"
                                    : ""
                                }`}
                              />
                            </div>
                          </div>
                        </div>

                        {expandedModules.has(courseModule.slug) && (
                          <div className="border-t border-gray-200 bg-white">
                            {!courseModule.lessons || courseModule.lessons.length === 0 ? (
                              <div className="px-4 py-6 text-center text-gray-500">
                                <p>No lessons in this module</p>
                              </div>
                            ) : (
                              <div className="divide-y divide-gray-100">
                                {courseModule.lessons.map(
                                  (lesson: any, lessonIndex: number) => (
                                    <div
                                      key={lesson.slug}
                                      className="px-4 py-3"
                                    >
                                      <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                          <BookOpen className="h-4 w-4 text-green-600" />
                                          <h4 className="font-medium text-gray-900">
                                            Lesson {lesson.order}:{" "}
                                            {lesson.title}
                                          </h4>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleEditLesson(courseModule.slug, lesson.slug)}
                                            className="h-6 w-6 p-0 hover:bg-green-100"
                                          >
                                            <Pencil className="h-3 w-3 text-green-600" />
                                          </Button>
                                          <Badge
                                            variant="outline"
                                            className="text-xs"
                                          >
                                            {lesson.files?.length || 0} items
                                          </Badge>
                                        </div>
                                      </div>

                                      {lesson.files &&
                                        lesson.files.length > 0 && (
                                          <div className="ml-6 space-y-2">
                                            {lesson.files.map(
                                              (
                                                file: any,
                                                fileIndex: number
                                              ) => (
                                                <div
                                                  key={file.path}
                                                  className="border border-gray-100 rounded-lg overflow-hidden"
                                                >
                                                  <div
                                                    className="px-3 py-2 cursor-pointer hover:bg-gray-50 transition-colors flex items-center justify-between"
                                                    onClick={() =>
                                                      toggleContent(file.path)
                                                    }
                                                  >
                                                    <div className="flex items-center gap-2">
                                                      {getContentTypeIcon(
                                                        file.type
                                                      )}
                                                      <span className="text-gray-700 font-medium">
                                                        {file.title}
                                                      </span>
                                                      <Badge
                                                        variant="secondary"
                                                        className={`text-xs ${getContentTypeColor(
                                                          file.type
                                                        )}`}
                                                      >
                                                        {getContentTypeLabel(
                                                          file.type
                                                        )}
                                                      </Badge>
                                                      {file.type ===
                                                        "video" && (
                                                        <Badge
                                                          variant="outline"
                                                          className="text-xs"
                                                        >
                                                          {file.meta?.duration_sec
                                                            ? `${Math.floor(
                                                                file.meta.duration_sec / 60
                                                              )}:${(
                                                                file.meta.duration_sec % 60
                                                              )
                                                                .toString()
                                                                .padStart(2, "0")}`
                                                            : "Duration unknown"}
                                                        </Badge>
                                                      )}
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                      <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={(e) => {
                                                          e.stopPropagation();
                                                          handleEditContent(file);
                                                        }}
                                                        className="h-6 w-6 p-0 hover:bg-blue-100"
                                                      >
                                                        <Pencil className="h-3 w-3 text-blue-600" />
                                                      </Button>
                                                      <ChevronDown
                                                        className={`h-3 w-3 text-gray-400 transition-transform ${
                                                          expandedContent.has(
                                                            file.path
                                                          )
                                                            ? "rotate-180"
                                                            : ""
                                                        }`}
                                                      />
                                                    </div>
                                                  </div>

                                                  {expandedContent.has(
                                                    file.path
                                                  ) && (
                                                    <div className="border-t border-gray-100 bg-gray-50 p-4">
                                                      {loadingContent.has(
                                                        file.path
                                                      ) ? (
                                                        <div className="flex items-center justify-center py-8">
                                                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                                                          <span className="ml-2 text-sm text-gray-500">
                                                            Loading content...
                                                          </span>
                                                        </div>
                                                      ) : contentData[
                                                        file.path
                                                      ]?.error ? (
                                                        <div className="text-center py-4 text-red-500">
                                                          <p className="text-sm">
                                                            {contentData[file.path].error}
                                                          </p>
                                                        </div>
                                                      ) : (
                                                        <div className="prose prose-sm max-w-none">
                                                          <div
                                                            className="text-sm text-gray-700 leading-relaxed"
                                                            dangerouslySetInnerHTML={{
                                                              __html:
                                                                typeof contentData[
                                                                  file.path
                                                                ] === "string"
                                                                  ? contentData[
                                                                      file.path
                                                                    ]
                                                                  : JSON.stringify(
                                                                      contentData[
                                                                        file.path
                                                                      ],
                                                                      null,
                                                                      2
                                                                    ),
                                                            }}
                                                          />
                                                        </div>
                                                      )}
                                                    </div>
                                                  )}
                                                </div>
                                              )
                                            )}
                                          </div>
                                        )}
                                    </div>
                                  )
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
