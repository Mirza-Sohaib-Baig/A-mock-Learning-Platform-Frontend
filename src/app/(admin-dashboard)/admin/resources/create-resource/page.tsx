"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, usePathname } from "next/navigation";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { CircleChevronLeft } from "lucide-react";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { AlertCircleIcon, ImageIcon, UploadIcon, XIcon } from "lucide-react";
import Image from "next/image";
import { LoadingOverlay } from "../_components/loading-overlay";

import { useCoursesList } from "@/hooks/use-courses";
import { useFileUpload } from "@/hooks/use-file-upload";
import { useCreateResource, useResourceCategories, useResourceFormats } from "@/hooks/use-resources";
import { CreateResourceRequest } from "@/services/resources-api";
import { videoUploadService } from "@/services/video-upload-service";
import { isSingleFileFormat, isMultiFileFormat, isTextFormat, validateFileForFormat, getResourcesBucketName } from "@/lib/resource-utils";
import { ContentEditor } from "./_components/content-editor";
import {
    CreateResourceFormData,
    createResourceSchema,
} from "./schema";
import { useAuth } from "@/hooks/use-auth";
import { isSuperadminFromWhoami } from "@/lib/whoami-permissions";
import { useAllOrganizations } from "@/hooks/use-organizations";
import { useCourseById } from "@/hooks/use-courses";
import { getResourcesBasePath } from "@/lib/route-utils";

