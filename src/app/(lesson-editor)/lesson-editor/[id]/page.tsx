"use client";

import { Header } from "@/app/(dashboard)/_components/header";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCourseById } from "@/hooks/use-courses";
import { useScheduledCourseByCourseId } from "@/hooks/use-scheduled-courses";
// Removed buildCourseContext import - no longer needed
import { Bot, CircleChevronLeft, Edit3, FileText, Share2 } from "lucide-react";
import { useParams, useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { CourseContentSidebar } from "../../_components/course-content-sidebar";
import { ExamContent } from "../../_components/exam-content";
import { LessonEditor } from "../../_components/lesson-editor";
import { ShareModal } from "../../_components/share-modal";
import { PublishCourseModal } from "../../_components/publish-course-modal";

import { ScheduledCourseModal } from "@/app/(admin-dashboard)/admin/courses/_components/scheduled-course-modal";
import { ScheduleDetailsTab } from "@/app/(lesson-editor)/_components/schedule-details-tab";
import { AITextChatInterface } from "@/components/ai-text-chat-interface";
import { useLessonAIContent } from "@/hooks/use-lesson-ai-content";
import { generateFilePath } from "@/lib/ai-content-utils";
import { getBucketNameFromUrl } from "@/lib/storage-utils";
import {
  deleteFile as deleteFileFromDO,
  getFile,
  renameFile,
  uploadFile,
} from "@/services/digital-ocean-api";
import { toast } from "sonner";

export default function CourseContentPage() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const courseId = params.id as string;
  const { course, updateCourse, loading, error } = useCourseById(courseId);
  const { data: scheduledCourseData } = useScheduledCourseByCourseId(courseId);
  const { isInstructor } = useAuth();
  
  // Check if there's a scheduled course for this course
  const hasScheduledCourse = scheduledCourseData?.data && (
    Array.isArray(scheduledCourseData.data) 
      ? scheduledCourseData.data.length > 0 
      : !!scheduledCourseData.data
  );
  
  // Show schedule tab if course is instructor-led OR if there's a scheduled course
  const showScheduleTab = course?.isInstructorLed || hasScheduledCourse;

  // Lesson-specific AI content generation (separate from course generation)
  const { isGenerating: isGeneratingLessonContent } = useLessonAIContent();

  // Add state for share modal
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [courseUrl, setCourseUrl] = useState("");

  // Add state for save operation
  const [isSaving, setIsSaving] = useState(false);

  // Add state for scheduled course modal
  const [scheduledCourseModalOpen, setScheduledCourseModalOpen] =
    useState(false);
  const [courseType, setCourseType] = useState("self-paced");

  // Add state for publish modal
  const [publishModalOpen, setPublishModalOpen] = useState(false);

  // Update courseType when course data loads
  useEffect(() => {
    if (course) {
      const isInstructorLed =
        course.isInstructorLed ||
        course.deliveryMode === "instructor-led" ||
        hasScheduledCourse;
      setCourseType(isInstructorLed ? "instructor-led" : "self-paced");
    }
  }, [course, hasScheduledCourse]);

  // Function to handle save operation
  const handleSaveCourse = async () => {
    if (!course) {
      toast.error("No course data available to save");
      return;
    }

    setIsSaving(true);
    try {
      // Call the updateCourse function which handles the API call and shows success/error messages
      await updateCourse({ manifest: course.manifest });
    } catch (error) {
      console.error("Error saving course:", error);
      // Error handling is already done in the updateCourse mutation
    } finally {
      setIsSaving(false);
    }
  };

  // Function to handle back button - similar to Save & Exit
  const handleBack = async () => {
    // Check if there's any content to save (modules with lessons and files)
    const hasContent = course?.manifest && 
      course.manifest.modules && 
      course.manifest.modules.length > 0 &&
      course.manifest.modules.some((module: any) => 
        module.lessons && module.lessons.length > 0 &&
        module.lessons.some((lesson: any) => 
          lesson.files && lesson.files.length > 0 &&
          lesson.files.some((file: any) => 
            file.title && file.title !== "" && file.path
          )
        )
      );

    // If there's content, save it first (like Save & Exit)
    if (hasContent && course) {
      setIsSaving(true);
      try {
        await updateCourse({ manifest: course.manifest });
        toast.success("Course saved successfully");
        // Navigate back after saving
        router.push("/admin/courses");
      } catch (error) {
        console.error("Error saving course:", error);
        toast.error("Failed to save course");
        setIsSaving(false);
      }
    } else {
      // No content, just navigate back (not disabled)
      router.push("/admin/courses");
    }
  };

  // State for placeholder files and selected file
  const [placeholderFiles, setPlaceholderFiles] = useState<any[]>([]);
  const [selectedFile, setSelectedFile] = useState<{
    moduleIndex: number;
    lessonIndex: number;
    fileIndex: number;
    file: any;
    isPlaceholder?: boolean;
    placeholderId?: string;
  } | null>(null);

  // Add this state for file content
  const [selectedFileContent, setSelectedFileContent] = useState<
    string | any | null
  >("");

  // Add this useEffect to clear content when selectedFile changes
  useEffect(() => {
    if (selectedFile) {
      setSelectedFileContent(""); // Remove the filler text
    }
  }, [
    selectedFile?.moduleIndex,
    selectedFile?.lessonIndex,
    selectedFile?.fileIndex,
  ]);

  // Debug logging for quiz files
  useEffect(() => {
    if (selectedFile && selectedFile.file?.type === "quiz") {
      console.log("Quiz file selected:", {
        file: selectedFile.file,
        content: selectedFileContent,
        fileType: selectedFile.file.type,
      });
    }
  }, [selectedFile, selectedFileContent]);

  // Add state to track which module had a lesson added
  const [moduleWithNewLesson, setModuleWithNewLesson] = useState<number | null>(
    null
  );

  // Add state to track which lesson had a file added
  const [lessonWithNewFile, setLessonWithNewFile] = useState<{
    moduleIndex: number;
    lessonIndex: number;
  } | null>(null);

  const addModule = async () => {
    if (!course) return;

    try {
      // Initialize manifest if it doesn't exist
      const currentManifest = course.manifest || {
        title: course.title || "Course Content",
        modules: [],
      };

      const moduleCount = currentManifest.modules.length + 1;
      // Use module count for stable slug generation
      const uniquePathId = `module-${moduleCount}-${Date.now()}`;

      const newModule = {
        slug: `module-${moduleCount}`,
        order: moduleCount,
        title: `Module ${moduleCount}`,
        lessons: [],
      };

      const updatedManifest = {
        ...currentManifest,
        modules: [...currentManifest.modules, newModule],
      };

      await updateCourse({ manifest: updatedManifest });
      toast.success("Module created successfully");
    } catch (error) {
      console.error("Error adding module:", error);
      toast.error("Failed to create module. Please try again.");
    }
  };

  // Update the lesson creation to use a default title
  const addLesson = async (moduleIndex: number) => {
    if (!course) return;

    try {
      // Initialize manifest if it doesn't exist
      const currentManifest = course.manifest || {
        title: course.title || "Course Content",
        modules: [],
      };

      // Ensure the module exists
      if (!currentManifest.modules[moduleIndex]) {
        toast.error("Module not found. Please try again.");
        return;
      }

      const currentModule = currentManifest.modules[moduleIndex];
      const lessonCount = currentModule.lessons.length + 1;

      // Use lesson count for stable slug generation
      const uniquePathId = `lesson-${lessonCount}`;

      const newLesson = {
        slug: `lesson-${lessonCount}`,
        order: Number(lessonCount),
        title: `Lesson ${lessonCount}`,
        files: [],
      };

      const updatedManifest = {
        ...currentManifest,
        modules: currentManifest.modules.map((module: any, index: number) => {
          if (index === moduleIndex) {
            return {
              ...module,
              lessons: [...module.lessons, newLesson],
            };
          }
          return module;
        }),
      };

      await updateCourse({ manifest: updatedManifest });

      // Mark this module as having a new lesson
      setModuleWithNewLesson(moduleIndex);

      // Clear the flag after a short delay
      setTimeout(() => setModuleWithNewLesson(null), 100);

      toast.success("Lesson created successfully");
    } catch (error) {
      console.error("Error adding lesson:", error);
      toast.error("Failed to create lesson. Please try again.");
    }
  };

  const addFile = async (
    moduleIndex: number,
    lessonIndex: number,
    fileType: string
  ) => {
    if (!course) return;

    try {
      // Initialize manifest if it doesn't exist
      const currentManifest = course.manifest || {
        title: course.title || "Course Content",
        modules: [],
      };

      // Ensure the module exists
      if (!currentManifest.modules[moduleIndex]) {
        toast.error("Module not found. Please try again.");
        return;
      }

      // Remove ALL untitled files before creating a new one
      let workingManifest = currentManifest;
      if (currentManifest) {
        workingManifest = {
          ...currentManifest,
          modules: currentManifest.modules.map(
            (module: any, mIndex: number) => {
              return {
                ...module,
                lessons: module.lessons.map((lesson: any, lIndex: number) => {
                  return {
                    ...lesson,
                    files: lesson.files.filter(
                      (file: any) => file.title !== ""
                    ),
                  };
                }),
              };
            }
          ),
        };

        // Update the database to remove untitled files
        await updateCourse({ manifest: workingManifest });
        console.log("Removed all untitled files before creating new one");
      }

      // Get the updated lesson after removing untitled files
      const currentModule = workingManifest.modules[moduleIndex];
      const currentLesson = currentModule.lessons[lessonIndex];

      if (!currentLesson) {
        console.log("No lesson found");
        return;
      }

      // Use the lesson's unique ID for path generation
      const lessonSlug = currentLesson.slug || currentLesson.id;
      const baseTitle = `New ${
        fileType.charAt(0).toUpperCase() + fileType.slice(1)
      }`;
      // Use lesson and file count for stable path generation
      const fileCount = currentLesson.files.length + 1;
      const uniqueTitle = `${baseTitle} ${fileCount}`;

      // Use our improved generateFilePath function to ensure clean paths
      const initialPath = generateFilePath(
        currentModule.slug,
        lessonSlug,
        uniqueTitle,
        fileType
      );

      const newFile = {
        path: initialPath,
        type: fileType,
        order: currentLesson.files.length + 1,
        title: "",
      };

      // Add the new file to the working manifest
      const finalManifest = {
        ...workingManifest,
        modules: workingManifest.modules.map((module: any, mIndex: number) => {
          if (mIndex === moduleIndex) {
            return {
              ...module,
              lessons: module.lessons.map((lesson: any, lIndex: number) => {
                if (lIndex === lessonIndex) {
                  return {
                    ...lesson,
                    files: [...lesson.files, newFile],
                  };
                }
                return lesson;
              }),
            };
          }
          return module;
        }),
      };

      // Save to database
      await updateCourse({ manifest: finalManifest });

      // Clear any existing content when creating a new file
      setSelectedFileContent(""); // Remove the filler text

      // Select the new file for editing
      setSelectedFile({
        moduleIndex,
        lessonIndex,
        fileIndex: currentLesson.files.length,
        file: newFile,
      });

      // Mark this lesson as having a new file
      setLessonWithNewFile({ moduleIndex, lessonIndex });

      // Clear the flag after a short delay
      setTimeout(() => setLessonWithNewFile(null), 100);

      toast.success("File created successfully");
    } catch (error) {
      console.error("Error creating file:", error);
      toast.error("Failed to create file");
    }
  };

  // Add state to track attachments marked for deletion
  const [attachmentsToDelete, setAttachmentsToDelete] = useState<
    Array<{
      moduleIndex: number;
      lessonIndex: number;
      fileIndex: number;
      attachmentIndex: number;
      attachment: any;
    }>
  >([]);

  // Add state to track hidden attachment indexes for the current file
  const [hiddenAttachmentIndexes, setHiddenAttachmentIndexes] = useState<
    Set<number>
  >(new Set());

  // Add isUploading state
  const [isUploading, setIsUploading] = useState(false);

  // Handle AI Help button click
  const handleAIHelp = () => {
    if (!course) return;

    // Determine base path based on user role
    // Check if user is instructor to route to instructor content generator
    const basePath = isInstructor() ? "/instructor/courses" : "/admin/courses";
    
    // Navigate to AI course generation page with just the courseId
    // The backend will fetch the course outline internally
    router.push(`${basePath}/content-generator?courseId=${courseId}`);
  };

  // Handle AI text content generation
  const handleAITextContentGenerated = async (content: string) => {
    if (!selectedFile) {
      toast.error("Please select a lesson file first");
      return;
    }

    try {
      // Update the selected file content with the AI-generated content
      setSelectedFileContent(content);
      toast.success("AI content generated and inserted into editor!");
    } catch (error) {
      console.error("Error handling AI content:", error);
      toast.error("Failed to insert AI content");
    }
  };

  // Update the saveFile function logic:
  const saveFile = async (title: string, content: string | any) => {
    setIsUploading(true);
    // Remove setIsUpdatingSameFile(true);
    if (!selectedFile || !course?.manifest) return;

    // Helper function to remove file extension from title
    const removeFileExtension = (filename: string): string => {
      return filename.replace(/\.[^/.]+$/, ""); // Remove everything after the last dot
    };

    try {
      const { moduleIndex, lessonIndex, fileIndex, isPlaceholder, file: selectedFileData } = selectedFile;
      
      // Validate indices are valid numbers
      if (
        typeof moduleIndex !== 'number' ||
        typeof lessonIndex !== 'number' ||
        typeof fileIndex !== 'number' ||
        moduleIndex < 0 ||
        lessonIndex < 0 ||
        fileIndex < 0
      ) {
        console.error("Invalid file indices:", {
          moduleIndex,
          lessonIndex,
          fileIndex,
          selectedFile,
        });
        toast.error("Invalid file selection. Please select a file again.");
        setIsUploading(false);
        return;
      }

      // Validate manifest structure exists
      const modules = course.manifest.modules;
      if (!modules || !modules[moduleIndex]) {
        console.error("Module not found:", {
          moduleIndex,
          totalModules: modules?.length,
        });
        toast.error("Module not found. Please refresh and try again.");
        setIsUploading(false);
        return;
      }

      const lessons = modules[moduleIndex].lessons;
      if (!lessons || !lessons[lessonIndex]) {
        console.error("Lesson not found:", {
          moduleIndex,
          lessonIndex,
          totalLessons: lessons?.length,
        });
        toast.error("Lesson not found. Please refresh and try again.");
        setIsUploading(false);
        return;
      }

      const files = lessons[lessonIndex].files;
      if (!files || !Array.isArray(files)) {
        console.error("Files array not found:", {
          moduleIndex,
          lessonIndex,
        });
        toast.error("Files array not found. Please refresh and try again.");
        setIsUploading(false);
        return;
      }

      // Handle placeholder files - they don't exist in manifest yet
      // Also handle cases where file doesn't exist in manifest but isn't marked as placeholder
      let currentFile;
      let shouldTreatAsPlaceholder = isPlaceholder;
      
      if (isPlaceholder) {
        // For placeholder files, use the file data from selectedFile
        currentFile = selectedFileData;
        if (!currentFile) {
          console.error("Placeholder file data not found:", {
            moduleIndex,
            lessonIndex,
            fileIndex,
            selectedFile,
          });
          toast.error("Placeholder file data not found. Please try again.");
          setIsUploading(false);
          return;
        }
      } else {
        // For regular files, get from manifest
        currentFile = files[fileIndex];
        if (!currentFile) {
          // File doesn't exist in manifest - treat as placeholder and use selectedFile data
          console.warn("File not found in manifest, treating as placeholder:", {
            moduleIndex,
            lessonIndex,
            fileIndex,
            totalFiles: files.length,
            selectedFile,
          });
          
          currentFile = selectedFileData;
          if (!currentFile) {
            console.error("File not found in manifest and no file data in selectedFile:", {
              moduleIndex,
              lessonIndex,
              fileIndex,
              totalFiles: files.length,
              selectedFile,
            });
            toast.error("File not found. Please select the file again.");
            setIsUploading(false);
            return;
          }
          
          // Mark as placeholder so it gets added to manifest
          shouldTreatAsPlaceholder = true;
        }
      }

      // Check for duplicate titles in the same lesson
      const currentLesson =
        course.manifest.modules[moduleIndex].lessons[lessonIndex];
      const existingFiles = currentLesson.files || [];
      const duplicateFile = existingFiles.find(
        (file: any, index: number) =>
          file.title === title && index !== fileIndex
      );

      if (duplicateFile) {
        toast.error(
          `A file with the title "${title}" already exists in this lesson`
        );
        return;
      }

      // Generate new path based on the title using our improved path generation
      const currentModule = course.manifest.modules[moduleIndex];

      // Use lesson slug instead of lesson title for path
      const lessonSlug = currentLesson.slug || currentLesson.id;

      // Check file type first - add safety check for currentFile
      const isVideoFile = currentFile?.type === "video";
      const isQuizFile = currentFile?.type === "quiz";
      const isAssignmentFile = currentFile?.type === "assignment";
      const isScormFile =
        currentFile?.type === "scorm" || // Primary: Backend sets this correctly now
        currentFile?.scorm?.sco_id; // Has SCORM metadata

      // Determine file type for path generation
      const fileType = isScormFile
        ? "scorm"
        : isVideoFile
        ? "video"
        : isQuizFile
        ? "quiz"
        : isAssignmentFile
        ? "assignment"
        : "reading";

      // Use our improved generateFilePath function to ensure clean paths
      const newPath = generateFilePath(
        currentModule.slug,
        lessonSlug,
        title,
        fileType
      );

      // Handle content structure - content can be a string or an object with content and attachments
      let fileContent: string;
      let attachments: any[] = [];

      if (typeof content === "object" && content !== null) {
        // Content is an object with content and attachments
        fileContent = content.content || "";
        attachments = content.attachments || [];
      } else {
        // Content is a string
        fileContent = content || "";
      }

      // Remove the unused variable and simplify:
      const defaultTitles = [
        "New Lecture",
        "New Video",
        "New Quiz",
        "New Assignment",
      ];
      const isNowRealTitle = !defaultTitles.includes(title);
      const hasContent = isVideoFile
        ? content && content.content
        : fileContent && fileContent !== "<p>Enter your content here...</p>";
      const titleChanged = currentFile.title !== title;
      const pathChanged = currentFile.path !== newPath;

      // Create/update file if user has given it a real name OR added content
      if ((titleChanged && isNowRealTitle) || hasContent) {
        if (isVideoFile) {
          // For video files, handle both new uploads and existing video updates
          const cleanTitle = removeFileExtension(title);
          
          let videoContent: string;
          
          // Check if this is an existing video update (content is an object with video metadata)
          if (typeof content === "object" && content !== null && content.path) {
            // Existing video - preserve all metadata and stringify to JSON
            // The content object contains: path, fileKey, playbackId, fileName, etc.
            videoContent = JSON.stringify(content);
          } else if (typeof content === "string") {
            // New video upload - content is the file key
            videoContent = content;
          } else {
            // Fallback - use content.path if available
            videoContent = content?.path || content || "";
          }

          const requestData = {
            path: newPath, // Path already has correct .json extension
            fileType: "video",
            fileTitle: cleanTitle,
            content: videoContent,
          };

          try {
            // Use uploadFile - for existing videos, this updates the JSON metadata
            // For new videos, this saves the file key
            await uploadFile(
              course.courseId,
              requestData.path,
              requestData.content,
              requestData.fileTitle,
              "application/json", // Video metadata is stored as JSON
              requestData.fileType
            );
          } catch (uploadError) {
            console.error("Error saving video:", uploadError);
            toast.error("Failed to save video");
            return;
          }
        } else if (isQuizFile) {
          // For quiz files, save as JSON content
          const cleanTitle = removeFileExtension(title);
          const quizContent = JSON.stringify(content, null, 2); // Pretty print JSON

          if (pathChanged) {
            // Path changed - use renameFile to move the file
            try {
              await renameFile(
                course.courseId,
                currentFile.path,
                newPath,
                quizContent,
                cleanTitle
              );
            } catch (renameError) {
              console.error("Error renaming quiz file:", renameError);
              toast.error("Failed to save quiz");
              return;
            }
          } else {
            // Same path, just update content
            try {
              await uploadFile(
                course.courseId,
                newPath,
                quizContent,
                cleanTitle,
                "application/json"
              );
            } catch (uploadError) {
              console.error(
                "Error uploading quiz to Digital Ocean:",
                uploadError
              );
              toast.error("Failed to save quiz");
            }
          }
        } else if (isAssignmentFile) {
          // For assignment files, save as JSON content
          const cleanTitle = removeFileExtension(title);
          const assignmentContent = JSON.stringify(content, null, 2); // Pretty print JSON

          if (pathChanged) {
            // Path changed - use renameFile to move the file
            try {
              await renameFile(
                course.courseId,
                currentFile.path,
                newPath,
                assignmentContent,
                cleanTitle
              );
            } catch (renameError) {
              console.error("Error renaming assignment file:", renameError);
              toast.error("Failed to save assignment");
              return;
            }
          } else {
            // Same path, just update content
            try {
              await uploadFile(
                course.courseId,
                newPath,
                assignmentContent,
                cleanTitle,
                "application/json"
              );
            } catch (uploadError) {
              console.error(
                "Error uploading assignment to Digital Ocean:",
                uploadError
              );
              toast.error("Failed to save assignment");
            }
          }
        } else {
          // For text files, use the existing uploadFile structure
          const cleanTitle = removeFileExtension(title);
          const finalContent = hasContent ? fileContent : `<h1>${title}</h1>`;

          if (pathChanged) {
            // Path changed - use renameFile to move the file
            try {
              await renameFile(
                course.courseId,
                currentFile.path,
                newPath,
                finalContent,
                cleanTitle
              );
            } catch (renameError) {
              console.error("Error renaming file:", renameError);
              toast.error("Failed to save file");
            }
          } else {
            // Same path, just update content
            try {
              await uploadFile(
                course.courseId,
                newPath,
                finalContent,
                cleanTitle,
                "text/html"
              );
            } catch (uploadError) {
              console.error("Error uploading to Digital Ocean:", uploadError);
              toast.error("Failed to save file");
            }
          }
        }
      }

      // Upload attachments to Digital Ocean
      const uploadedAttachments: Array<{
        name: string;
        size: number;
        type: string;
        path: string;
        url?: string; // Add url field
      }> = [];
      for (const attachment of attachments) {
        if (attachment.file instanceof File) {
          try {
            // Better filename sanitization
            const sanitizedFilename = attachment.name
              .toLowerCase()
              .replace(/[^a-z0-9.-]/g, "-") // Replace invalid chars with dash
              .replace(/-+/g, "-") // Replace multiple dashes with single dash
              .replace(/^-|-$/g, ""); // Remove leading/trailing dashes

            // Create unique attachment path by including file identifier
            // Use the file's sanitized title as a unique identifier
            const fileIdentifier = title
              .toLowerCase()
              .replace(/[^a-z0-9]/g, "-");
            const attachmentPath = `${currentModule.slug}/${currentLesson.slug}/attachments/${fileIdentifier}/${sanitizedFilename}`;

            console.log("Upload details:", {
              originalName: attachment.name,
              sanitizedName: sanitizedFilename,
              fileIdentifier: fileIdentifier,
              fullPath: attachmentPath,
            });

            // Convert file to base64
            const reader = new FileReader();
            const base64Promise = new Promise<string>((resolve) => {
              reader.onload = () => {
                const base64 = (reader.result as string).split(",")[1]; // Remove data:application/...;base64, prefix
                resolve(base64);
              };
            });
            reader.readAsDataURL(attachment.file);
            const base64Content = await base64Promise;

            // Remove file extension from attachment name for the title
            const cleanAttachmentTitle = removeFileExtension(attachment.name);

            // Upload attachment to Digital Ocean with public permissions
            const uploadResponse = await uploadFile(
              course.courseId,
              attachmentPath,
              base64Content,
              cleanAttachmentTitle,
              attachment.type,
              undefined, // fileType parameter
              true // makePublic - make attachments public
            );

            uploadedAttachments.push({
              name: attachment.name, // Keep original name for display
              size: attachment.size,
              type: attachment.type,
              path: attachmentPath, // Use unique path
              url: uploadResponse.data.url, // Store the URL from the response
            });
          } catch (error) {
            console.error(
              `Error uploading attachment ${attachment.name}:`,
              error
            );
            toast.error(`Failed to upload attachment: ${attachment.name}`);
          }
        }
      }

      // Update manifest with attachments
      const updatedManifest = {
        ...course.manifest,
        modules: course.manifest.modules.map((module: any, mIndex: number) => {
          if (mIndex === moduleIndex) {
            return {
              ...module,
              lessons: module.lessons.map((lesson: any, lIndex: number) => {
                if (lIndex === lessonIndex) {
                  // Handle placeholder files - add them to the manifest
                  if (shouldTreatAsPlaceholder) {
                    // Get existing attachments that weren't marked for deletion
                    const existingAttachments =
                      currentFile.attachments || [];
                    const attachmentsToKeep = existingAttachments.filter(
                      (_: any, aIndex: number) => {
                        return !attachmentsToDelete.some(
                          (deletion) =>
                            deletion.moduleIndex === moduleIndex &&
                            deletion.lessonIndex === lessonIndex &&
                            deletion.fileIndex === fileIndex &&
                            deletion.attachmentIndex === aIndex
                        );
                      }
                    );

                    // Combine kept attachments with new uploaded attachments
                    const allAttachments = [
                      ...attachmentsToKeep,
                      ...uploadedAttachments,
                    ];

                    // Create new file entry for placeholder
                    const newFile = {
                      ...currentFile,
                      title: title,
                      path: newPath,
                      attachments:
                        allAttachments.length > 0
                          ? allAttachments
                          : undefined,
                    };

                    // Insert the new file at the correct index
                    const updatedFiles = [...lesson.files];
                    // If fileIndex is beyond the array length, push it; otherwise insert at index
                    if (fileIndex >= updatedFiles.length) {
                      updatedFiles.push(newFile);
                    } else {
                      updatedFiles[fileIndex] = newFile;
                    }

                    return {
                      ...lesson,
                      files: updatedFiles,
                    };
                  } else {
                    // Handle regular files - update existing file
                    return {
                      ...lesson,
                      files: lesson.files.map((file: any, fIndex: number) => {
                        if (fIndex === fileIndex) {
                          // Get existing attachments that weren't marked for deletion
                          const existingAttachments =
                            currentFile.attachments || [];
                          const attachmentsToKeep = existingAttachments.filter(
                            (_: any, aIndex: number) => {
                              return !attachmentsToDelete.some(
                                (deletion) =>
                                  deletion.moduleIndex === moduleIndex &&
                                  deletion.lessonIndex === lessonIndex &&
                                  deletion.fileIndex === fileIndex &&
                                  deletion.attachmentIndex === aIndex
                              );
                            }
                          );

                          // Combine kept attachments with new uploaded attachments
                          const allAttachments = [
                            ...attachmentsToKeep,
                            ...uploadedAttachments,
                          ];

                          return {
                            ...file,
                            title: title, // Keep original title in manifest
                            path: newPath, // Use the correct path with proper extension
                            attachments:
                              allAttachments.length > 0
                                ? allAttachments
                                : undefined,
                          };
                        }
                        return file;
                      }),
                    };
                  }
                }
                return lesson;
              }),
            };
          }
          return module;
        }),
      };

      await updateCourse({ manifest: updatedManifest });
      toast.success("File saved successfully");

      // Update the selectedFile to reflect the new path, attachments, and manifest data
      const updatedFile =
        updatedManifest.modules[moduleIndex].lessons[lessonIndex].files[
          fileIndex
        ];
      
      if (!updatedFile) {
        console.error("Updated file not found in manifest after save:", {
          moduleIndex,
          lessonIndex,
          fileIndex,
          totalFiles: updatedManifest.modules[moduleIndex].lessons[lessonIndex].files.length,
        });
        toast.error("File saved but could not update selection. Please refresh.");
        setIsUploading(false);
        return;
      }

      setSelectedFile({
        ...selectedFile,
        isPlaceholder: false, // Clear placeholder flag since file is now in manifest
        file: {
          ...updatedFile,
          title: title,
          path: newPath, // Use the correct path with proper extension
          attachments: updatedFile.attachments, // Use the fresh attachments from manifest
        },
      });

      // Update the selectedFileContent with the new content immediately
      if (isVideoFile) {
        // For video files, use the content that was passed (existing video data)
        // or reload from Digital Ocean if it's a new upload
        if (typeof content === "object" && content !== null && content.playbackId) {
          // Existing video - use the content object directly (it has all the metadata)
          setSelectedFileContent(content);
          console.log("Video data updated successfully:", content);
        } else {
          // New video upload - reload from Digital Ocean to get the processed video data
          // The backend processes videos asynchronously, so we need to poll for metadata
          const pollForVideoMetadata = async (maxAttempts = 10, delay = 2000) => {
            for (let attempt = 1; attempt <= maxAttempts; attempt++) {
              try {
                console.log(`Attempting to fetch video metadata (attempt ${attempt}/${maxAttempts})...`);
                const videoData = await getFile(course.courseId, newPath);
                
                if (videoData && videoData.data && videoData.data.content) {
                  try {
                    // Parse the JSON content to get video metadata
                    const parsedVideoData = typeof videoData.data.content === 'string' 
                      ? JSON.parse(videoData.data.content)
                      : videoData.data.content;
                    
                    // Check if we have processed video metadata (playbackId indicates processing is complete)
                    if (parsedVideoData && parsedVideoData.playbackId) {
                      console.log("Video metadata loaded successfully:", parsedVideoData);
                      setSelectedFileContent(parsedVideoData);
                      return; // Success - metadata is available
                    } else if (parsedVideoData && typeof parsedVideoData === 'string') {
                      // Still just the fileKey string, not processed yet
                      console.log(`Video still processing (attempt ${attempt})...`);
                    } else {
                      // Partial data, but no playbackId yet
                      console.log(`Video metadata incomplete (attempt ${attempt}), waiting...`);
                    }
                  } catch (parseError) {
                    // If it's just a string (fileKey), that's expected during processing
                    if (typeof videoData.data.content === 'string' && !videoData.data.content.includes('{')) {
                      console.log(`Video still processing (attempt ${attempt}), fileKey only...`);
                    } else {
                      console.error("Error parsing reloaded video data:", parseError);
                    }
                  }
                }
                
                // Wait before next attempt (except on last attempt)
                if (attempt < maxAttempts) {
                  await new Promise(resolve => setTimeout(resolve, delay));
                }
              } catch (error) {
                console.error(`Error fetching video metadata (attempt ${attempt}):`, error);
                if (attempt < maxAttempts) {
                  await new Promise(resolve => setTimeout(resolve, delay));
                }
              }
            }
            
            // If we get here, we couldn't get the metadata after all attempts
            console.warn("Could not fetch processed video metadata after all attempts. The video may still be processing.");
            toast.info("Video uploaded successfully. Metadata will be available once processing completes.");
            // Set a placeholder so the UI doesn't break
            setSelectedFileContent({
              path: typeof content === 'string' ? content : content?.path || newPath,
              fileType: "video",
              fileTitle: title,
              status: "processing"
            });
          };
          
          // Start polling for metadata
          pollForVideoMetadata();
        }
      } else if (isQuizFile) {
        // For quiz files, use the content that was saved
        setSelectedFileContent(content);
        console.log("Quiz data updated successfully:", content);
      } else {
        // For text files, use the fileContent that was saved
        setSelectedFileContent(fileContent);
      }

      // Don't reload from Digital Ocean - we already have the content
    } catch (error) {
      console.error("Error saving file:", error);
      toast.error("Failed to save file");
    } finally {
      setIsUploading(false);
    }

    // After uploading new attachments, handle deletions
    if (attachmentsToDelete.length > 0) {
      for (const deletionInfo of attachmentsToDelete) {
        const { attachment } = deletionInfo;

        if (attachment.path) {
          try {
            const deleteResult = await deleteFileFromDO(
              course.courseId,
              attachment.path
            );
          } catch (error) {
            console.error(
              `Error deleting attachment ${attachment.name}:`,
              error
            );
            toast.error(`Failed to delete attachment: ${attachment.name}`);
          }
        }
      }

      // Clear the deletion list and hidden indexes after processing
      setAttachmentsToDelete([]);
      setHiddenAttachmentIndexes(new Set());
    }
  };

  // Add state to store the bucket name
  const [bucketName, setBucketName] = useState<string>("");

  // Extract bucket name from course data
  useEffect(() => {
    setBucketName(getBucketNameFromUrl(course?.bucketUrl));
  }, [course?.bucketUrl]);

  // Function to check if a lesson has a quiz file
  const hasQuizInLesson = (
    moduleIndex: number,
    lessonIndex: number
  ): boolean => {
    if (
      !course?.manifest?.modules?.[moduleIndex]?.lessons?.[lessonIndex]?.files
    ) {
      return false;
    }

    const lessonFiles =
      course.manifest.modules[moduleIndex].lessons[lessonIndex].files;
    return lessonFiles.some((file: any) => file.type === "quiz");
  };

  // Update handleSelectFile to remove ALL untitled files when clicking off
  const handleSelectFile = async (
    moduleIndex: number,
    lessonIndex: number,
    fileIndex: number,
    file: any
  ) => {
    // Clear content immediately when switching files
    setSelectedFileContent(""); // Remove the filler text

    // Clear planned deletions when switching files
    setAttachmentsToDelete([]);
    setHiddenAttachmentIndexes(new Set());

    // Remove ALL untitled files from the entire manifest when switching files
    if (course?.manifest) {
      const updatedManifest = {
        ...course.manifest,
        modules: course.manifest.modules.map((module: any, mIndex: number) => {
          return {
            ...module,
            lessons: module.lessons.map((lesson: any, lIndex: number) => {
              return {
                ...lesson,
                files: lesson.files.filter((file: any) => file.title !== ""),
              };
            }),
          };
        }),
      };

      // Update the database
      await updateCourse({ manifest: updatedManifest });
      console.log("Removed all untitled files when switching");
    }

    // Check if this is a placeholder file
    const placeholder = placeholderFiles.find(
      (p) =>
        p.moduleIndex === moduleIndex &&
        p.lessonIndex === lessonIndex &&
        p.fileIndex ===
          fileIndex -
            (course?.manifest?.modules[moduleIndex]?.lessons[lessonIndex]?.files
              ?.length || 0)
    );

    if (placeholder) {
      setSelectedFile({
        moduleIndex,
        lessonIndex,
        fileIndex,
        file: placeholder.file,
        isPlaceholder: true,
        placeholderId: placeholder.id,
      });
    } else {
      // It's a regular file - load content from Digital Ocean
      setSelectedFile({ moduleIndex, lessonIndex, fileIndex, file });

      // Check if this is an unsaved file (empty title) - don't try to load content
      if (file.title === "") {
        setSelectedFileContent(""); // Remove the filler text
        return;
      }

      try {
        const fileResponse = await getFile(courseId, file.path);

        // Check file type and handle accordingly
        const isVideoFile = file.type === "video";
        const isQuizFile = file.type === "quiz";
        const isAssignmentFile = file.type === "assignment";
        const isScormFile =
          file.type === "scorm" || // Primary: Backend sets this correctly now
          file.scorm?.sco_id; // Has SCORM metadata

        // Handle SCORM files first (before quiz/video/etc)
        if (isScormFile) {
          console.log("SCORM file detected in lesson editor:", file.path);
          // For SCORM files, don't try to load or parse content
          // Just show a message that SCORM content should be viewed in the learner view
          setSelectedFileContent({
            isScorm: true,
            message:
              "SCORM content can only be viewed in the learner view. Use the preview button to test the course.",
            scoId: file.scorm?.sco_id,
            launchFile: file.path,
          });
          return;
        }

        if (isVideoFile) {
          // For video files, parse the JSON content to get video metadata
          try {
            // Check if content exists and is a string
            if (
              !fileResponse.data.content ||
              typeof fileResponse.data.content !== "string"
            ) {
              console.error(
                "Invalid video file content:",
                fileResponse.data.content
              );
              setSelectedFileContent(null);
              return;
            }

            // Additional safety checks for content
            const content = fileResponse.data.content.trim();
            if (!content || content.length === 0) {
              console.error("Empty video file content");
              setSelectedFileContent(null);
              return;
            }

            let videoData;
            try {
              videoData = JSON.parse(content);
            } catch (parseError) {
              console.error("Error parsing video JSON:", parseError.message);
              // Log only first 200 characters to avoid issues
              const preview = content.substring(0, 200);
              console.error("Content preview (first 200 chars):", preview);
              console.error("Content length:", content.length);
              setSelectedFileContent(null);
              return;
            }

            setSelectedFileContent(videoData);
          } catch (parseError) {
            console.error("Error parsing video data:", parseError);
            setSelectedFileContent(null);
          }
        } else if (isQuizFile) {
          // For quiz files, parse the JSON content to get quiz data
          try {
            // Check if content exists and is a string
            if (
              !fileResponse.data.content ||
              typeof fileResponse.data.content !== "string"
            ) {
              console.error(
                "Invalid quiz file content:",
                fileResponse.data.content
              );
              setSelectedFileContent(null);
              return;
            }

            // Additional safety checks for content
            const content = fileResponse.data.content.trim();
            if (!content || content.length === 0) {
              console.error("Empty quiz file content");
              setSelectedFileContent(null);
              return;
            }

            let quizData;
            try {
              quizData = JSON.parse(content);
            } catch (parseError) {
              console.error("Error parsing quiz JSON:", parseError.message);
              // Log only first 200 characters to avoid issues
              const preview = content.substring(0, 200);
              console.error("Content preview (first 200 chars):", preview);
              console.error("Content length:", content.length);
              setSelectedFileContent(null);
              return;
            }

            console.log("Raw quiz data loaded:", quizData);

            // Extract quiz questions from the nested structure
            if (quizData.content && quizData.content.questions) {
              // New structure: { content: { questions: [...], settings: {...} }, attachments: [...] }
              setSelectedFileContent(quizData.content);
              console.log(
                "Quiz data extracted successfully:",
                quizData.content
              );
            } else if (quizData.questions) {
              // Direct structure: { questions: [...], settings: {...} }
              setSelectedFileContent(quizData);
              console.log("Quiz data loaded directly:", quizData);
            } else {
              // Fallback: use the entire data
              setSelectedFileContent(quizData);
              console.log("Quiz data used as-is:", quizData);
            }
          } catch (parseError) {
            console.error("Error parsing quiz data:", parseError);
            // If parsing fails, try to load from file.questions if available
            if (file.questions) {
              setSelectedFileContent({ questions: file.questions });
              console.log("Quiz data loaded from manifest:", file.questions);
            } else {
              setSelectedFileContent(null);
            }
          }
        } else if (isAssignmentFile) {
          // For assignment files, parse the JSON content to get assignment data
          try {
            const assignmentData = JSON.parse(fileResponse.data.content);
            console.log("Raw assignment data loaded:", assignmentData);

            // Extract assignment data from the nested structure
            if (assignmentData.content && assignmentData.content.description) {
              // New structure: { content: { description, instructions, requirements, settings }, attachments: [...] }
              setSelectedFileContent(assignmentData.content);
              console.log(
                "Assignment data extracted successfully:",
                assignmentData.content
              );
            } else if (assignmentData.description) {
              // Direct structure: { description, instructions, requirements, settings }
              setSelectedFileContent(assignmentData);
              console.log("Assignment data loaded directly:", assignmentData);
            } else {
              // Fallback: use the entire data
              setSelectedFileContent(assignmentData);
              console.log("Assignment data used as-is:", assignmentData);
            }
          } catch (parseError) {
            console.error("Error parsing assignment data:", parseError);
            // If parsing fails, try to load from file data if available
            if (file.description || file.instructions) {
              setSelectedFileContent({
                description: file.description || "",
                instructions: file.instructions || "",
                requirements: file.requirements || [],
                settings: file.settings || {},
              });
              console.log("Assignment data loaded from manifest:", file);
            } else {
              setSelectedFileContent(null);
            }
          }
        } else {
          // For text files, use the content directly
          setSelectedFileContent(fileResponse.data.content);
        }
      } catch (error) {
        console.error("Error loading file content:", error);
        // Set default content if file doesn't exist yet
        const isVideoFile = file.type === "video";
        const isQuizFile = file.type === "quiz";
        const isAssignmentFile = file.type === "assignment";
        const isScormFile =
          file.type === "scorm" || // Primary: Backend sets this correctly now
          file.scorm?.sco_id; // Has SCORM metadata

        if (isScormFile) {
          console.log("SCORM file detected (error handling):", file.path);
          setSelectedFileContent({
            isScorm: true,
            message: "SCORM content can only be viewed in the learner view.",
            scoId: file.scorm?.sco_id,
            launchFile: file.path,
          });
        } else if (isVideoFile) {
          setSelectedFileContent(null);
        } else if (isQuizFile) {
          // For quiz files, try to load from manifest if available
          if (file.questions) {
            setSelectedFileContent({ questions: file.questions });
            console.log(
              "Quiz data loaded from manifest (fallback):",
              file.questions
            );
          } else {
            // Try to create a basic quiz structure
            setSelectedFileContent({
              questions: [],
              settings: {
                timeLimit: 0,
                passingScore: 70,
                allowRetakes: true,
                shuffleQuestions: false,
              },
            });
            console.log("Created empty quiz structure for new quiz");
          }
        } else if (isAssignmentFile) {
          // For assignment files, try to load from manifest if available
          if (file.description || file.instructions) {
            setSelectedFileContent({
              description: file.description || "",
              instructions: file.instructions || "",
              requirements: file.requirements || [],
              settings: file.settings || {},
            });
            console.log(
              "Assignment data loaded from manifest (fallback):",
              file
            );
          } else {
            // Try to create a basic assignment structure
            setSelectedFileContent({
              description: "",
              instructions: "",
              requirements: [],
              settings: {
                dueDate: "",
                timeLimit: 0,
                maxAttempts: 1,
                allowLateSubmission: false,
                latePenalty: 0,
                groupAssignment: false,
                maxGroupSize: 1,
              },
            });
            console.log(
              "Created empty assignment structure for new assignment"
            );
          }
        } else {
          setSelectedFileContent(""); // Remove the filler text
        }
      }
    }
  };

  // Update the existing cancelFile function
  const cancelFile = () => {
    // Clear planned deletions when canceling
    setAttachmentsToDelete([]);
    setHiddenAttachmentIndexes(new Set());

    // Remove ALL untitled files when canceling
    if (course?.manifest) {
      const updatedManifest = {
        ...course.manifest,
        modules: course.manifest.modules.map((module: any, mIndex: number) => {
          return {
            ...module,
            lessons: module.lessons.map((lesson: any, lIndex: number) => {
              return {
                ...lesson,
                files: lesson.files.filter((file: any) => file.title !== ""),
              };
            }),
          };
        }),
      };

      // Update the database
      updateCourse({ manifest: updatedManifest });
      console.log("Removed all untitled files on cancel");
    }

    setSelectedFile(null);
  };

  // Update the existing useEffect
  useEffect(() => {
    if (selectedFile) {
      setSelectedFileContent(""); // Remove the filler text
    } else {
      // Clear planned deletions when no file is selected
      setAttachmentsToDelete([]);
      setHiddenAttachmentIndexes(new Set());
    }
  }, [
    selectedFile?.moduleIndex,
    selectedFile?.lessonIndex,
    selectedFile?.fileIndex,
  ]);

  const updateModuleTitle = async (moduleIndex: number, newTitle: string) => {
    if (!course) return;

    try {
      // Initialize manifest if it doesn't exist
      const currentManifest = course.manifest || {
        title: course.title || "Course Content",
        modules: [],
      };

      const updatedManifest = {
        ...currentManifest,
        modules: currentManifest.modules.map((module: any, index: number) => {
          if (index === moduleIndex) {
            return {
              ...module,
              title: newTitle,
            };
          }
          return module;
        }),
      };

      await updateCourse({ manifest: updatedManifest });
    } catch (error) {
      console.error("Error updating module title:", error);
    }
  };

  const updateLessonTitle = async (
    moduleIndex: number,
    lessonIndex: number,
    newTitle: string
  ) => {
    if (!course) return;

    try {
      // Initialize manifest if it doesn't exist
      const currentManifest = course.manifest || {
        title: course.title || "Course Content",
        modules: [],
      };

      const updatedManifest = {
        ...currentManifest,
        modules: currentManifest.modules.map((module: any, mIndex: number) => {
          if (mIndex === moduleIndex) {
            return {
              ...module,
              lessons: module.lessons.map((lesson: any, lIndex: number) => {
                if (lIndex === lessonIndex) {
                  return {
                    ...lesson,
                    title: newTitle,
                  };
                }
                return lesson;
              }),
            };
          }
          return module;
        }),
      };

      await updateCourse({ manifest: updatedManifest });
    } catch (error) {
      console.error("Error updating lesson title:", error);
    }
  };

  const deleteFile = async (
    moduleIndex: number,
    lessonIndex: number,
    fileIndex: number
  ) => {
    if (!course) return;

    try {
      // Initialize manifest if it doesn't exist
      const currentManifest = course.manifest || {
        title: course.title || "Course Content",
        modules: [],
      };

      const currentFile =
        currentManifest.modules[moduleIndex].lessons[lessonIndex].files[
          fileIndex
        ];
      const currentModule = currentManifest.modules[moduleIndex];
      const currentLesson = currentModule.lessons[lessonIndex];

      // Delete main file from Digital Ocean
      if (currentFile.path) {
        try {
          const deleteResult = await deleteFileFromDO(
            course.courseId,
            currentFile.path
          );
        } catch (error) {
          console.error("Error deleting main file from Digital Ocean:", error);
        }
      }

      // Delete attachments using manifest data
      if (currentFile.attachments && currentFile.attachments.length > 0) {
        for (const attachment of currentFile.attachments) {
          if (attachment.path) {
            try {
              const deleteResult = await deleteFileFromDO(
                course.courseId,
                attachment.path
              );
            } catch (error) {
              console.error(
                `Error deleting attachment ${attachment.name}:`,
                error
              );
              console.error(
                `Error details:`,
                (error as any).response?.data || (error as Error).message
              );
            }
          } else {
            console.log("❌ No path found for attachment:", attachment);
          }
        }
      } else {
        console.log("No attachments found in manifest for this file");
      }

      // Remove file from manifest
      const updatedManifest = {
        ...currentManifest,
        modules: currentManifest.modules.map((module: any, mIndex: number) => {
          if (mIndex === moduleIndex) {
            return {
              ...module,
              lessons: module.lessons.map((lesson: any, lIndex: number) => {
                if (lIndex === lessonIndex) {
                  return {
                    ...lesson,
                    files: lesson.files.filter(
                      (_: any, fIndex: number) => fIndex !== fileIndex
                    ),
                  };
                }
                return lesson;
              }),
            };
          }
          return module;
        }),
      };

      await updateCourse({ manifest: updatedManifest });
      toast.success("File deleted successfully");
    } catch (error) {
      console.error("Error deleting file:", error);
      toast.error("Failed to delete file");
    }
  };

  // Add these delete functions after the existing deleteFile function

  const deleteModule = async (moduleIndex: number) => {
    if (!course) return;

    try {
      // Initialize manifest if it doesn't exist
      const currentManifest = course.manifest || {
        title: course.title || "Course Content",
        modules: [],
      };

      const currentModule = currentManifest.modules[moduleIndex];

      // Always clear selected file when deleting a module (indices will change)
      if (selectedFile) {
        setSelectedFile(null);
        setSelectedFileContent("");
      }

      // Delete all files, attachments, and lesson folders in this module
      for (const lesson of currentModule.lessons || []) {
        // Delete all files in this lesson
        for (const file of lesson.files || []) {
          // Delete main file from Digital Ocean
          if (file.path) {
            try {
              await deleteFileFromDO(course.courseId, file.path);
            } catch (error) {
              console.error("Error deleting file from Digital Ocean:", error);
            }
          }

          // Delete attachments
          if (file.attachments && file.attachments.length > 0) {
            for (const attachment of file.attachments) {
              if (attachment.path) {
                try {
                  await deleteFileFromDO(course.courseId, attachment.path);
                } catch (error) {
                  console.error(
                    `Error deleting attachment ${attachment.name}:`,
                    error
                  );
                }
              }
            }
          }
        }

        // Delete the lesson folder itself (if it exists)
        const lessonFolderPath = `${currentModule.slug}/${lesson.slug}`;
        try {
          await deleteFileFromDO(course.courseId, lessonFolderPath);
        } catch (error) {
          console.error(
            `Error deleting lesson folder ${lessonFolderPath}:`,
            error
          );
        }
      }

      // Delete the module folder itself (if it exists)
      try {
        await deleteFileFromDO(course.courseId, currentModule.slug);
      } catch (error) {
        console.error(
          `Error deleting module folder ${currentModule.slug}:`,
          error
        );
      }

      // Remove module from manifest and reorder remaining modules
      const updatedManifest = {
        ...currentManifest,
        modules: currentManifest.modules
          .filter((_: any, index: number) => index !== moduleIndex)
          .map((module: any, newIndex: number) => {
            const newOrder = newIndex + 1;
            const isDefaultTitle = !module.title.match(/^Module \d+$/);

            return {
              ...module,
              order: newOrder,
              title: isDefaultTitle ? module.title : `Module ${newOrder}`,
            };
          }),
      };

      await updateCourse({ manifest: updatedManifest });
      toast.success("Module deleted successfully");
    } catch (error) {
      console.error("Error deleting module:", error);
      toast.error("Failed to delete module");
    }
  };

  const deleteLesson = async (moduleIndex: number, lessonIndex: number) => {
    if (!course) return;

    try {
      // Initialize manifest if it doesn't exist
      const currentManifest = course.manifest || {
        title: course.title || "Course Content",
        modules: [],
      };

      const currentLesson =
        currentManifest.modules[moduleIndex].lessons[lessonIndex];

      // Clear selected file if it's in the same module (any lesson in that module)
      if (selectedFile && selectedFile.moduleIndex === moduleIndex) {
        setSelectedFile(null);
        setSelectedFileContent("");
      }

      // Delete all files and attachments in this lesson
      for (const file of currentLesson.files || []) {
        // Delete main file from Digital Ocean
        if (file.path) {
          try {
            await deleteFileFromDO(course.courseId, file.path);
          } catch (error) {
            console.error("Error deleting file from Digital Ocean:", error);
          }
        }

        // Delete attachments
        if (file.attachments && file.attachments.length > 0) {
          for (const attachment of file.attachments) {
            if (attachment.path) {
              try {
                await deleteFileFromDO(course.courseId, attachment.path);
              } catch (error) {
                console.error(
                  `Error deleting attachment ${attachment.name}:`,
                  error
                );
              }
            }
          }
        }
      }

      // Remove lesson from manifest and reorder remaining lessons
      const updatedManifest = {
        ...currentManifest,
        modules: currentManifest.modules.map((module: any, mIndex: number) => {
          if (mIndex === moduleIndex) {
            return {
              ...module,
              lessons: module.lessons
                .filter((_: any, lIndex: number) => lIndex !== lessonIndex)
                .map((lesson: any, newIndex: number) => {
                  const newOrder = newIndex + 1;
                  const isDefaultTitle = !lesson.title.match(/^Lesson \d+$/);

                  return {
                    ...lesson,
                    order: newOrder,
                    title: isDefaultTitle ? lesson.title : `Lesson ${newOrder}`,
                  };
                }),
            };
          }
          return module;
        }),
      };

      await updateCourse({ manifest: updatedManifest });
      toast.success("Lesson deleted successfully");
    } catch (error) {
      console.error("Error deleting lesson:", error);
      toast.error("Failed to delete lesson");
    }
  };

  // Update the deleteAttachment function to mark attachments as hidden
  const deleteAttachment = async (
    moduleIndex: number,
    lessonIndex: number,
    fileIndex: number,
    attachmentIndex: number
  ) => {
    if (!course?.manifest) return;

    const currentFile =
      course.manifest.modules[moduleIndex].lessons[lessonIndex].files[
        fileIndex
      ];
    const attachment = currentFile.attachments?.[attachmentIndex];

    if (!attachment) {
      console.error("Attachment not found");
      return;
    }

    // Add to the list of attachments to delete
    setAttachmentsToDelete((prev) => [
      ...prev,
      {
        moduleIndex,
        lessonIndex,
        fileIndex,
        attachmentIndex,
        attachment,
      },
    ]);

    // Mark this attachment as hidden for deletion
    setHiddenAttachmentIndexes((prev) => new Set([...prev, attachmentIndex]));
  };

  // Add the order update functions
  const updateModuleOrder = async (reorderedModules: any[]) => {
    if (!course) return;

    try {
      // Initialize manifest if it doesn't exist
      const currentManifest = course.manifest || {
        title: course.title || "Course Content",
        modules: [],
      };

      const updatedManifest = {
        ...currentManifest,
        modules: reorderedModules,
      };

      await updateCourse({ manifest: updatedManifest });
      console.log("✅ Module order updated successfully");
    } catch (error) {
      console.error("Error updating module order:", error);
      toast.error("Failed to update module order");
    }
  };

  const updateLessonOrder = async (
    moduleIndex: number,
    reorderedLessons: any[]
  ) => {
    if (!course) return;

    try {
      // Initialize manifest if it doesn't exist
      const currentManifest = course.manifest || {
        title: course.title || "Course Content",
        modules: [],
      };

      const updatedManifest = {
        ...currentManifest,
        modules: currentManifest.modules.map((module: any, index: number) => {
          if (index === moduleIndex) {
            return {
              ...module,
              lessons: reorderedLessons,
            };
          }
          return module;
        }),
      };

      await updateCourse({ manifest: updatedManifest });
      console.log("✅ Lesson order updated successfully");
    } catch (error) {
      console.error("Error updating lesson order:", error);
      toast.error("Failed to update lesson order");
    }
  };

  const updateFileOrder = async (
    moduleIndex: number,
    lessonIndex: number,
    reorderedFiles: any[]
  ) => {
    if (!course) return;

    try {
      // Initialize manifest if it doesn't exist
      const currentManifest = course.manifest || {
        title: course.title || "Course Content",
        modules: [],
      };

      const updatedManifest = {
        ...currentManifest,
        modules: currentManifest.modules.map((module: any, index: number) => {
          if (index === moduleIndex) {
            return {
              ...module,
              lessons: module.lessons.map((lesson: any, lessonIdx: number) => {
                if (lessonIdx === lessonIndex) {
                  return {
                    ...lesson,
                    files: reorderedFiles,
                  };
                }
                return lesson;
              }),
            };
          }
          return module;
        }),
      };

      await updateCourse({ manifest: updatedManifest });
      console.log("✅ File order updated successfully");
    } catch (error) {
      console.error("Error updating file order:", error);
      toast.error("Failed to update file order");
    }
  };

  // Set the course URL on client side
  useEffect(() => {
    if (typeof window !== "undefined") {
      setCourseUrl(`${window.location.origin}/lesson-editor/${courseId}`);
    }
  }, [courseId]);

  // Add function to handle copying the URL
  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(courseUrl);
      setCopied(true);
      toast.success("Course URL copied to clipboard!");

      // Reset copied state after 2 seconds
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy URL:", error);
      toast.error("Failed to copy URL to clipboard");
    }
  };

  // Handle loading and error states AFTER all hooks are declared
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading course...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Error Loading Course
          </h2>
          <p className="text-gray-600 mb-4">
            Failed to load the course. Please try again.
          </p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="text-gray-600 text-6xl mb-4">📚</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Course Not Found
          </h2>
          <p className="text-gray-600 mb-4">
            The course you're looking for doesn't exist.
          </p>
          <Button onClick={() => router.push("/admin/courses")}>
            Back to Courses
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex bg-gray-50 h-screen relative overflow-hidden">
      <CourseContentSidebar
        courseId={courseId}
        onAddModule={addModule}
        onAddLesson={addLesson}
        onAddFile={addFile}
        onSelectFile={handleSelectFile}
        onDeleteFile={deleteFile}
        onDeleteModule={deleteModule}
        onDeleteLesson={deleteLesson}
        selectedFile={selectedFile}
        onUpdateModuleTitle={updateModuleTitle}
        onUpdateLessonTitle={updateLessonTitle}
        moduleWithNewLesson={moduleWithNewLesson}
        lessonWithNewFile={lessonWithNewFile}
        onUpdateModuleOrder={updateModuleOrder}
        onUpdateLessonOrder={updateLessonOrder}
        onUpdateFileOrder={updateFileOrder}
      />
      <main className="flex-1 min-w-0 flex flex-col bg-white">
        <Header>
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBack}
                disabled={isSaving}
                className="text-gray-600 hover:text-gray-900"
              >
                <CircleChevronLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-2">
                <h5 className="font-semibold text-base text-black">
                  {course?.title || "Course Content"} - Content Editor
                </h5>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleAIHelp}
                className="flex items-center gap-2 bg-gradient text-white text-sm"
              >
                <div className="size-4 flex items-center justify-center">
                  <Bot className="size-4" />
                </div>
                <span>AI Help</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSaveCourse}
                disabled={isSaving}
              >
                {isSaving ? "Saving..." : "Save"}
              </Button>
              <Button size="sm" onClick={() => setShareModalOpen(true)}>
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button
                size="sm"
                onClick={() => setPublishModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white mr-4"
              >
                Publish
              </Button>
            </div>
          </div>
        </Header>

        <div className="flex-1 p-6 overflow-hidden flex flex-col">
          <Tabs className="flex flex-col h-full" defaultValue="lesson">
            <div className="flex justify-between items-center mb-6 flex-shrink-0">
              <TabsList className="rounded-lg bg-gray-100 p-1 h-12">
                {showScheduleTab && (
                  <TabsTrigger
                    className="text-sm h-10 px-6 rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm"
                    value="schedule"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Schedule Details
                  </TabsTrigger>
                )}
                <TabsTrigger
                  className="text-sm h-10 px-6 rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm"
                  value="lesson"
                >
                  <Edit3 className="h-4 w-4 mr-2" />
                  Content Editor
                </TabsTrigger>
                {/* TODO: Add exam tab */}
                {/* <TabsTrigger
                  className="text-sm h-10 px-6 rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm"
                  value="exam"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Exams
                </TabsTrigger> */}
              </TabsList>
              <div className="flex gap-3">
                <Select
                  value={courseType}
                  onValueChange={(value) => {
                    setCourseType(value);
                    if (value === "instructor-led") {
                      setScheduledCourseModalOpen(true);
                    }
                  }}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Self-paced" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="self-paced">Self-paced</SelectItem>
                    <SelectItem value="instructor-led">
                      Instructor-led
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <TabsContent
              value="lesson"
              className="flex-1 flex flex-col min-h-0"
            >
              {selectedFile ? (
                <div className="flex-1 flex flex-col min-h-0">
                  <LessonEditor
                    key={`${selectedFile.moduleIndex}-${selectedFile.lessonIndex}-${selectedFile.fileIndex}`}
                    file={selectedFile.file}
                    onSave={saveFile}
                    onCancel={cancelFile}
                    isPlaceholder={selectedFile.isPlaceholder}
                    initialContent={selectedFileContent}
                    onDeleteAttachment={(attachmentIndex) =>
                      deleteAttachment(
                        selectedFile.moduleIndex,
                        selectedFile.lessonIndex,
                        selectedFile.fileIndex,
                        attachmentIndex
                      )
                    }
                    hiddenAttachmentIndexes={hiddenAttachmentIndexes}
                    courseId={courseId}
                    isUploading={isUploading}
                    bucketName={bucketName}
                    hasQuizInLesson={hasQuizInLesson(
                      selectedFile.moduleIndex,
                      selectedFile.lessonIndex
                    )}
                    onPublish={() => setPublishModalOpen(true)}
                  />
                </div>
              ) : (
                <div className="text-center text-gray-500 py-12">
                  <div className="max-w-md mx-auto">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <FileText className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Course Content Overview
                    </h3>
                    <p className="text-gray-500 mb-4">
                      Select a lesson from the sidebar to view and edit content,
                      or create new modules, lessons, and files to build your
                      course.
                    </p>
                    <div className="flex flex-col gap-2 text-sm text-gray-400">
                      <p>
                        • Use the sidebar to navigate through course structure
                      </p>
                      <p>• Click on any file to view and edit its content</p>
                      <p>• Add new modules, lessons, and files as needed</p>
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="schedule" className="flex-1 overflow-auto">
              <ScheduleDetailsTab
                courseId={courseId}
                onEdit={() => setScheduledCourseModalOpen(true)}
              />
            </TabsContent>

            <TabsContent value="exam" className="flex-1 overflow-auto">
              <ExamContent />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <ShareModal
        open={shareModalOpen}
        onOpenChange={setShareModalOpen}
        courseUrl={courseUrl}
        copied={copied}
        onCopy={handleCopyUrl}
      />

      {/* AI Text Content Chat Interface */}
      <AITextChatInterface
        courseId={courseId}
        lessonTitle={selectedFile?.file?.title || "Untitled Lesson"}
        lessonDescription={selectedFile?.file?.description}
        existingContent={selectedFileContent}
        onContentGenerated={handleAITextContentGenerated}
        isGenerating={isGeneratingLessonContent}
      />

      {/* Scheduled Course Modal */}
      <ScheduledCourseModal
        open={scheduledCourseModalOpen}
        onOpenChange={setScheduledCourseModalOpen}
        courseId={courseId}
        defaultCourseName={course?.title}
        defaultInstructorId={course?.instructor?.userId}
        existingScheduledCourse={
          scheduledCourseData?.data && (
            Array.isArray(scheduledCourseData.data)
              ? scheduledCourseData.data[0]
              : scheduledCourseData.data
          )
        }
        onSuccess={() => {
          // Query invalidation is handled in the mutation hook
          setScheduledCourseModalOpen(false);
        }}
      />

      {/* Publish Course Modal */}
      <PublishCourseModal
        open={publishModalOpen}
        onOpenChange={setPublishModalOpen}
        course={course || null}
        onPublished={() => {
          toast.success("Course published successfully!");
          router.push("/admin/courses");
        }}
      />
    </div>
  );
}
