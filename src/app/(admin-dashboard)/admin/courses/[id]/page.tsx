"use client";

import { Header } from "@/app/(dashboard)/_components/header";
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
} from "lucide-react";
import { useRouter } from "next/navigation";
import { use, useState } from "react";

interface CourseDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

// Helper function to decode HTML entities and ensure proper HTML rendering
const decodeHtmlContent = (html: string | null | undefined): string => {
  if (!html) return '';
  
  // If running in browser, use DOM to decode HTML entities
  if (typeof window !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.innerHTML = html;
    let decoded = textarea.value;
    
    // Check if content is double-encoded and decode again if needed
    let previousDecoded = decoded;
    let iterations = 0;
    while ((decoded.includes('&lt;') || decoded.includes('&gt;') || decoded.includes('&amp;')) && iterations < 3) {
      textarea.innerHTML = decoded;
      decoded = textarea.value;
      if (decoded === previousDecoded) break; // No change, stop
      previousDecoded = decoded;
      iterations++;
    }
    
    return decoded;
  }
  
  // Fallback for SSR: decode common HTML entities
  let decoded = html;
  decoded = decoded.replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  decoded = decoded.replace(/&amp;/g, '&');
  decoded = decoded.replace(/&quot;/g, '"');
  decoded = decoded.replace(/&#39;/g, "'");
  decoded = decoded.replace(/&nbsp;/g, ' ');
  decoded = decoded.replace(/&#x27;/g, "'");
  decoded = decoded.replace(/&#x2F;/g, '/');
  
  return decoded;
};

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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
          </div>
        </Header>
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
        <Header>
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Header>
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
      <Header>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Courses
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <h1 className="text-xl font-semibold text-gray-900 mr-4">
              Course Details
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
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Module
            </Button>
          </div>
        </div>
      </Header>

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
                        className="border border-gray-200 rounded-lg"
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
                                      style={{ overflow: 'visible', maxHeight: 'none' }}
                                    >
                                      <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                          <BookOpen className="h-4 w-4 text-green-600" />
                                          <h4 className="font-medium text-gray-900">
                                            Lesson {lesson.order}:{" "}
                                            {lesson.title}
                                          </h4>
                                        </div>
                                        <Badge
                                          variant="outline"
                                          className="text-xs"
                                        >
                                          {lesson.files?.length || 0} items
                                        </Badge>
                                      </div>

                                      {lesson.files &&
                                        lesson.files.length > 0 && (
                                          <div className="ml-6 space-y-2" style={{ overflow: 'visible', maxHeight: 'none' }}>
                                            {lesson.files.map(
                                              (
                                                file: any,
                                                fileIndex: number
                                              ) => (
                                                <div
                                                  key={file.path}
                                                  className="border border-gray-100 rounded-lg"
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
                                                          Video
                                                        </Badge>
                                                      )}
                                                    </div>
                                                    <ChevronDown
                                                      className={`h-4 w-4 text-gray-500 transition-transform ${
                                                        expandedContent.has(
                                                          file.path
                                                        )
                                                          ? "rotate-180"
                                                          : ""
                                                      }`}
                                                    />
                                                  </div>

                                                  {expandedContent.has(
                                                    file.path
                                                  ) && (
                                                    <div className="border-t border-gray-100 bg-gray-50" style={{ overflow: 'visible', maxHeight: 'none' }}>
                                                      <div className="space-y-2 text-sm" style={{ overflow: 'visible', maxHeight: 'none' }}>
                                                        <div className="flex items-center justify-between">
                                                          <span className="text-gray-600">
                                                            Content Type:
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
                                                        </div>

                                                        <div className="flex items-center justify-between">
                                                          <span className="text-gray-600">
                                                            Order:
                                                          </span>
                                                          <span className="text-gray-900 font-medium">
                                                            {file.order}
                                                          </span>
                                                        </div>

                                                        <div className="flex items-center justify-between">
                                                          <span className="text-gray-600">
                                                            Content Order:
                                                          </span>
                                                          <span className="text-gray-900 font-medium">
                                                            {file.order}
                                                          </span>
                                                        </div>

                                                        {file.type ===
                                                          "video" && (
                                                          <div className="pt-2 border-t border-gray-200">
                                                            <div className="flex items-center gap-2 text-blue-600">
                                                              <Play className="h-4 w-4" />
                                                              <span className="text-sm font-medium">
                                                                Video Content
                                                              </span>
                                                            </div>
                                                            <p className="text-xs text-gray-500 mt-1">
                                                              Click to view or
                                                              edit video content
                                                            </p>
                                                          </div>
                                                        )}

                                                        {file.type ===
                                                          "quiz" && (
                                                          <div className="pt-2 border-t border-gray-200">
                                                            <div className="flex items-center gap-2 text-purple-600">
                                                              <Brain className="h-4 w-4" />
                                                              <span className="text-sm font-medium">
                                                                Quiz Content
                                                              </span>
                                                            </div>
                                                            <p className="text-xs text-gray-500 mt-1">
                                                              Contains quiz
                                                              questions and
                                                              answers
                                                            </p>
                                                          </div>
                                                        )}

                                                        {file.type ===
                                                          "assignment" && (
                                                          <div className="pt-2 border-t border-gray-200">
                                                            <div className="flex items-center gap-2 text-orange-600">
                                                              <Edit3 className="h-4 w-4" />
                                                              <span className="text-sm font-medium">
                                                                Assignment
                                                                Content
                                                              </span>
                                                            </div>
                                                            <p className="text-xs text-gray-500 mt-1">
                                                              Contains
                                                              assignment
                                                              instructions and
                                                              requirements
                                                            </p>
                                                          </div>
                                                        )}

                                                        {file.type ===
                                                          "lecture" && (
                                                          <div className="pt-2 border-t border-gray-200">
                                                            <div className="flex items-center gap-2 text-blue-600">
                                                              <FileText className="h-4 w-4" />
                                                              <span className="text-sm font-medium">
                                                                Lecture Content
                                                              </span>
                                                            </div>
                                                            <p className="text-xs text-gray-500 mt-1">
                                                              Contains lecture
                                                              notes and
                                                              materials
                                                            </p>
                                                          </div>
                                                        )}

                                                        {/* Content Display Section */}
                                                        <div className="pt-3 border-t border-gray-200">
                                                          <div className="mb-3">
                                                            <h5 className="text-sm font-medium text-gray-700 mb-2">
                                                              Content Preview:
                                                            </h5>

                                                            {loadingContent.has(
                                                              file.path
                                                            ) ? (
                                                              <div className="flex items-center justify-center py-4">
                                                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                                                                <span className="ml-2 text-sm text-gray-500">
                                                                  Loading
                                                                  content...
                                                                </span>
                                                              </div>
                                                            ) : contentData[
                                                                file.path
                                                              ] ? (
                                                              <div className="bg-white border border-gray-200 rounded-lg p-3" style={{ maxHeight: 'none', overflow: 'visible' }}>
                                                                {file.type ===
                                                                  "quiz" &&
                                                                typeof contentData[
                                                                  file.path
                                                                ] ===
                                                                  "object" ? (
                                                                  <div className="space-y-2">
                                                                    <div className="text-xs text-gray-500 font-medium">
                                                                      Quiz
                                                                      Content:
                                                                    </div>
                                                                    {contentData[
                                                                      file.path
                                                                    ].content
                                                                      ?.questions ? (
                                                                      contentData[
                                                                        file
                                                                          .path
                                                                      ].content.questions.map(
                                                                        (
                                                                          question: any,
                                                                          qIndex: number
                                                                        ) => (
                                                                          <div
                                                                            key={
                                                                              qIndex
                                                                            }
                                                                            className="border-l-2 border-blue-200 pl-3"
                                                                          >
                                                                            <div className="text-sm font-medium text-gray-800 mb-1">
                                                                              Q
                                                                              {qIndex +
                                                                                1}
                                                                              :{" "}
                                                                              {question.questionText ||
                                                                                question.question ||
                                                                                question.text}
                                                                            </div>
                                                                            {question.options &&
                                                                            typeof question.options ===
                                                                              "object" ? (
                                                                              <div className="space-y-1">
                                                                                {Object.entries(
                                                                                  question.options
                                                                                ).map(
                                                                                  ([
                                                                                    key,
                                                                                    value,
                                                                                  ]: [
                                                                                    string,
                                                                                    any
                                                                                  ]) => (
                                                                                    <div
                                                                                      key={
                                                                                        key
                                                                                      }
                                                                                      className="text-xs text-gray-600 ml-2"
                                                                                    >
                                                                                      {
                                                                                        key
                                                                                      }
                                                                                      .{" "}
                                                                                      {value ||
                                                                                        "No text"}
                                                                                    </div>
                                                                                  )
                                                                                )}
                                                                              </div>
                                                                            ) : question.options &&
                                                                              Array.isArray(
                                                                                question.options
                                                                              ) ? (
                                                                              <div className="space-y-1">
                                                                                {question.options.map(
                                                                                  (
                                                                                    option: any,
                                                                                    oIndex: number
                                                                                  ) => (
                                                                                    <div
                                                                                      key={
                                                                                        oIndex
                                                                                      }
                                                                                      className="text-xs text-gray-600 ml-2"
                                                                                    >
                                                                                      {String.fromCharCode(
                                                                                        65 +
                                                                                          oIndex
                                                                                      )}
                                                                                      .{" "}
                                                                                      {
                                                                                        option
                                                                                      }
                                                                                    </div>
                                                                                  )
                                                                                )}
                                                                              </div>
                                                                            ) : null}
                                                                            <div className="text-xs text-gray-500 mt-1">
                                                                              Type:{" "}
                                                                              {
                                                                                question.questionType
                                                                              }{" "}
                                                                              |
                                                                              Points:{" "}
                                                                              {
                                                                                question.points
                                                                              }
                                                                            </div>
                                                                          </div>
                                                                        )
                                                                      )
                                                                    ) : (
                                                                      <div className="text-xs text-gray-500">
                                                                        No
                                                                        questions
                                                                        found
                                                                      </div>
                                                                    )}
                                                                  </div>
                                                                ) : file.type ===
                                                                    "assignment" &&
                                                                  typeof contentData[
                                                                    file.path
                                                                  ] ===
                                                                    "object" ? (
                                                                  <div className="space-y-2">
                                                                    <div className="text-xs text-gray-500 font-medium">
                                                                      Assignment
                                                                      Details:
                                                                    </div>
                                                                    {contentData[
                                                                      file.path
                                                                    ].content
                                                                      ?.description && (
                                                                      <div className="text-sm font-medium text-gray-800 mb-2">
                                                                        {
                                                                          contentData[
                                                                            file
                                                                              .path
                                                                          ]
                                                                            .content
                                                                            .description
                                                                        }
                                                                      </div>
                                                                    )}
                                                                    {contentData[
                                                                      file.path
                                                                    ].content
                                                                      ?.instructions && (
                                                                      <div className="text-xs text-gray-600 mb-2">
                                                                        {
                                                                          contentData[
                                                                            file
                                                                              .path
                                                                          ]
                                                                            .content
                                                                            .instructions
                                                                        }
                                                                      </div>
                                                                    )}
                                                                    {contentData[
                                                                      file.path
                                                                    ].content
                                                                      ?.requirements &&
                                                                      contentData[
                                                                        file
                                                                          .path
                                                                      ].content
                                                                        .requirements
                                                                        .length >
                                                                        0 && (
                                                                        <div className="space-y-2">
                                                                          <div className="text-xs text-gray-500 font-medium">
                                                                            Requirements:
                                                                          </div>
                                                                          {contentData[
                                                                            file
                                                                              .path
                                                                          ].content.requirements.map(
                                                                            (
                                                                              req: any,
                                                                              reqIndex: number
                                                                            ) => (
                                                                              <div
                                                                                key={
                                                                                  reqIndex
                                                                                }
                                                                                className="border-l-2 border-gray-200 pl-2"
                                                                              >
                                                                                <div className="text-xs font-medium text-gray-700">
                                                                                  {
                                                                                    req.title
                                                                                  }{" "}
                                                                                  (
                                                                                  {
                                                                                    req.type
                                                                                  }
                                                                                  )
                                                                                </div>
                                                                                <div className="text-xs text-gray-600">
                                                                                  {
                                                                                    req.description
                                                                                  }
                                                                                </div>
                                                                                <div className="text-xs text-gray-500">
                                                                                  Required:{" "}
                                                                                  {req.required
                                                                                    ? "Yes"
                                                                                    : "No"}
                                                                                  {req.maxLength &&
                                                                                    ` | Max Length: ${req.maxLength}`}
                                                                                  {req.fileTypes &&
                                                                                    ` | File Types: ${req.fileTypes.join(
                                                                                      ", "
                                                                                    )}`}
                                                                                  {req.maxFileSize &&
                                                                                    ` | Max Size: ${req.maxFileSize}MB`}
                                                                                </div>
                                                                              </div>
                                                                            )
                                                                          )}
                                                                        </div>
                                                                      )}
                                                                    {contentData[
                                                                      file.path
                                                                    ].content
                                                                      ?.settings && (
                                                                      <div className="pt-2 border-t border-gray-200">
                                                                        <div className="text-xs text-gray-500 font-medium mb-1">
                                                                          Settings:
                                                                        </div>
                                                                        <div className="text-xs text-gray-600 space-y-1">
                                                                          {contentData[
                                                                            file
                                                                              .path
                                                                          ]
                                                                            .content
                                                                            .settings
                                                                            .dueDate && (
                                                                            <div>
                                                                              Due
                                                                              Date:{" "}
                                                                              {new Date(
                                                                                contentData[
                                                                                  file.path
                                                                                ].content.settings.dueDate
                                                                              ).toLocaleString()}
                                                                            </div>
                                                                          )}
                                                                          {contentData[
                                                                            file
                                                                              .path
                                                                          ]
                                                                            .content
                                                                            .settings
                                                                            .timeLimit && (
                                                                            <div>
                                                                              Time
                                                                              Limit:{" "}
                                                                              {
                                                                                contentData[
                                                                                  file
                                                                                    .path
                                                                                ]
                                                                                  .content
                                                                                  .settings
                                                                                  .timeLimit
                                                                              }{" "}
                                                                              minutes
                                                                            </div>
                                                                          )}
                                                                          {contentData[
                                                                            file
                                                                              .path
                                                                          ]
                                                                            .content
                                                                            .settings
                                                                            .maxAttempts && (
                                                                            <div>
                                                                              Max
                                                                              Attempts:{" "}
                                                                              {
                                                                                contentData[
                                                                                  file
                                                                                    .path
                                                                                ]
                                                                                  .content
                                                                                  .settings
                                                                                  .maxAttempts
                                                                              }
                                                                            </div>
                                                                          )}
                                                                        </div>
                                                                      </div>
                                                                    )}
                                                                  </div>
                                                                ) : file.type ===
                                                                  "lecture" ? (
                                                                  <>
                                                                    <style dangerouslySetInnerHTML={{ __html: `
                                                                      .course-content-html h1 {
                                                                        font-size: 2.25rem;
                                                                        font-weight: 700;
                                                                        margin-top: 0;
                                                                        margin-bottom: 0.5rem;
                                                                        color: rgb(17 24 39);
                                                                      }
                                                                      .course-content-html h2 {
                                                                        font-size: 1.875rem;
                                                                        font-weight: 600;
                                                                        margin-top: 1.5rem;
                                                                        margin-bottom: 0.5rem;
                                                                        color: rgb(17 24 39);
                                                                      }
                                                                      .course-content-html h3 {
                                                                        font-size: 1.5rem;
                                                                        font-weight: 600;
                                                                        margin-top: 1.25rem;
                                                                        margin-bottom: 0.5rem;
                                                                        color: rgb(17 24 39);
                                                                      }
                                                                      .course-content-html h4 {
                                                                        font-size: 1.25rem;
                                                                        font-weight: 600;
                                                                        margin-top: 1rem;
                                                                        margin-bottom: 0.5rem;
                                                                        color: rgb(17 24 39);
                                                                      }
                                                                      .course-content-html p {
                                                                        margin-top: 1rem;
                                                                        margin-bottom: 1rem;
                                                                        color: rgb(55 65 81);
                                                                        line-height: 1.75;
                                                                      }
                                                                      .course-content-html ul, .course-content-html ol {
                                                                        margin-top: 1rem;
                                                                        margin-bottom: 1rem;
                                                                        padding-left: 1.5rem;
                                                                        color: rgb(55 65 81);
                                                                      }
                                                                      .course-content-html li {
                                                                        margin-top: 0.5rem;
                                                                        margin-bottom: 0.5rem;
                                                                      }
                                                                      .course-content-html blockquote {
                                                                        border-left: 4px solid rgb(59 130 246);
                                                                        padding-left: 1rem;
                                                                        font-style: italic;
                                                                        margin-top: 1rem;
                                                                        margin-bottom: 1rem;
                                                                        color: rgb(55 65 81);
                                                                      }
                                                                      .course-content-html img {
                                                                        max-width: 100%;
                                                                        height: auto;
                                                                        border-radius: 0.5rem;
                                                                        margin-top: 1rem;
                                                                        margin-bottom: 1rem;
                                                                        display: block;
                                                                      }
                                                                      .course-content-html {
                                                                        overflow: visible !important;
                                                                        max-height: none !important;
                                                                        min-height: auto !important;
                                                                        height: auto !important;
                                                                        word-wrap: break-word;
                                                                        overflow-wrap: break-word;
                                                                        display: block !important;
                                                                        width: 100% !important;
                                                                      }
                                                                      .course-content-html * {
                                                                        max-height: none !important;
                                                                        overflow: visible !important;
                                                                      }
                                                                      .course-content-html a {
                                                                        color: rgb(37 99 235);
                                                                        text-decoration: none;
                                                                      }
                                                                      .course-content-html a:hover {
                                                                        text-decoration: underline;
                                                                      }
                                                                      .course-content-html strong {
                                                                        font-weight: 700;
                                                                        color: rgb(17 24 39);
                                                                      }
                                                                      .course-content-html code {
                                                                        background-color: rgb(243 244 246);
                                                                        padding: 0.125rem 0.25rem;
                                                                        border-radius: 0.25rem;
                                                                        font-size: 0.875rem;
                                                                      }
                                                                      .course-content-html pre {
                                                                        background-color: rgb(17 24 39);
                                                                        color: rgb(243 244 246);
                                                                        padding: 1rem;
                                                                        border-radius: 0.5rem;
                                                                        overflow-x: auto;
                                                                        margin-top: 1rem;
                                                                        margin-bottom: 1rem;
                                                                      }
                                                                      .course-content-html table {
                                                                        width: 100%;
                                                                        border-collapse: collapse;
                                                                        margin-top: 1rem;
                                                                        margin-bottom: 1rem;
                                                                      }
                                                                      .course-content-html th, .course-content-html td {
                                                                        border: 1px solid rgb(209 213 219);
                                                                        padding: 0.5rem;
                                                                      }
                                                                      .course-content-html th {
                                                                        background-color: rgb(249 250 251);
                                                                        font-weight: 600;
                                                                      }
                                                                      .course-content-html figure {
                                                                        margin-top: 1rem;
                                                                        margin-bottom: 1rem;
                                                                      }
                                                                    ` }} />
                                                                    <div className="max-w-none w-full px-4 py-3">
                                                                      <div className="text-xs text-gray-500 font-medium mb-2">
                                                                        Lecture
                                                                        Content:
                                                                      </div>
                                                                      <div
                                                                        className="course-content-html text-sm text-gray-700 w-full"
                                                                        style={{ 
                                                                          lineHeight: '1.75',
                                                                          overflow: 'visible',
                                                                          wordWrap: 'break-word',
                                                                          overflowWrap: 'break-word',
                                                                          maxHeight: 'none',
                                                                          minHeight: 'auto'
                                                                        }}
                                                                        dangerouslySetInnerHTML={{
                                                                          __html:
                                                                            typeof contentData[
                                                                              file
                                                                                .path
                                                                            ] ===
                                                                            "string"
                                                                              ? decodeHtmlContent(contentData[
                                                                                  file
                                                                                    .path
                                                                                ])
                                                                              : "Content not available",
                                                                        }}
                                                                      />
                                                                    </div>
                                                                  </>
                                                                ) : file.type ===
                                                                    "video" &&
                                                                  typeof contentData[
                                                                    file.path
                                                                  ] ===
                                                                    "object" ? (
                                                                  <div className="space-y-4">
                                                                    <div className="text-xs text-gray-500 font-medium">
                                                                      Video
                                                                      Content:
                                                                    </div>
                                                                    {contentData[
                                                                      file.path
                                                                    ]
                                                                      .playbackId && (
                                                                      <div className="space-y-4">
                                                                        {/* Video Player */}
                                                                        <div className="w-full">
                                                                          <div
                                                                            className="relative bg-black rounded-lg overflow-hidden shadow-lg"
                                                                            style={{
                                                                              height:
                                                                                "600px",
                                                                              width:
                                                                                "100%",
                                                                            }}
                                                                          >
                                                                            <iframe
                                                                              src={`https://stream.mux.com/${
                                                                                contentData[
                                                                                  file
                                                                                    .path
                                                                                ]
                                                                                  .playbackId
                                                                              }/high.mp4`}
                                                                              className="w-full h-full"
                                                                              frameBorder="0"
                                                                              allowFullScreen
                                                                              title={
                                                                                contentData[
                                                                                  file
                                                                                    .path
                                                                                ]
                                                                                  .fileName ||
                                                                                "Video Preview"
                                                                              }
                                                                              scrolling="no"
                                                                              style={{
                                                                                width:
                                                                                  "100%",
                                                                                height:
                                                                                  "100%",
                                                                                border:
                                                                                  "none",
                                                                              }}
                                                                            />
                                                                          </div>
                                                                        </div>

                                                                        {/* Video Metadata */}
                                                                        <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                                                                          <div className="flex items-center justify-between">
                                                                            <div className="text-sm font-medium text-gray-800">
                                                                              {contentData[
                                                                                file
                                                                                  .path
                                                                              ]
                                                                                .fileName ||
                                                                                "Video File"}
                                                                            </div>
                                                                            <Badge
                                                                              variant="secondary"
                                                                              className="text-xs"
                                                                            >
                                                                              {
                                                                                contentData[
                                                                                  file
                                                                                    .path
                                                                                ]
                                                                                  .status
                                                                              }
                                                                            </Badge>
                                                                          </div>

                                                                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-gray-600">
                                                                            <div className="flex items-center gap-2">
                                                                              <Clock className="h-3 w-3" />
                                                                              <span>
                                                                                {Math.round(
                                                                                  contentData[
                                                                                    file
                                                                                      .path
                                                                                  ]
                                                                                    .duration /
                                                                                    60
                                                                                )}
                                                                                :
                                                                                {String(
                                                                                  Math.round(
                                                                                    contentData[
                                                                                      file
                                                                                        .path
                                                                                    ]
                                                                                      .duration %
                                                                                      60
                                                                                  )
                                                                                ).padStart(
                                                                                  2,
                                                                                  "0"
                                                                                )}
                                                                              </span>
                                                                            </div>
                                                                            <div className="flex items-center gap-2">
                                                                              <Globe className="h-3 w-3" />
                                                                              <span>
                                                                                {
                                                                                  contentData[
                                                                                    file
                                                                                      .path
                                                                                  ]
                                                                                    .aspectRatio
                                                                                }
                                                                              </span>
                                                                            </div>
                                                                            <div className="flex items-center gap-2">
                                                                              <FileText className="h-3 w-3" />
                                                                              <span>
                                                                                {new Date(
                                                                                  contentData[
                                                                                    file.path
                                                                                  ].uploadedAt
                                                                                ).toLocaleDateString()}
                                                                              </span>
                                                                            </div>
                                                                            <div className="flex items-center gap-2">
                                                                              <Play className="h-3 w-3" />
                                                                              <span className="font-mono text-xs">
                                                                                {contentData[
                                                                                  file
                                                                                    .path
                                                                                ].playbackId.slice(
                                                                                  0,
                                                                                  8
                                                                                )}
                                                                                ...
                                                                              </span>
                                                                            </div>
                                                                          </div>
                                                                        </div>
                                                                      </div>
                                                                    )}
                                                                  </div>
                                                                ) : (
                                                                  <div className="text-xs text-gray-500">
                                                                    <div className="text-xs text-gray-500 font-medium mb-2">
                                                                      Raw
                                                                      Content:
                                                                    </div>
                                                                    <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto">
                                                                      {typeof contentData[
                                                                        file
                                                                          .path
                                                                      ] ===
                                                                      "string"
                                                                        ? contentData[
                                                                            file
                                                                              .path
                                                                          ]
                                                                        : JSON.stringify(
                                                                            contentData[
                                                                              file
                                                                                .path
                                                                            ],
                                                                            null,
                                                                            2
                                                                          )}
                                                                    </pre>
                                                                  </div>
                                                                )}
                                                              </div>
                                                            ) : loadingContent.has(
                                                                file.path
                                                              ) ? (
                                                              <div className="text-center py-8 text-gray-500">
                                                                <div className="flex flex-col items-center justify-center gap-3">
                                                                  <div className="animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-blue-600"></div>
                                                                  <div className="text-sm font-medium text-gray-700">
                                                                    Loading
                                                                    content...
                                                                  </div>
                                                                  <div className="text-xs text-gray-500">
                                                                    Please wait
                                                                    while we
                                                                    fetch the
                                                                    content
                                                                  </div>
                                                                </div>
                                                              </div>
                                                            ) : (
                                                              <div className="text-center py-4 text-gray-500">
                                                                <div className="text-xs">
                                                                  Click to load
                                                                  content
                                                                </div>
                                                              </div>
                                                            )}
                                                          </div>

                                                          <div className="pt-2 border-t border-gray-200">
                                                            <div className="text-xs text-gray-500 text-center">
                                                              Content loaded
                                                              successfully
                                                            </div>
                                                          </div>
                                                        </div>
                                                      </div>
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

          {/* Additional Course Information */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* URLs */}
            <Card className="border-0 shadow-sm bg-white">
              <CardHeader>
                <CardTitle className="text-lg">Course URLs</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {course.bucketUrl && (
                  <div>
                    <Label className="text-sm font-medium text-gray-700">
                      Bucket URL
                    </Label>
                    <p className="text-sm text-gray-600 break-all">
                      {course.bucketUrl}
                    </p>
                  </div>
                )}
                {course.githubRepoUrl && (
                  <div>
                    <Label className="text-sm font-medium text-gray-700">
                      GitHub Repository
                    </Label>
                    <p className="text-sm text-gray-600 break-all">
                      {course.githubRepoUrl}
                    </p>
                  </div>
                )}
                {!course.bucketUrl && !course.githubRepoUrl && (
                  <p className="text-gray-500 text-sm">No URLs configured</p>
                )}
              </CardContent>
            </Card>

            {/* Course Metadata */}
            <Card className="border-0 shadow-sm bg-white">
              <CardHeader>
                <CardTitle className="text-lg">Course Metadata</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-sm font-medium text-gray-700">
                    Created
                  </Label>
                  <p className="text-sm text-gray-600">
                    {course.dateCreated
                      ? new Date(course.dateCreated).toLocaleDateString()
                      : "Not available"}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-700">
                    Last Updated
                  </Label>
                  <p className="text-sm text-gray-600">
                    {course.updatedAt
                      ? new Date(course.updatedAt).toLocaleDateString()
                      : "Not available"}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-700">
                    Course ID
                  </Label>
                  <p className="text-sm text-gray-600 font-mono">
                    {course.courseId}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