export default function CreateResource() {
  const router = useRouter();
  const pathname = usePathname();
  const resourcesBasePath = getResourcesBasePath(pathname);
  const { whoamiUser } = useAuth();
  const isSuperAdmin = isSuperadminFromWhoami(whoamiUser);
  
  // Fetch organizations only if super admin
  const { data: organizationsList, isLoading: organizationsLoading } = useAllOrganizations(isSuperAdmin);
  
  // State for selected organization
  const [selectedOrganizationId, setSelectedOrganizationId] = useState<string>("");
  
  const createResource = useCreateResource();
  const { data: categories, isLoading: isLoadingCategories, error: categoriesError } = useResourceCategories();
  const { data: formats, isLoading: isLoadingFormats, error: formatsError } = useResourceFormats();
  const { data: courses, isLoading: isLoadingCourses, error: coursesError } = useCoursesList();
  
  // Upload progress state
  const [uploadProgress, setUploadProgress] = useState<{
    isUploading: boolean;
    progress: number;
    message: string;
  }>({
    isUploading: false,
    progress: 0,
    message: '',
  });
  
  // File upload hook for images
  const {
    files: imageFiles,
    errors: imageErrors,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    openFileDialog,
    removeFile,
    getInputProps,
  } = useFileUpload({
    accept: "image/svg+xml,image/png,image/jpeg,image/jpg,image/gif",
    maxSize: 5 * 1024 * 1024, // 5MB
    multiple: true,
    maxFiles: 6,
  });

  // File upload hooks for different file types
  const {
    files: pdfFiles,
    errors: pdfErrors,
    handleDrop: handlePdfDrop,
    handleDragEnter: handlePdfDragEnter,
    handleDragLeave: handlePdfDragLeave,
    handleDragOver: handlePdfDragOver,
    openFileDialog: openPdfDialog,
    removeFile: removePdfFile,
    getInputProps: getPdfInputProps,
  } = useFileUpload({
    accept: "application/pdf",
    maxSize: 50 * 1024 * 1024, // 50MB
    multiple: false,
    maxFiles: 1,
  });

  const {
    files: audioFiles,
    errors: audioErrors,
    handleDrop: handleAudioDrop,
    handleDragEnter: handleAudioDragEnter,
    handleDragLeave: handleAudioDragLeave,
    handleDragOver: handleAudioDragOver,
    openFileDialog: openAudioDialog,
    removeFile: removeAudioFile,
    getInputProps: getAudioInputProps,
  } = useFileUpload({
    accept: "audio/*",
    maxSize: 100 * 1024 * 1024, // 100MB
    multiple: false,
    maxFiles: 1,
  });

  const {
    files: documentFiles,
    errors: documentErrors,
    handleDrop: handleDocumentDrop,
    handleDragEnter: handleDocumentDragEnter,
    handleDragLeave: handleDocumentDragLeave,
    handleDragOver: handleDocumentDragOver,
    openFileDialog: openDocumentDialog,
    removeFile: removeDocumentFile,
    getInputProps: getDocumentInputProps,
  } = useFileUpload({
    accept: ".doc,.docx,.txt,.rtf",
    maxSize: 20 * 1024 * 1024, // 20MB
    multiple: false,
    maxFiles: 1,
  });

  const {
    files: videoFiles,
    errors: videoErrors,
    handleDrop: handleVideoDrop,
    handleDragEnter: handleVideoDragEnter,
    handleDragLeave: handleVideoDragLeave,
    handleDragOver: handleVideoDragOver,
    openFileDialog: openVideoDialog,
    removeFile: removeVideoFile,
    getInputProps: getVideoInputProps,
  } = useFileUpload({
    accept: "video/*",
    maxSize: 500 * 1024 * 1024, // 500MB
    multiple: false,
    maxFiles: 1,
  });

  // Ensure we have arrays, fallback to empty arrays if not
  const categoriesArray = Array.isArray(categories) ? categories : [];
  const formatsArray = Array.isArray(formats) ? formats : [];
  const coursesArray = Array.isArray(courses) ? courses : [];

  // Fallback options if API fails
  const fallbackCategories = [
    { categoryId: "tech", name: "Technology" },
    { categoryId: "science", name: "Science" },
    { categoryId: "business", name: "Business" },
  ];
  
  const fallbackFormats = [
    { value: "article", label: "Article" },
    { value: "video", label: "Video" },
    { value: "pdf", label: "PDF" },
    { value: "document", label: "Document" },
    { value: "image", label: "Image" },
    { value: "audio", label: "Audio" },
    { value: "link", label: "Link" },
    { value: "other", label: "Other" },
  ];

  // Use fallback if API data is not available
  const displayCategories = categoriesArray.length > 0 ? categoriesArray : fallbackCategories;
  const displayFormats = formatsArray.length > 0 ? formatsArray : fallbackFormats;
  const displayCourses = coursesArray.length > 0 ? coursesArray : [];

  const form = useForm<CreateResourceFormData>({
    resolver: zodResolver(createResourceSchema),
    defaultValues: {
      title: "",
      tagCategory: undefined,
      formatType: "",
      relatedCourse: "",
      content: "",
      linkUrl: "",
      organizationId: "",
      imageAttachments: [],
      pdfFile: undefined,
      audioFile: undefined,
      documentFile: undefined,
      videoFile: undefined,
    },
  });

  const selectedFormat = form.watch("formatType");
  const selectedCourseId = form.watch("relatedCourse");
  
  // Fetch course details for organization validation (only if course is selected)
  const { course: selectedCourse, loading: isLoadingCourse } = useCourseById(selectedCourseId || "");
  
  // Validate organization matches course's organization when course is selected
  useEffect(() => {
    if (selectedCourseId && selectedCourse?.organizationId && selectedOrganizationId) {
      if (selectedOrganizationId !== selectedCourse.organizationId) {
        // Reset organization to match course's organization
        setSelectedOrganizationId(selectedCourse.organizationId);
        toast.error("Selected organization must match the course's organization");
      }
    } else if (selectedCourseId && selectedCourse?.organizationId && !selectedOrganizationId && isSuperAdmin) {
      // Auto-select course's organization if none selected
      setSelectedOrganizationId(selectedCourse.organizationId);
    }
  }, [selectedCourseId, selectedCourse?.organizationId, selectedOrganizationId, isSuperAdmin]);

  // Sync files from upload hooks to form state for validation
  useEffect(() => {
    form.setValue("imageAttachments", imageFiles, { shouldValidate: true });
  }, [imageFiles, form]);

  useEffect(() => {
    form.setValue("pdfFile", pdfFiles[0] || undefined, { shouldValidate: true });
  }, [pdfFiles, form]);

  useEffect(() => {
    form.setValue("audioFile", audioFiles[0] || undefined, { shouldValidate: true });
  }, [audioFiles, form]);

  useEffect(() => {
    form.setValue("documentFile", documentFiles[0] || undefined, { shouldValidate: true });
  }, [documentFiles, form]);

  useEffect(() => {
    form.setValue("videoFile", videoFiles[0] || undefined, { shouldValidate: true });
  }, [videoFiles, form]);

  const onSubmit = async (data: CreateResourceFormData) => {
    try {
      // Validate organization matches course's organization if course is selected
      if (selectedCourseId && selectedCourse?.organizationId && selectedOrganizationId) {
        if (selectedOrganizationId !== selectedCourse.organizationId) {
          toast.error("Selected organization must match the course's organization");
          return;
        }
      }
      
      // Build base request data
    const requestData: CreateResourceRequest = {
      title: data.title,
      format: data.formatType,
      courseId: data.relatedCourse,
      ...(data.tagCategory && data.tagCategory !== "undefined" && data.tagCategory !== "" && { categoryId: data.tagCategory }),
      // Only include organizationId for super admin
      ...(isSuperAdmin && selectedOrganizationId && { organizationId: selectedOrganizationId }),
    };

      // Handle text-based formats
      if (isTextFormat(data.formatType)) {
        if (data.formatType === "article" && data.content) {
          requestData.content = data.content;
        } else if (data.formatType === "link" && data.linkUrl) {
          requestData.content = data.linkUrl;
        } else if (data.formatType === "other" && data.content) {
          requestData.content = data.content;
        }
        
        // Create resource directly for text formats
    createResource.mutate(requestData, {
      onSuccess: () => {
        toast.success("Resource created successfully!");
        router.push(resourcesBasePath);
          },
          onError: (error: any) => {
            toast.error(error?.response?.data?.message || "Failed to create resource");
          },
        });
        return;
      }

      // Handle video format (upload only - all videos go through MUX)
      if (data.formatType === "video") {
        if (videoFiles.length > 0) {
          // Upload video file using the same service as course content videos
          const file = videoFiles[0];
          const validation = validateFileForFormat(file, data.formatType);
          if (!validation.valid) {
            toast.error(validation.error);
            return;
          }

          setUploadProgress({
            isUploading: true,
            progress: 0,
            message: "Uploading video file...",
          });
          
          try {
            // Use the exact same upload flow as course content videos
            const fileKey = await videoUploadService.uploadVideo(
              'resources', // Use resources as courseId identifier
              file,
              {
                title: data.title,
                path: `resources/${Date.now()}_${file.name}`,
                fileType: file.type,
              },
              getResourcesBucketName(), // Use stellar-resources bucket
              (progress) => {
                setUploadProgress(prev => ({
                  ...prev,
                  progress: progress.overall,
                  message: `Uploading video file... ${progress.overall}%`,
                }));
              }
            );
            
            // Set fileKey for video endpoint - this matches course content flow
            requestData.fileKey = fileKey;
            requestData.format = "video"; // Ensure format is set to "video"
            
            setUploadProgress(prev => ({
              ...prev,
              progress: 100,
              message: "Video uploaded! Creating resource and processing through MUX...",
            }));
          } catch (uploadError) {
            console.error('Video upload error:', uploadError);
            const errorMessage = uploadError instanceof Error ? uploadError.message : "Failed to upload video file";
            toast.error(`Video upload failed: ${errorMessage}`);
            setUploadProgress({
              isUploading: false,
              progress: 0,
              message: '',
            });
            return;
          }
        } else {
          toast.error("Please upload a video file for video resources");
          return;
        }
      }

      // Handle single-file formats (PDF, audio, document)
      if (isSingleFileFormat(data.formatType) && data.formatType !== "video") {
        let file: File | undefined;
        
        if (data.formatType === "pdf" && pdfFiles.length > 0) {
          file = pdfFiles[0];
        } else if (data.formatType === "audio" && audioFiles.length > 0) {
          file = audioFiles[0];
        } else if (data.formatType === "document" && documentFiles.length > 0) {
          file = documentFiles[0];
        }

        if (file) {
          const validation = validateFileForFormat(file, data.formatType);
          if (!validation.valid) {
            toast.error(validation.error);
            return;
          }

          setUploadProgress({
            isUploading: true,
            progress: 0,
            message: `Uploading ${data.formatType} file...`,
          });
          
          try {
            const fileKey = await videoUploadService.uploadVideo(
              'resources', // Use resources as courseId for now
              file,
              {
                title: data.title,
                path: `resources/${Date.now()}_${file.name}`,
                fileType: file.type,
              },
              getResourcesBucketName(),
              (progress) => {
                setUploadProgress(prev => ({
                  ...prev,
                  progress: progress.overall,
                  message: `Uploading ${data.formatType} file... ${progress.overall}%`,
                }));
              }
            );
            
            requestData.fileKey = fileKey;
            setUploadProgress(prev => ({
              ...prev,
              progress: 100,
              message: `${data.formatType} file uploaded successfully!`,
            }));
          } catch (uploadError) {
            console.error('Upload error:', uploadError);
            toast.error(`Failed to upload ${data.formatType} file`);
            setUploadProgress({
              isUploading: false,
              progress: 0,
              message: '',
            });
            return;
          }
        }
      }

      // Handle multi-file formats (images) - use legacy flow
      if (isMultiFileFormat(data.formatType)) {
        if (data.formatType === "image" && imageFiles.length > 0) {
          requestData.images = imageFiles;
        }
      }

      // Create the resource
      setUploadProgress(prev => ({
        ...prev,
        message: data.formatType === "video" ? "Creating video resource..." : "Creating resource...",
      }));
      
      createResource.mutate(requestData, {
        onSuccess: () => {
          setUploadProgress({
            isUploading: false,
            progress: 0,
            message: '',
          });
          
          if (data.formatType === "video") {
            toast.success("Video resource created successfully! MUX will process your video for optimal streaming.");
          } else {
            toast.success("Resource created successfully!");
          }
          
          router.push(resourcesBasePath);
        },
        onError: (error: any) => {
          setUploadProgress({
            isUploading: false,
            progress: 0,
            message: '',
          });
          
          // Provide specific error messages for video endpoint issues
          const errorMessage = error?.response?.data?.message || error?.message || "Failed to create resource";
          
          if (data.formatType === "video") {
            if (errorMessage.includes("endpoint")) {
              toast.error("Video upload failed: Backend endpoint issue. Please try again.");
            } else if (errorMessage.includes("fileKey")) {
              toast.error("Video upload failed: File upload incomplete. Please try uploading again.");
            } else {
              toast.error(`Video resource creation failed: ${errorMessage}`);
            }
          } else {
            toast.error(errorMessage);
          }
      },
    });
    } catch (error) {
      console.error('Resource creation error:', error);
      toast.error("Failed to create resource");
    }
  };

  return (
    <>
      <LoadingOverlay 
        isVisible={createResource.isPending || uploadProgress.isUploading} 
        message={uploadProgress.isUploading ? uploadProgress.message : "Creating resource..."} 
      />
      
      {/* Upload Progress Indicator */}
      {uploadProgress.isUploading && (
        <div className="fixed top-4 right-4 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-4 min-w-[300px]">
          <div className="flex items-center gap-3">
            <div className="relative w-8 h-8">
              <div className="w-8 h-8 rounded-full border-2 border-gray-300"></div>
              <div className="absolute inset-0 w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin"></div>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">{uploadProgress.message}</p>
              <div className="mt-1 w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${uploadProgress.progress}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      )}
      <Header>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(resourcesBasePath)}
            className="text-gray-600 hover:text-gray-900"
          >
            <CircleChevronLeft className="h-4 w-4" />
          </Button>
          <h5 className="font-semibold text-base text-black">
            Create New Resource
          </h5>
        </div>
      </Header>

      <div className="flex min-h-screen bg-white">
        <div className="flex-1 p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid lg:grid-cols-2 gap-4">
                <div className="space-y-4 col-span-2">
                  {/* Resource Title */}
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Resource Title *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter resource title..."
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {/* Tag Category, Format Type, and Related Course Row */}
                  <div className="grid lg:grid-cols-2 gap-2">
                    {/* Category dropdown commented out for now */}
                    {/* <FormField
                      control={form.control}
                      name="tagCategory"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tag Category*</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            disabled={isLoadingCategories}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {displayCategories.map((category) => (
                                <SelectItem
                                  key={category.categoryId}
                                  value={category.categoryId}
                                >
                                  {category.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    /> */}

                    <FormField
                      control={form.control}
                      name="formatType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Format Type *</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            disabled={isLoadingFormats}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select format" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {displayFormats.map((format) => (
                                <SelectItem
                                  key={format.value}
                                  value={format.value}
                                >
                                  {format.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="relatedCourse"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Related Course *</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            disabled={isLoadingCourses}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select course" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {displayCourses.map((course) => (
                                <SelectItem
                                  key={course.courseId}
                                  value={course.courseId}
                                >
                                  {course.title}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>
              
              {/* Organization Selection - Only for Super Admin */}
              {isSuperAdmin && (
                <div className="grid lg:grid-cols-2 gap-4">
                  <div>
                    <FormField
                      control={form.control}
                      name="organizationId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Organization</FormLabel>
                          <Select
                            value={selectedOrganizationId}
                            onValueChange={(value) => {
                              setSelectedOrganizationId(value);
                              field.onChange(value);
                              
                              // Validate against course's organization if course is selected
                              if (selectedCourseId && selectedCourse?.organizationId && value !== selectedCourse.organizationId) {
                                toast.error("Selected organization must match the course's organization");
                                // Reset to course's organization
                                setSelectedOrganizationId(selectedCourse.organizationId);
                                field.onChange(selectedCourse.organizationId);
                              }
                            }}
                            disabled={organizationsLoading || isLoadingCourse}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder={organizationsLoading ? "Loading organizations..." : "Select Organization"} />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {organizationsLoading ? (
                                <SelectItem value="loading" disabled>
                                  Loading organizations...
                                </SelectItem>
                              ) : !organizationsList || organizationsList.length === 0 ? (
                                <SelectItem value="no-orgs" disabled>
                                  No organizations available
                                </SelectItem>
                              ) : (
                                organizationsList
                                  .filter((org) => {
                                    // If course is selected, only show course's organization
                                    if (selectedCourseId && selectedCourse?.organizationId) {
                                      return org.organizationId === selectedCourse.organizationId;
                                    }
                                    return true;
                                  })
                                  .map((org) => (
                                    <SelectItem key={org.organizationId} value={org.organizationId}>
                                      {org.name}
                                    </SelectItem>
                                  ))
                              )}
                            </SelectContent>
                          </Select>
                          {selectedCourseId && selectedCourse?.organizationId && (
                            <p className="text-xs text-gray-500 mt-1">
                              Organization must match the selected course's organization
                            </p>
                          )}
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              )}
              
              {/* Image Attachments - Only show for image format */}
              {selectedFormat === "image" && (
                <div className="grid lg:grid-cols-2 gap-4">
                  <div className="space-y-3 col-span-2">
                    <FormField
                      control={form.control}
                      name="imageAttachments"
                      render={() => (
                        <FormItem>
                          <FormLabel>Image Attachments *</FormLabel>
                          <FormControl>
                            <div className="flex flex-col gap-2">
                              {/* Drop area */}
                              <div
                                onDragEnter={handleDragEnter}
                                onDragLeave={handleDragLeave}
                                onDragOver={handleDragOver}
                                onDrop={handleDrop}
                                data-dragging={imageFiles.length > 0 || undefined}
                                className="border-input data-[dragging=true]:bg-accent/50 bg-accent has-[input:focus]:border-ring has-[input:focus]:ring-ring/50 relative flex min-h-52 flex-col items-center overflow-hidden rounded-lg border border-dashed p-4 transition-colors justify-center has-[input:focus]:ring-[3px]"
                              >
                                <input
                                  {...getInputProps()}
                                  className="sr-only"
                                  aria-label="Upload image file"
                                />
                                {imageFiles.length > 0 ? (
                                  <div className="flex w-full flex-col gap-3">
                                    <div className="flex items-center justify-between gap-2">
                                      <h3 className="truncate text-sm font-medium">
                                        Uploaded Files ({imageFiles.length})
                                      </h3>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={openFileDialog}
                                        disabled={imageFiles.length >= 6}
                                        type="button"
                                      >
                                        <UploadIcon
                                          className="-ms-0.5 size-3.5 opacity-60"
                                          aria-hidden="true"
                                        />
                                        Add more
                                      </Button>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 md:grid-cols-6">
                                      {imageFiles.map((file) => (
                                        <div
                                          key={file.id}
                                          className="bg-accent relative aspect-square rounded-md"
                                        >
                                          <Image
                                            src={file.preview}
                                            alt={file.name}
                                            className="size-full rounded-[inherit] object-cover"
                                            width={100}
                                            height={100}
                                          />
                                          <Button
                                            onClick={() => removeFile(file.id)}
                                            size="icon"
                                            className="border-background focus-visible:border-background absolute -top-2 -right-2 size-6 rounded-full border-2 shadow-none"
                                            aria-label="Remove image"
                                            type="button"
                                          >
                                            <XIcon className="size-3.5" />
                                          </Button>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex flex-col items-center justify-center px-4 py-3 text-center">
                                    <div
                                      className="bg-background mb-2 flex size-11 shrink-0 items-center justify-center rounded-full border"
                                      aria-hidden="true"
                                    >
                                      <ImageIcon className="size-4 opacity-60" />
                                    </div>
                                    <p className="mb-1.5 text-sm font-medium">Drop your images here</p>
                                    <p className="text-muted-foreground text-xs">
                                      SVG, PNG, JPG or GIF (max. 5MB)
                                    </p>
                                    <Button variant="outline" className="mt-4" onClick={openFileDialog} type="button">
                                      <UploadIcon className="-ms-1 opacity-60" aria-hidden="true" />
                                      Select images
                                    </Button>
                                  </div>
                                )}
                              </div>

                              {imageErrors.length > 0 && (
                                <div
                                  className="text-destructive flex items-center gap-1 text-xs"
                                  role="alert"
                                >
                                  <AlertCircleIcon className="size-3 shrink-0" />
                                  <span>{imageErrors[0]}</span>
                                </div>
                              )}
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              )}
              
              {/* Format-specific content fields */}
              {selectedFormat === "article" && (
              <div className="space-y-2 h-full">
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Resource Content (Rich Text Editor) *
                      </FormLabel>
                      <FormControl>
                        <ContentEditor
                          onChange={field.onChange}
                            value={field.value || ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {selectedFormat === "link" && (
                <div className="space-y-2">
                  <FormField
                    control={form.control}
                    name="linkUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Link URL *</FormLabel>
                        <FormControl>
                          <Input
                            type="url"
                            placeholder="https://example.com"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {selectedFormat === "video" && (
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="videoFile"
                    render={() => (
                      <FormItem>
                        <FormLabel>Upload Video File *</FormLabel>
                        <p className="text-xs text-gray-500 mb-2">
                          Video will be uploaded using the same reliable system as course content videos. 
                          Files are processed through MUX for professional streaming with automatic optimization.
                        </p>
                        <FormControl>
                          <div
                            onDragEnter={handleVideoDragEnter}
                            onDragLeave={handleVideoDragLeave}
                            onDragOver={handleVideoDragOver}
                            onDrop={handleVideoDrop}
                            className="border-input bg-accent has-[input:focus]:border-ring has-[input:focus]:ring-ring/50 relative flex min-h-32 flex-col items-center overflow-hidden rounded-lg border border-dashed p-4 transition-colors justify-center has-[input:focus]:ring-[3px]"
                          >
                            <input
                              {...getVideoInputProps()}
                              className="sr-only"
                              aria-label="Upload video file"
                            />
                            {videoFiles.length > 0 ? (
                              <div className="flex w-full flex-col gap-2">
                                {videoFiles.map((file) => (
                                  <div key={file.id} className="flex items-center justify-between p-2 bg-white rounded">
                                    <span className="text-sm">{file.name}</span>
                                    <Button
                                      onClick={() => removeVideoFile(file.id)}
                                      size="icon"
                                      variant="ghost"
                                      type="button"
                                    >
                                      <XIcon className="size-4" />
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="flex flex-col items-center text-center">
                                <p className="text-sm">Drop video file here or click to select</p>
                                <Button variant="outline" className="mt-2" onClick={openVideoDialog} type="button">
                                  Select Video
                                </Button>
                              </div>
                            )}
                          </div>
                        </FormControl>
                        {videoErrors.length > 0 && (
                          <div className="text-destructive flex items-center gap-1 text-xs" role="alert">
                            <AlertCircleIcon className="size-3 shrink-0" />
                            <span>{videoErrors[0]}</span>
                          </div>
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {selectedFormat === "pdf" && (
                <div className="space-y-2">
                  <FormField
                    control={form.control}
                    name="pdfFile"
                    render={() => (
                      <FormItem>
                        <FormLabel>Upload PDF File *</FormLabel>
                        <FormControl>
                          <div
                            onDragEnter={handlePdfDragEnter}
                            onDragLeave={handlePdfDragLeave}
                            onDragOver={handlePdfDragOver}
                            onDrop={handlePdfDrop}
                            className="border-input bg-accent has-[input:focus]:border-ring has-[input:focus]:ring-ring/50 relative flex min-h-32 flex-col items-center overflow-hidden rounded-lg border border-dashed p-4 transition-colors justify-center has-[input:focus]:ring-[3px]"
                          >
                            <input
                              {...getPdfInputProps()}
                              className="sr-only"
                              aria-label="Upload PDF file"
                            />
                            {pdfFiles.length > 0 ? (
                              <div className="flex w-full flex-col gap-2">
                                {pdfFiles.map((file) => (
                                  <div key={file.id} className="flex items-center justify-between p-2 bg-white rounded">
                                    <span className="text-sm">{file.name}</span>
                                    <Button
                                      onClick={() => removePdfFile(file.id)}
                                      size="icon"
                                      variant="ghost"
                                      type="button"
                                    >
                                      <XIcon className="size-4" />
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="flex flex-col items-center text-center">
                                <p className="text-sm">Drop PDF file here or click to select</p>
                                <Button variant="outline" className="mt-2" onClick={openPdfDialog} type="button">
                                  Select PDF
                                </Button>
                              </div>
                            )}
                          </div>
                        </FormControl>
                        {pdfErrors.length > 0 && (
                          <div className="text-destructive flex items-center gap-1 text-xs" role="alert">
                            <AlertCircleIcon className="size-3 shrink-0" />
                            <span>{pdfErrors[0]}</span>
                          </div>
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {selectedFormat === "audio" && (
                <div className="space-y-2">
                  <FormField
                    control={form.control}
                    name="audioFile"
                    render={() => (
                      <FormItem>
                        <FormLabel>Upload Audio File *</FormLabel>
                        <FormControl>
                          <div
                            onDragEnter={handleAudioDragEnter}
                            onDragLeave={handleAudioDragLeave}
                            onDragOver={handleAudioDragOver}
                            onDrop={handleAudioDrop}
                            className="border-input bg-accent has-[input:focus]:border-ring has-[input:focus]:ring-ring/50 relative flex min-h-32 flex-col items-center overflow-hidden rounded-lg border border-dashed p-4 transition-colors justify-center has-[input:focus]:ring-[3px]"
                          >
                            <input
                              {...getAudioInputProps()}
                              className="sr-only"
                              aria-label="Upload audio file"
                            />
                            {audioFiles.length > 0 ? (
                              <div className="flex w-full flex-col gap-2">
                                {audioFiles.map((file) => (
                                  <div key={file.id} className="flex items-center justify-between p-2 bg-white rounded">
                                    <span className="text-sm">{file.name}</span>
                                    <Button
                                      onClick={() => removeAudioFile(file.id)}
                                      size="icon"
                                      variant="ghost"
                                      type="button"
                                    >
                                      <XIcon className="size-4" />
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="flex flex-col items-center text-center">
                                <p className="text-sm">Drop audio file here or click to select</p>
                                <Button variant="outline" className="mt-2" onClick={openAudioDialog} type="button">
                                  Select Audio
                                </Button>
                              </div>
                            )}
                          </div>
                        </FormControl>
                        {audioErrors.length > 0 && (
                          <div className="text-destructive flex items-center gap-1 text-xs" role="alert">
                            <AlertCircleIcon className="size-3 shrink-0" />
                            <span>{audioErrors[0]}</span>
                          </div>
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {selectedFormat === "document" && (
                <div className="space-y-2">
                  <FormField
                    control={form.control}
                    name="documentFile"
                    render={() => (
                      <FormItem>
                        <FormLabel>Upload Document File *</FormLabel>
                        <FormControl>
                          <div
                            onDragEnter={handleDocumentDragEnter}
                            onDragLeave={handleDocumentDragLeave}
                            onDragOver={handleDocumentDragOver}
                            onDrop={handleDocumentDrop}
                            className="border-input bg-accent has-[input:focus]:border-ring has-[input:focus]:ring-ring/50 relative flex min-h-32 flex-col items-center overflow-hidden rounded-lg border border-dashed p-4 transition-colors justify-center has-[input:focus]:ring-[3px]"
                          >
                            <input
                              {...getDocumentInputProps()}
                              className="sr-only"
                              aria-label="Upload document file"
                            />
                            {documentFiles.length > 0 ? (
                              <div className="flex w-full flex-col gap-2">
                                {documentFiles.map((file) => (
                                  <div key={file.id} className="flex items-center justify-between p-2 bg-white rounded">
                                    <span className="text-sm">{file.name}</span>
                                    <Button
                                      onClick={() => removeDocumentFile(file.id)}
                                      size="icon"
                                      variant="ghost"
                                      type="button"
                                    >
                                      <XIcon className="size-4" />
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="flex flex-col items-center text-center">
                                <p className="text-sm">Drop document file here or click to select</p>
                                <Button variant="outline" className="mt-2" onClick={openDocumentDialog} type="button">
                                  Select Document
                                </Button>
                              </div>
                            )}
                          </div>
                        </FormControl>
                        {documentErrors.length > 0 && (
                          <div className="text-destructive flex items-center gap-1 text-xs" role="alert">
                            <AlertCircleIcon className="size-3 shrink-0" />
                            <span>{documentErrors[0]}</span>
                          </div>
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {selectedFormat === "other" && (
                <div className="space-y-2 h-full">
                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Resource Content (Rich Text Editor)
                        </FormLabel>
                        <FormControl>
                          <ContentEditor
                            onChange={field.onChange}
                            value={field.value || ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              )}
              {/* Submit Button */}
              <div className="flex justify-end gap-3">
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => router.push(resourcesBasePath)}
                  disabled={createResource.isPending}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="w-30"
                  disabled={createResource.isPending || isLoadingFormats || isLoadingCourses || uploadProgress.isUploading}
                >
                  {uploadProgress.isUploading ? "Uploading..." : createResource.isPending ? "Creating..." : "Submit"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </>
  );
}
