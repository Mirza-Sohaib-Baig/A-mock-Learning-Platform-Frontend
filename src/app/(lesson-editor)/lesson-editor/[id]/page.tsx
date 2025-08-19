"use client";

import { Header } from "@/app/(dashboard)/_components/header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Share2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LessonEditor } from "../../_components/lesson-editor";
import { ShareModal } from "../../_components/share-modal";
import { ExamContent } from "../../_components/exam-content";
import { useRouter, useParams } from "next/navigation";
import { useCourseById } from "@/hooks/use-courses";
import { CourseContentSidebar } from "../../_components/course-content-sidebar";
import { useState, useEffect } from "react";

import { uploadFile, getFile, renameFile, deleteFile as deleteFileFromDO, listFiles } from "@/services/digital-ocean-api";
import { toast } from "sonner";

export default function CourseContentPage() {
  const router = useRouter();
  const params = useParams();
  const courseId = params.id as string;
  const { course, updateCourse } = useCourseById(courseId);
  
  // Add state for share modal
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [courseUrl, setCourseUrl] = useState("");
  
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
const [selectedFileContent, setSelectedFileContent] = useState<string | null>("");

// Add this useEffect to clear content when selectedFile changes
useEffect(() => {
  if (selectedFile) {
    setSelectedFileContent(""); // Remove the filler text
  }
}, [selectedFile?.moduleIndex, selectedFile?.lessonIndex, selectedFile?.fileIndex]);

  // Add state to track which module had a lesson added
  const [moduleWithNewLesson, setModuleWithNewLesson] = useState<number | null>(null);

  // Add state to track which lesson had a file added
  const [lessonWithNewFile, setLessonWithNewFile] = useState<{moduleIndex: number, lessonIndex: number} | null>(null);

  const addModule = async () => {
    if (!course?.manifest) return;

    try {
      const moduleCount = course.manifest.modules.length + 1;
      const uniquePathId = Math.random().toString(36).substr(2, 9);
      
      const newModule = {
        slug: `module-${uniquePathId}`,
        order: moduleCount,
        title: `Module ${moduleCount}`,
        lessons: []
      };

      const updatedManifest = {
        ...course.manifest,
        modules: [...course.manifest.modules, newModule]
      };

      await updateCourse({ manifest: updatedManifest });
    } catch (error) {
      console.error("Error adding module:", error);
    }
  };

  // Update the lesson creation to use a default title
  const addLesson = async (moduleIndex: number) => {
    if (!course?.manifest || !course.manifest.modules[moduleIndex]) return;

    try {
      const currentModule = course.manifest.modules[moduleIndex];
      const lessonCount = currentModule.lessons.length + 1;
      
      // Use a simple random string instead of timestamp
      const uniquePathId = Math.random().toString(36).substr(2, 9);
      
      const newLesson = {
        slug: `lesson-${uniquePathId}`,
        order: Number(lessonCount),
        title: `Lesson ${lessonCount}`,
        files: []
      };

      const updatedManifest = {
        ...course.manifest,
        modules: course.manifest.modules.map((module: any, index: number) => {
          if (index === moduleIndex) {
            return {
              ...module,
              lessons: [...module.lessons, newLesson]
            };
          }
          return module;
        })
      };

      await updateCourse({ manifest: updatedManifest });
      
      // Mark this module as having a new lesson
      setModuleWithNewLesson(moduleIndex);
      
      // Clear the flag after a short delay
      setTimeout(() => setModuleWithNewLesson(null), 100);
      
      toast.success("Lesson created successfully");
    } catch (error) {
      console.error("Error adding lesson:", error);
    }
  };

  const addFile = async (moduleIndex: number, lessonIndex: number, fileType: string) => {
    if (!course?.manifest || !course.manifest.modules[moduleIndex]) return;

    try {
      // Remove ALL untitled files before creating a new one
      let workingManifest = course.manifest;
      if (course?.manifest) {
        workingManifest = {
          ...course.manifest,
          modules: course.manifest.modules.map((module: any, mIndex: number) => {
            return {
              ...module,
              lessons: module.lessons.map((lesson: any, lIndex: number) => {
                return {
                  ...lesson,
                  files: lesson.files.filter((file: any) => file.title !== "")
                };
              })
            };
          })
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
      const baseTitle = `New ${fileType.charAt(0).toUpperCase() + fileType.slice(1)}`;
      const timestamp = Date.now();
      const uniqueTitle = `${baseTitle} ${timestamp}`;
      const sanitizedTitle = uniqueTitle.toLowerCase().replace(/[^a-z0-9]/g, '-');
      
      // Use lessonSlug instead of lesson title for path
      const initialPath = `${currentModule.slug}/${lessonSlug}/${sanitizedTitle}.html`;

      const newFile = {
        path: initialPath,
        type: fileType,
        order: currentLesson.files.length + 1,
        title: ""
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
                    files: [...lesson.files, newFile]
                  };
                }
                return lesson;
              })
            };
          }
          return module;
        })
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
        file: newFile
      });

      // Mark this lesson as having a new file
      setLessonWithNewFile({ moduleIndex, lessonIndex });
      
      // Clear the flag after a short delay
      setTimeout(() => setLessonWithNewFile(null), 100);

      toast.success("File created successfully");

    } catch (error) {
      console.error("Error adding file:", error);
      toast.error("Failed to create file");
    }
  };

  // Add state to track attachments marked for deletion
  const [attachmentsToDelete, setAttachmentsToDelete] = useState<Array<{
    moduleIndex: number;
    lessonIndex: number;
    fileIndex: number;
    attachmentIndex: number;
    attachment: any;
  }>>([]);

  // Add state to track hidden attachment indexes for the current file
  const [hiddenAttachmentIndexes, setHiddenAttachmentIndexes] = useState<Set<number>>(new Set());

  // Add isUploading state
  const [isUploading, setIsUploading] = useState(false);

  // Update the saveFile function logic:
  const saveFile = async (title: string, content: string | any) => {
    setIsUploading(true);
    // Remove setIsUpdatingSameFile(true);
    if (!selectedFile || !course?.manifest) return;

    // Helper function to remove file extension from title
    const removeFileExtension = (filename: string): string => {
      return filename.replace(/\.[^/.]+$/, ''); // Remove everything after the last dot
    };

    try {
      const { moduleIndex, lessonIndex, fileIndex } = selectedFile;
      const currentFile = course.manifest.modules[moduleIndex].lessons[lessonIndex].files[fileIndex];
      
      // Check for duplicate titles in the same lesson
      const currentLesson = course.manifest.modules[moduleIndex].lessons[lessonIndex];
      const existingFiles = currentLesson.files || [];
      const duplicateFile = existingFiles.find((file: any, index: number) => 
        file.title === title && index !== fileIndex
      );
      
      if (duplicateFile) {
        toast.error(`A file with the title "${title}" already exists in this lesson`);
        return;
      }

      // Generate new path based on the title
      const currentModule = course.manifest.modules[moduleIndex];

      // Use lesson slug instead of lesson title for path
      const lessonSlug = currentLesson.slug || currentLesson.id;
      const sanitizedTitle = title.toLowerCase().replace(/[^a-z0-9]/g, '-');
      const newPath = `${currentModule.slug}/${lessonSlug}/${sanitizedTitle}.html`;

      // Check if this is a video file
      const isVideoFile = currentFile.type === 'video';
      
      // Handle content structure - content can be a string or an object with content and attachments
      let fileContent: string;
      let attachments: any[] = [];
      
      if (typeof content === 'object' && content !== null) {
        // Content is an object with content and attachments
        fileContent = content.content || '';
        attachments = content.attachments || [];
      } else {
        // Content is a string
        fileContent = content || '';
      }
      
      // Remove the unused variable and simplify:
      const defaultTitles = ['New Lecture', 'New Video', 'New Quiz', 'New Assignment'];
      const isNowRealTitle = !defaultTitles.includes(title);
      const hasContent = isVideoFile ? content && content.content : fileContent && fileContent !== "<p>Enter your content here...</p>";
      const titleChanged = currentFile.title !== title;
      const pathChanged = currentFile.path !== newPath;

      // Create/update file if user has given it a real name OR added content
      if ((titleChanged && isNowRealTitle) || hasContent) {
        
        if (isVideoFile) {
          // For video files, the content is now a file key from chunked upload
          const cleanTitle = removeFileExtension(title);
          const requestData = {
            path: newPath.replace('.html', '.json'),
            fileType: "video",
            fileTitle: cleanTitle,
            // content is now the file key from chunked upload
            content: content.path || content // Use the file key as content
          };

          try {
            // Use uploadFile with the file key instead of base64 content
            await uploadFile(course.courseId, requestData.path, requestData.content, requestData.fileTitle, 'video/mp4', requestData.fileType);
          } catch (uploadError) {
            console.error("Error uploading video:", uploadError);
            toast.error("Failed to save video");
            return;
          }
        } else {
          // For text files, use the existing uploadFile structure
          const cleanTitle = removeFileExtension(title);
          const finalContent = hasContent ? fileContent : `<h1>${title}</h1>`;
          
          if (pathChanged) {
            // Path changed - use renameFile to move the file
            try {
              await renameFile(course.courseId, currentFile.path, newPath, finalContent, cleanTitle);
            } catch (renameError) {
              console.error("Error renaming file:", renameError);
              toast.error("Failed to save file");
              return;
            }
          } else {
            // Same path, just update content
            try {
              await uploadFile(course.courseId, newPath, finalContent, cleanTitle, 'text/html');
            } catch (uploadError) {
              console.error("Error uploading to Digital Ocean:", uploadError);
              toast.error("Failed to save file");
              return;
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
              .replace(/[^a-z0-9.-]/g, '-') // Replace invalid chars with dash
              .replace(/-+/g, '-') // Replace multiple dashes with single dash
              .replace(/^-|-$/g, ''); // Remove leading/trailing dashes
            
            // Create unique attachment path by including file identifier
            // Use the file's sanitized title as a unique identifier
            const fileIdentifier = title.toLowerCase().replace(/[^a-z0-9]/g, '-');
            const attachmentPath = `${currentModule.slug}/${currentLesson.slug}/attachments/${fileIdentifier}/${sanitizedFilename}`;

            console.log('Upload details:', {
              originalName: attachment.name,
              sanitizedName: sanitizedFilename,
              fileIdentifier: fileIdentifier,
              fullPath: attachmentPath
            });
            
            // Convert file to base64
            const reader = new FileReader();
            const base64Promise = new Promise<string>((resolve) => {
              reader.onload = () => {
                const base64 = (reader.result as string).split(',')[1]; // Remove data:application/...;base64, prefix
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
              url: uploadResponse.data.url // Store the URL from the response
            });
          } catch (error) {
            console.error(`Error uploading attachment ${attachment.name}:`, error);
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
                  return {
                    ...lesson,
                    files: lesson.files.map((file: any, fIndex: number) => {
                      if (fIndex === fileIndex) {
                        // Get existing attachments that weren't marked for deletion
                        const existingAttachments = currentFile.attachments || [];
                        const attachmentsToKeep = existingAttachments.filter((_: any, aIndex: number) => {
                          return !attachmentsToDelete.some(deletion => 
                            deletion.moduleIndex === moduleIndex &&
                            deletion.lessonIndex === lessonIndex &&
                            deletion.fileIndex === fileIndex &&
                            deletion.attachmentIndex === aIndex
                          );
                        });
                        
                        // Combine kept attachments with new uploaded attachments
                        const allAttachments = [...attachmentsToKeep, ...uploadedAttachments];
                        
                        return {
                          ...file,
                          title: title, // Keep original title in manifest
                          path: isVideoFile ? newPath.replace('.html', '.json') : newPath,
                          attachments: allAttachments.length > 0 ? allAttachments : undefined
                        };
                      }
                      return file;
                    })
                  };
                }
                return lesson;
              })
            };
          }
          return module;
        })
      };

      await updateCourse({ manifest: updatedManifest });
      toast.success("File saved successfully");
      
      // Update the selectedFile to reflect the new path, attachments, and manifest data
      const updatedFile = updatedManifest.modules[moduleIndex].lessons[lessonIndex].files[fileIndex];
      setSelectedFile({
        ...selectedFile,
        file: {
          ...updatedFile,
          title: title,
          path: isVideoFile ? newPath.replace('.html', '.json') : newPath,
          attachments: updatedFile.attachments // Use the fresh attachments from manifest
        }
      });
      
      // Update the selectedFileContent with the new content immediately
      if (isVideoFile) {
        // For video files, reload from Digital Ocean to get the processed video data
        try {
          const videoData = await getFile(course.courseId, newPath.replace('.html', '.json'));
          if (videoData && videoData.data && videoData.data.content) {
            try {
              // Parse the JSON content to get video metadata
              const parsedVideoData = JSON.parse(videoData.data.content);
              setSelectedFileContent(parsedVideoData);
              console.log('Video data reloaded successfully:', parsedVideoData);
            } catch (parseError) {
              console.error("Error parsing reloaded video data:", parseError);
              setSelectedFileContent(null);
            }
          } else {
            console.error("No video data found in response:", videoData);
            setSelectedFileContent(null);
          }
        } catch (error) {
          console.error("Error reloading video content:", error);
        }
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
            const deleteResult = await deleteFileFromDO(course.courseId, attachment.path);
          } catch (error) {
            console.error(`Error deleting attachment ${attachment.name}:`, error);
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
  const [bucketName, setBucketName] = useState<string>('');

  // Extract bucket name from course data
  useEffect(() => {
    if (course?.bucketUrl) {
      try {
        const url = new URL(course.bucketUrl);
        const bucketFromUrl = url.hostname.split('.')[0];
        setBucketName(bucketFromUrl);
      } catch (error) {
        console.error('Error parsing bucket URL:', error);
      }
    }
  }, [course?.bucketUrl]);

  // Update handleSelectFile to remove ALL untitled files when clicking off
  const handleSelectFile = async (moduleIndex: number, lessonIndex: number, fileIndex: number, file: any) => {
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
                files: lesson.files.filter((file: any) => file.title !== "")
              };
            })
          };
        })
      };

      // Update the database
      await updateCourse({ manifest: updatedManifest });
      console.log("Removed all untitled files when switching");
    }

    // Check if this is a placeholder file
    const placeholder = placeholderFiles.find(p => 
      p.moduleIndex === moduleIndex && 
      p.lessonIndex === lessonIndex && 
      p.fileIndex === fileIndex - (course?.manifest?.modules[moduleIndex]?.lessons[lessonIndex]?.files?.length || 0)
    );

    if (placeholder) {
      setSelectedFile({
        moduleIndex,
        lessonIndex,
        fileIndex,
        file: placeholder.file,
        isPlaceholder: true,
        placeholderId: placeholder.id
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
        
        // Check if this is a video file
        const isVideoFile = file.type === 'video';
        
        if (isVideoFile) {
          // For video files, parse the JSON content to get video metadata
          try {
            const videoData = JSON.parse(fileResponse.data.content);
            setSelectedFileContent(videoData);
          } catch (parseError) {
            console.error("Error parsing video data:", parseError);
            setSelectedFileContent(null);
          }
        } else {
          // For text files, use the content directly
          setSelectedFileContent(fileResponse.data.content);
        }
      } catch (error) {
        console.error("Error loading file content:", error);
        // Set default content if file doesn't exist yet
        const isVideoFile = file.type === 'video';
        if (isVideoFile) {
          setSelectedFileContent(null);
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
                files: lesson.files.filter((file: any) => file.title !== "")
              };
            })
          };
        })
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
  }, [selectedFile?.moduleIndex, selectedFile?.lessonIndex, selectedFile?.fileIndex]);

  const updateModuleTitle = async (moduleIndex: number, newTitle: string) => {
    if (!course?.manifest) return;

    try {
      const updatedManifest = {
        ...course.manifest,
        modules: course.manifest.modules.map((module: any, index: number) => {
          if (index === moduleIndex) {
            return {
              ...module,
              title: newTitle
            };
          }
          return module;
        })
      };

      await updateCourse({ manifest: updatedManifest });
    } catch (error) {
      console.error("Error updating module title:", error);
    }
  };

  const updateLessonTitle = async (moduleIndex: number, lessonIndex: number, newTitle: string) => {
    if (!course?.manifest) return;

    try {
      const updatedManifest = {
        ...course.manifest,
        modules: course.manifest.modules.map((module: any, mIndex: number) => {
          if (mIndex === moduleIndex) {
            return {
              ...module,
              lessons: module.lessons.map((lesson: any, lIndex: number) => {
                if (lIndex === lessonIndex) {
                  return {
                    ...lesson,
                    title: newTitle
                  };
                }
                return lesson;
              })
            };
          }
          return module;
        })
      };

      await updateCourse({ manifest: updatedManifest });
    } catch (error) {
      console.error("Error updating lesson title:", error);
    }
  };

  const deleteFile = async (moduleIndex: number, lessonIndex: number, fileIndex: number) => {
    if (!course?.manifest) return;

    try {
      const currentFile = course.manifest.modules[moduleIndex].lessons[lessonIndex].files[fileIndex];
      const currentModule = course.manifest.modules[moduleIndex];
      const currentLesson = currentModule.lessons[lessonIndex];
      
      
      // Delete main file from Digital Ocean
      if (currentFile.path) {
        try {
          const deleteResult = await deleteFileFromDO(course.courseId, currentFile.path);
        } catch (error) {
          console.error("Error deleting main file from Digital Ocean:", error);
        }
      }
      
      // Delete attachments using manifest data
      if (currentFile.attachments && currentFile.attachments.length > 0) {
        for (const attachment of currentFile.attachments) {
          if (attachment.path) {
            try {
              const deleteResult = await deleteFileFromDO(course.courseId, attachment.path);
            } catch (error) {
              console.error(`Error deleting attachment ${attachment.name}:`, error);
              console.error(`Error details:`, (error as any).response?.data || (error as Error).message);
            }
          } else {
            console.log('❌ No path found for attachment:', attachment);
          }
        }
      } else {
        console.log('No attachments found in manifest for this file');
      }
      
      // Remove file from manifest
      const updatedManifest = {
        ...course.manifest,
        modules: course.manifest.modules.map((module: any, mIndex: number) => {
          if (mIndex === moduleIndex) {
            return {
              ...module,
              lessons: module.lessons.map((lesson: any, lIndex: number) => {
                if (lIndex === lessonIndex) {
                  return {
                    ...lesson,
                    files: lesson.files.filter((_: any, fIndex: number) => fIndex !== fileIndex)
                  };
                }
                return lesson;
              })
            };
          }
          return module;
        })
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
  if (!course?.manifest) return;

  try {
    const currentModule = course.manifest.modules[moduleIndex];
    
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
                console.error(`Error deleting attachment ${attachment.name}:`, error);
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
        console.error(`Error deleting lesson folder ${lessonFolderPath}:`, error);
      }
    }
    
    // Delete the module folder itself (if it exists)
    try {
      await deleteFileFromDO(course.courseId, currentModule.slug);
    } catch (error) {
      console.error(`Error deleting module folder ${currentModule.slug}:`, error);
    }
    
    // Remove module from manifest and reorder remaining modules
    const updatedManifest = {
      ...course.manifest,
      modules: course.manifest.modules
        .filter((_: any, index: number) => index !== moduleIndex)
        .map((module: any, newIndex: number) => {
          const newOrder = newIndex + 1;
          const isDefaultTitle = !module.title.match(/^Module \d+$/);
          
          return {
            ...module,
            order: newOrder,
            title: isDefaultTitle ? module.title : `Module ${newOrder}`
          };
        })
    };

    await updateCourse({ manifest: updatedManifest });
    toast.success("Module deleted successfully");
  } catch (error) {
    console.error("Error deleting module:", error);
    toast.error("Failed to delete module");
  }
};

const deleteLesson = async (moduleIndex: number, lessonIndex: number) => {
  if (!course?.manifest) return;

  try {
    const currentLesson = course.manifest.modules[moduleIndex].lessons[lessonIndex];
    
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
              console.error(`Error deleting attachment ${attachment.name}:`, error);
            }
          }
        }
      }
    }
    
    // Remove lesson from manifest and reorder remaining lessons
    const updatedManifest = {
      ...course.manifest,
      modules: course.manifest.modules.map((module: any, mIndex: number) => {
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
                  title: isDefaultTitle ? lesson.title : `Lesson ${newOrder}`
                };
              })
          };
        }
        return module;
      })
    };

    await updateCourse({ manifest: updatedManifest });
    toast.success("Lesson deleted successfully");
  } catch (error) {
    console.error("Error deleting lesson:", error);
    toast.error("Failed to delete lesson");
  }
};

  // Update the deleteAttachment function to mark attachments as hidden
  const deleteAttachment = async (moduleIndex: number, lessonIndex: number, fileIndex: number, attachmentIndex: number) => {
    if (!course?.manifest) return;

    const currentFile = course.manifest.modules[moduleIndex].lessons[lessonIndex].files[fileIndex];
    const attachment = currentFile.attachments?.[attachmentIndex];
    
    if (!attachment) {
      console.error("Attachment not found");
      return;
    }


    // Add to the list of attachments to delete
    setAttachmentsToDelete(prev => [...prev, {
      moduleIndex,
      lessonIndex,
      fileIndex,
      attachmentIndex,
      attachment
    }]);

    // Mark this attachment as hidden for deletion
    setHiddenAttachmentIndexes(prev => new Set([...prev, attachmentIndex]));
  };

  // Add the order update functions
  const updateModuleOrder = async (reorderedModules: any[]) => {
    if (!course?.manifest) return;

    try {
      const updatedManifest = {
        ...course.manifest,
        modules: reorderedModules
      };

      await updateCourse({ manifest: updatedManifest });
      console.log('✅ Module order updated successfully');
    } catch (error) {
      console.error("Error updating module order:", error);
      toast.error("Failed to update module order");
    }
  };

  const updateLessonOrder = async (moduleIndex: number, reorderedLessons: any[]) => {
    if (!course?.manifest) return;

    try {
      const updatedManifest = {
        ...course.manifest,
        modules: course.manifest.modules.map((module: any, index: number) => {
          if (index === moduleIndex) {
            return {
              ...module,
              lessons: reorderedLessons
            };
          }
          return module;
        })
      };

      await updateCourse({ manifest: updatedManifest });
      console.log('✅ Lesson order updated successfully');
    } catch (error) {
      console.error("Error updating lesson order:", error);
      toast.error("Failed to update lesson order");
    }
  };

  const updateFileOrder = async (moduleIndex: number, lessonIndex: number, reorderedFiles: any[]) => {
    if (!course?.manifest) return;

    try {
      const updatedManifest = {
        ...course.manifest,
        modules: course.manifest.modules.map((module: any, index: number) => {
          if (index === moduleIndex) {
            return {
              ...module,
              lessons: module.lessons.map((lesson: any, lessonIdx: number) => {
                if (lessonIdx === lessonIndex) {
                  return {
                    ...lesson,
                    files: reorderedFiles
                  };
                }
                return lesson;
              })
            };
          }
          return module;
        })
      };

      await updateCourse({ manifest: updatedManifest });
      console.log('✅ File order updated successfully');
    } catch (error) {
      console.error("Error updating file order:", error);
      toast.error("Failed to update file order");
    }
  };

  // Set the course URL on client side
  useEffect(() => {
    if (typeof window !== 'undefined') {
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

  return (
    <div className="flex h-screen">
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
      <main className="flex-1 min-w-0 flex flex-col">
        <Header>
          <div>
            <h5 className="font-semibold text-base text-black">
              Course Editor
            </h5>
          </div>
        </Header>
        
        <div className="flex-1 overflow-y-auto">
          <div className="px-4 py-6">
            <Tabs className="flex flex-col h-full" defaultValue="lesson">
              <div className="flex justify-between items-center mb-4">
                <TabsList className="rounded">
                  <TabsTrigger className="text-xs h-8 w-30 rounded" value="lesson">
                    Lesson Editor
                  </TabsTrigger>
                  <TabsTrigger className="text-xs h-8 w-30 rounded" value="exam">
                    Exam
                  </TabsTrigger>
                </TabsList>
                <div className="flex gap-3">
                  <Select defaultValue="self-paced">
                    <SelectTrigger size="sm">
                      <SelectValue placeholder="Self-paced" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="self-paced">Self-paced</SelectItem>
                      <SelectItem value="instructor-led">Instructor-led</SelectItem>
                      <SelectItem value="cohort">Cohort</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="secondary" onClick={() => setShareModalOpen(true)}>
                    <Share2 /> Share
                  </Button>
                </div>
              </div>
              
              <TabsContent value="lesson" className="flex-1 flex flex-col min-h-0">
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
                        deleteAttachment(selectedFile.moduleIndex, selectedFile.lessonIndex, selectedFile.fileIndex, attachmentIndex)
                      }
                      hiddenAttachmentIndexes={hiddenAttachmentIndexes}
                      courseId={courseId} // Pass the courseId
                      isUploading={isUploading} // Pass the isUploading prop
                      bucketName={bucketName} // Pass the bucket name
                    />
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <p>Select a file to edit or add a new file</p>
                  </div>
                )}
              </TabsContent>
              <TabsContent value="assignments">Assignments tab</TabsContent>
              <TabsContent value="exam">
                <ExamContent />
              </TabsContent>
            </Tabs>
          </div>
        </div>
        
        <div className="flex justify-between px-6 py-2 bg-white border-t">
          <Button variant="outline" className="w-30" onClick={() => router.back()}>
            Back
          </Button>
          <Button className="w-30">Next</Button>
        </div>
      </main>

      <ShareModal
        open={shareModalOpen}
        onOpenChange={setShareModalOpen}
        courseUrl={courseUrl}
        copied={copied}
        onCopy={handleCopyUrl}
      />
    </div>
  );
}
