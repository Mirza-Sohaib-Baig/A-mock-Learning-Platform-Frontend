"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { use } from "react";

import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { CircleChevronLeft, AlertCircleIcon, ImageIcon, UploadIcon, XIcon, FileText, Music, VideoIcon } from "lucide-react";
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

import { useCoursesList } from "@/hooks/use-courses";
import { useFileUpload } from "@/hooks/use-file-upload";
import { useUpdateResource, useResourceCategories, useResourceFormats, useResource } from "@/hooks/use-resources";
import { UpdateResourceRequest } from "@/services/resources-api";
import { videoUploadService } from "@/services/video-upload-service";
import { isSingleFileFormat, validateFileForFormat, getResourcesBucketName } from "@/lib/resource-utils";
import { LoadingOverlay } from "../_components/loading-overlay";
import { ContentEditor } from "../create-resource/_components/content-editor";
import {
    CreateResourceFormData,
    createResourceSchema,
} from "../create-resource/schema";
import {
    editResourceSchema,
    EditResourceFormData,
} from "./schema";

interface EditResourcePageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function EditResourcePage({ params }: EditResourcePageProps) {
  const router = useRouter();
  const { id } = use(params);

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

  // State to track if user wants to replace the current file
  const [showFileUpload, setShowFileUpload] = useState<{
    pdf: boolean;
    video: boolean;
    audio: boolean;
    document: boolean;
    image: boolean;
  }>({
    pdf: false,
    video: false,
    audio: false,
    document: false,
    image: false,
  });

  // File upload hooks for replacement files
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
    maxSize: 50 * 1024 * 1024, // 50MB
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
    accept: ".doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt",
    maxSize: 50 * 1024 * 1024, // 50MB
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
    multiple: false, // Single image replacement
    maxFiles: 1,
  });
  
  const updateResource = useUpdateResource();
  const { data: resource, isLoading: isLoadingResource, error: resourceError } = useResource(id);
  const { data: categories, isLoading: isLoadingCategories, error: categoriesError } = useResourceCategories();
  const { data: formats, isLoading: isLoadingFormats, error: formatsError } = useResourceFormats();
  const { data: courses, isLoading: isLoadingCourses, error: coursesError } = useCoursesList();
  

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
    { value: "audio", label: "Audio" },
    { value: "image", label: "Image" },
    { value: "link", label: "Link" },
    { value: "other", label: "Other" },
  ];

  // Use fallback if API data is not available
  const displayCategories = categoriesArray.length > 0 ? categoriesArray : fallbackCategories;
  const displayFormats = formatsArray.length > 0 ? formatsArray : fallbackFormats;
  const displayCourses = coursesArray.length > 0 ? coursesArray : [];

  const form = useForm<EditResourceFormData>({
    resolver: zodResolver(editResourceSchema),
    defaultValues: {
      title: "",
      tagCategory: undefined,
      formatType: "",
      relatedCourse: "",
      content: "",
      linkUrl: "",
      imageAttachments: [],
      pdfFile: undefined,
      audioFile: undefined,
      documentFile: undefined,
      videoFile: undefined,
    },
  });

  // Watch the selected format to show appropriate fields
  const selectedFormat = form.watch("formatType");

  // Update form when resource data is loaded
  useEffect(() => {
    if (resource && displayCategories.length > 0 && displayFormats.length > 0) {
      // Pre-fill form with existing resource data
      // Find the correct course by courseId to ensure proper selection
      const selectedCourseId = resource.courseId || "none";
      
      form.reset({
        title: resource.title,
        tagCategory: resource.categoryId,
        formatType: resource.format,
        relatedCourse: selectedCourseId,
        content: resource.content || "",
        linkUrl: resource.format === "link" ? resource.content || "" : "",
        imageAttachments: [],
        pdfFile: undefined,
        audioFile: undefined,
        documentFile: undefined,
        videoFile: undefined,
      });
      
    }
  }, [resource, displayCategories, displayFormats, form]);

  // Update form values when replacement files are selected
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

  useEffect(() => {
    form.setValue("imageAttachments", imageFiles, { shouldValidate: true });
  }, [imageFiles, form]);


  const onSubmit = async (data: EditResourceFormData) => {
    console.log('Form submitted with data:', data);
    console.log('Form errors:', form.formState.errors);
    
    // Check for validation errors
    if (Object.keys(form.formState.errors).length > 0) {
      console.error('Form validation errors:', form.formState.errors);
      toast.error("Please fix the form errors before submitting");
      return;
    }
    
    try {
      setUploadProgress({
        isUploading: true,
        progress: 0,
        message: "Preparing to update resource...",
      });

      // Build request data - only editable fields
      const requestData: UpdateResourceRequest = {
        title: data.title,
        format: data.formatType, // Keep format but it's disabled
        courseId: data.relatedCourse === "none" ? undefined : data.relatedCourse,
        ...(data.tagCategory && data.tagCategory !== "undefined" && data.tagCategory !== "" && { categoryId: data.tagCategory }),
      };

      // Handle content for text-based formats (article/other/link)
      if (data.formatType === "article" || data.formatType === "other") {
        requestData.content = data.content;
      } else if (data.formatType === "link") {
        requestData.linkUrl = data.linkUrl;
      }

      // Handle file replacement if a new file is uploaded
      let fileKey: string | undefined;

      if (isSingleFileFormat(data.formatType)) {
        let fileToUpload: File | undefined;

        // Get the appropriate replacement file based on format
        switch (data.formatType) {
          case "pdf":
            fileToUpload = pdfFiles[0];
            break;
          case "audio":
            fileToUpload = audioFiles[0];
            break;
          case "document":
            fileToUpload = documentFiles[0];
            break;
          case "video":
            fileToUpload = videoFiles[0];
            break;
        }

        if (fileToUpload) {
          const validation = validateFileForFormat(fileToUpload, data.formatType);
          if (!validation.valid) {
            toast.error(validation.error);
            setUploadProgress({ isUploading: false, progress: 0, message: '' });
            return;
          }

          setUploadProgress(prev => ({ 
            ...prev, 
            message: `Uploading replacement ${data.formatType} file...` 
          }));

          try {
            if (data.formatType === "video") {
              // Use video upload service for videos
              fileKey = await videoUploadService.uploadVideo(
                'resources',
                fileToUpload,
                {
                  title: data.title,
                  path: `resources/${Date.now()}_${fileToUpload.name}`,
                  fileType: fileToUpload.type,
                },
                getResourcesBucketName(),
                (progress) => {
                  setUploadProgress(prev => ({
                    ...prev,
                    progress: progress.overall,
                    message: `Uploading replacement video... ${progress.overall}%`,
                  }));
                }
              );
            } else {
              // Use generic upload service for other file types
              fileKey = await videoUploadService.uploadVideo(
                'resources',
                fileToUpload,
                {
                  title: data.title,
                  path: `resources/${Date.now()}_${fileToUpload.name}`,
                  fileType: fileToUpload.type,
                },
                getResourcesBucketName(),
                (progress) => {
                  setUploadProgress(prev => ({
                    ...prev,
                    progress: progress.overall,
                    message: `Uploading replacement ${data.formatType}... ${progress.overall}%`,
                  }));
                }
              );
            }

            requestData.fileKey = fileKey;
            setUploadProgress(prev => ({
              ...prev,
              progress: 100,
              message: "File uploaded! Updating resource...",
            }));
          } catch (uploadError) {
            console.error('Upload error:', uploadError);
            toast.error(`Failed to upload replacement ${data.formatType} file`);
            setUploadProgress({
              isUploading: false,
              progress: 0,
              message: '',
            });
            return;
          }
        }
      } else if (data.formatType === "image" && imageFiles.length > 0) {
        // Handle image replacement
        const file = imageFiles[0];
        const validation = validateFileForFormat(file, data.formatType);
        if (!validation.valid) {
          toast.error(validation.error);
          setUploadProgress({ isUploading: false, progress: 0, message: '' });
          return;
        }

        setUploadProgress(prev => ({ 
          ...prev, 
          message: "Uploading replacement image..." 
        }));

        try {
          fileKey = await videoUploadService.uploadVideo(
            'resources',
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
                message: `Uploading replacement image... ${progress.overall}%`,
              }));
            }
          );

          requestData.fileKey = fileKey;
          setUploadProgress(prev => ({
            ...prev,
            progress: 100,
            message: "Image uploaded! Updating resource...",
          }));
        } catch (uploadError) {
          console.error('Upload error:', uploadError);
          toast.error("Failed to upload replacement image");
          setUploadProgress({
            isUploading: false,
            progress: 0,
            message: '',
          });
          return;
        }
      }


      updateResource.mutate(
        { id, data: requestData },
        {
          onSuccess: () => {
            setUploadProgress({
              isUploading: false,
              progress: 0,
              message: '',
            });
            // Toast message is handled by the hook
            router.push("/admin/resources");
          },
          onError: (error: any) => {
            setUploadProgress({
              isUploading: false,
              progress: 0,
              message: '',
            });
            console.error('Update resource error:', error);
            // Error toast is handled by the hook
          }
        }
      );
    } catch (error: any) {
      console.error('Resource update error:', error);
      toast.error(error.message || "Failed to update resource");
      setUploadProgress({
        isUploading: false,
        progress: 0,
        message: '',
      });
    }
  };

  // Handle loading and error states
  if (isLoadingResource || isLoadingCategories || isLoadingFormats || !resource) {
    return (
      <>
        <Header>
          <div className="flex items-center gap-4">
            <h5 className="font-semibold text-base text-black">
              Edit Resource
            </h5>
          </div>
        </Header>
        <div className="flex min-h-screen bg-white">
          <div className="flex-1 p-6">
            <div className="animate-pulse space-y-6">
              <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              <div className="space-y-4">
                <div className="h-10 bg-gray-200 rounded"></div>
                <div className="h-10 bg-gray-200 rounded"></div>
                <div className="h-10 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (resourceError || !resource) {
    return (
      <>
        <Header>
          <div className="flex items-center gap-4">
            <h5 className="font-semibold text-base text-black">
              Edit Resource
            </h5>
          </div>
        </Header>
        <div className="flex min-h-screen bg-white">
          <div className="flex-1 p-6">
            <div className="text-center">
              <p className="text-red-600">Failed to load resource. Please try again.</p>
              <Button 
                onClick={() => router.push("/admin/resources")}
                className="mt-4"
              >
                Back to Resources
              </Button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <LoadingOverlay 
        isVisible={uploadProgress.isUploading || updateResource.isPending} 
        message={uploadProgress.message || (updateResource.isPending ? "Updating resource..." : "Loading...")} 
      />
      <Header>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/admin/resources")}
            className="text-gray-600 hover:text-gray-900"
          >
            <CircleChevronLeft className="h-4 w-4" />
          </Button>
          <h5 className="font-semibold text-base text-black">
            Edit Resource
          </h5>
        </div>
      </Header>

      <div className="flex min-h-screen bg-white">
        <div className="flex-1 p-6">
          <Form {...form}>
            <form 
              onSubmit={form.handleSubmit(
                (data) => {
                  console.log('Form submit handler called with data:', data);
                  onSubmit(data);
                },
                (errors) => {
                  console.error('Form validation errors:', errors);
                  toast.error("Please fix the form errors before submitting");
                }
              )} 
              className="space-y-6"
            >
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
                  <div className="grid lg:grid-cols-3 gap-2">
                        <FormField
                          control={form.control}
                          name="tagCategory"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Tag Category*</FormLabel>
                              <Select
                                key={`category-${resource?.resourceId}-${field.value}`}
                                onValueChange={field.onChange}
                                value={field.value}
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
                    />

                        <FormField
                          control={form.control}
                          name="formatType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Format Type</FormLabel>
                              <Select
                                key={`format-${resource?.resourceId}-${field.value}`}
                                onValueChange={field.onChange}
                                value={field.value}
                                disabled={true}
                              >
                            <FormControl>
                              <SelectTrigger className="w-full bg-gray-50">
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
                          <p className="text-xs text-gray-500 mt-1">Format type cannot be changed after creation</p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                        <FormField
                          control={form.control}
                          name="relatedCourse"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Related Course (Optional)</FormLabel>
                              <Select
                                key={`course-${resource?.resourceId}-${field.value}`}
                                onValueChange={field.onChange}
                                value={field.value}
                                disabled={isLoadingCourses}
                              >
                          <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select course" />
                              </SelectTrigger>
                          </FormControl>
                            <SelectContent>
                              <SelectItem value="none">No course</SelectItem>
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

                {selectedFormat === "image" && (
                  <div className="space-y-4 col-span-2">
                    {resource.directUrl && !showFileUpload.image ? (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <ImageIcon className="h-5 w-5 text-green-600 flex-shrink-0" />
                            <div>
                              <p className="text-sm font-medium text-gray-900">{resource.title}</p>
                              <p className="text-xs text-gray-500">Image File</p>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowFileUpload(prev => ({ ...prev, image: true }))}
                            type="button"
                            disabled={uploadProgress.isUploading || updateResource.isPending}
                          >
                            <XIcon className="h-4 w-4 mr-1" />
                            Replace
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <FormField
                        control={form.control}
                        name="imageAttachments"
                        render={() => (
                          <FormItem>
                            <FormLabel>Upload Image File *</FormLabel>
                            <FormControl>
                              <div
                                onDragEnter={handleDragEnter}
                                onDragLeave={handleDragLeave}
                                onDragOver={handleDragOver}
                                onDrop={handleDrop}
                                className="border-input bg-accent has-[input:focus]:border-ring has-[input:focus]:ring-ring/50 relative flex min-h-32 flex-col items-center overflow-hidden rounded-lg border border-dashed p-4 transition-colors justify-center has-[input:focus]:ring-[3px]"
                              >
                                <input
                                  {...getInputProps()}
                                  className="sr-only"
                                  aria-label="Upload image file"
                                  disabled={uploadProgress.isUploading || updateResource.isPending}
                                />
                                {imageFiles.length > 0 ? (
                                  <div className="flex w-full flex-col gap-3">
                                    <div className="flex items-center justify-between gap-2">
                                      <h3 className="truncate text-sm font-medium">
                                        New Image ({imageFiles[0].name})
                                      </h3>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => removeFile(imageFiles[0].id)}
                                        type="button"
                                        disabled={uploadProgress.isUploading || updateResource.isPending}
                                      >
                                        <XIcon className="-ms-0.5 size-3.5 opacity-60" aria-hidden="true" />
                                        Remove
                                      </Button>
                                    </div>
                                    <div className="flex items-center justify-center">
                                      <img
                                        src={imageFiles[0].preview}
                                        alt={imageFiles[0].name}
                                        className="h-24 w-24 object-cover rounded-lg"
                                      />
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex flex-col items-center justify-center px-4 py-3 text-center">
                                    <div
                                      className="bg-background mb-2 flex size-8 shrink-0 items-center justify-center rounded-full border"
                                      aria-hidden="true"
                                    >
                                      <ImageIcon className="size-3 opacity-60" />
                                    </div>
                                    <p className="mb-1 text-sm font-medium">Drop image here</p>
                                    <p className="text-muted-foreground text-xs">
                                      SVG, PNG, JPG or GIF (max. 5MB)
                                    </p>
                                    <Button variant="outline" className="mt-2" onClick={openFileDialog} type="button" size="sm" disabled={uploadProgress.isUploading || updateResource.isPending}>
                                      <UploadIcon className="-ms-1 opacity-60" aria-hidden="true" />
                                      Select image
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </FormControl>
                            {resource.directUrl && (
                              <div className="flex justify-end mt-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setShowFileUpload(prev => ({ ...prev, image: false }))}
                                  type="button"
                                  disabled={uploadProgress.isUploading || updateResource.isPending}
                                >
                                  Cancel - Keep existing file
                                </Button>
                              </div>
                            )}
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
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
                )}

                {/* File management for single-file formats */}
                {selectedFormat === "pdf" && (
                  <div className="space-y-4 col-span-2">
                    {resource.directUrl && !showFileUpload.pdf ? (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-red-600 flex-shrink-0" />
                            <div>
                              <p className="text-sm font-medium text-gray-900">{resource.title}</p>
                              <p className="text-xs text-gray-500">PDF File</p>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowFileUpload(prev => ({ ...prev, pdf: true }))}
                            type="button"
                            disabled={uploadProgress.isUploading || updateResource.isPending}
                          >
                            <XIcon className="h-4 w-4 mr-1" />
                            Replace
                          </Button>
                        </div>
                      </div>
                    ) : (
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
                                  disabled={uploadProgress.isUploading || updateResource.isPending}
                                />
                                {pdfFiles.length > 0 ? (
                                  <div className="flex w-full flex-col gap-3">
                                    <div className="flex items-center justify-between gap-2">
                                      <h3 className="truncate text-sm font-medium">
                                        New PDF ({pdfFiles[0].name})
                                      </h3>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => removePdfFile(pdfFiles[0].id)}
                                        type="button"
                                        disabled={uploadProgress.isUploading || updateResource.isPending}
                                      >
                                        <XIcon className="-ms-0.5 size-3.5 opacity-60" aria-hidden="true" />
                                        Remove
                                      </Button>
                                    </div>
                                    <div className="flex items-center justify-center">
                                      <FileText className="h-12 w-12 text-red-500" />
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex flex-col items-center justify-center px-4 py-3 text-center">
                                    <div
                                      className="bg-background mb-2 flex size-8 shrink-0 items-center justify-center rounded-full border"
                                      aria-hidden="true"
                                    >
                                      <FileText className="size-3 opacity-60" />
                                    </div>
                                    <p className="mb-1 text-sm font-medium">Drop PDF here</p>
                                    <p className="text-muted-foreground text-xs">
                                      PDF (max. 50MB)
                                    </p>
                                    <Button variant="outline" className="mt-2" onClick={openPdfDialog} type="button" size="sm" disabled={uploadProgress.isUploading || updateResource.isPending}>
                                      <UploadIcon className="-ms-1 opacity-60" aria-hidden="true" />
                                      Select PDF
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </FormControl>
                            {resource.directUrl && (
                              <div className="flex justify-end mt-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setShowFileUpload(prev => ({ ...prev, pdf: false }))}
                                  type="button"
                                  disabled={uploadProgress.isUploading || updateResource.isPending}
                                >
                                  Cancel - Keep existing file
                                </Button>
                              </div>
                            )}
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                    {pdfErrors.length > 0 && (
                      <div
                        className="text-destructive flex items-center gap-1 text-xs"
                        role="alert"
                      >
                        <AlertCircleIcon className="size-3 shrink-0" />
                        <span>{pdfErrors[0]}</span>
                      </div>
                    )}
                  </div>
                )}

                {selectedFormat === "video" && (
                  <div className="space-y-4 col-span-2">
                    {resource.directUrl && !showFileUpload.video ? (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <VideoIcon className="h-5 w-5 text-blue-600 flex-shrink-0" />
                            <div>
                              <p className="text-sm font-medium text-gray-900">{resource.title}</p>
                              <p className="text-xs text-gray-500">Video File</p>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowFileUpload(prev => ({ ...prev, video: true }))}
                            type="button"
                            disabled={uploadProgress.isUploading || updateResource.isPending}
                          >
                            <XIcon className="h-4 w-4 mr-1" />
                            Replace
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <FormField
                        control={form.control}
                        name="videoFile"
                        render={() => (
                          <FormItem>
                            <FormLabel>Upload Video File *</FormLabel>
                            <p className="text-xs text-gray-500 mb-2">
                              Video will be processed through MUX for professional streaming with automatic optimization.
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
                                  disabled={uploadProgress.isUploading || updateResource.isPending}
                                />
                                {videoFiles.length > 0 ? (
                                  <div className="flex w-full flex-col gap-3">
                                    <div className="flex items-center justify-between gap-2">
                                      <h3 className="truncate text-sm font-medium">
                                        New Video ({videoFiles[0].name})
                                      </h3>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => removeVideoFile(videoFiles[0].id)}
                                        type="button"
                                        disabled={uploadProgress.isUploading || updateResource.isPending}
                                      >
                                        <XIcon className="-ms-0.5 size-3.5 opacity-60" aria-hidden="true" />
                                        Remove
                                      </Button>
                                    </div>
                                    <div className="flex items-center justify-center">
                                      <VideoIcon className="h-12 w-12 text-blue-500" />
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex flex-col items-center justify-center px-4 py-3 text-center">
                                    <div
                                      className="bg-background mb-2 flex size-8 shrink-0 items-center justify-center rounded-full border"
                                      aria-hidden="true"
                                    >
                                      <VideoIcon className="size-3 opacity-60" />
                                    </div>
                                    <p className="mb-1 text-sm font-medium">Drop video here</p>
                                    <p className="text-muted-foreground text-xs">
                                      MP4, MOV, AVI (max. 500MB)
                                    </p>
                                    <Button variant="outline" className="mt-2" onClick={openVideoDialog} type="button" size="sm" disabled={uploadProgress.isUploading || updateResource.isPending}>
                                      <UploadIcon className="-ms-1 opacity-60" aria-hidden="true" />
                                      Select video
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </FormControl>
                            {resource.directUrl && (
                              <div className="flex justify-end mt-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setShowFileUpload(prev => ({ ...prev, video: false }))}
                                  type="button"
                                  disabled={uploadProgress.isUploading || updateResource.isPending}
                                >
                                  Cancel - Keep existing file
                                </Button>
                              </div>
                            )}
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                    {videoErrors.length > 0 && (
                      <div
                        className="text-destructive flex items-center gap-1 text-xs"
                        role="alert"
                      >
                        <AlertCircleIcon className="size-3 shrink-0" />
                        <span>{videoErrors[0]}</span>
                      </div>
                    )}
                  </div>
                )}

                {selectedFormat === "audio" && (
                  <div className="space-y-4 col-span-2">
                    {resource.directUrl && !showFileUpload.audio ? (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Music className="h-5 w-5 text-purple-600 flex-shrink-0" />
                            <div>
                              <p className="text-sm font-medium text-gray-900">{resource.title}</p>
                              <p className="text-xs text-gray-500">Audio File</p>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowFileUpload(prev => ({ ...prev, audio: true }))}
                            type="button"
                            disabled={uploadProgress.isUploading || updateResource.isPending}
                          >
                            <XIcon className="h-4 w-4 mr-1" />
                            Replace
                          </Button>
                        </div>
                      </div>
                    ) : (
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
                                  disabled={uploadProgress.isUploading || updateResource.isPending}
                                />
                                {audioFiles.length > 0 ? (
                                  <div className="flex w-full flex-col gap-3">
                                    <div className="flex items-center justify-between gap-2">
                                      <h3 className="truncate text-sm font-medium">
                                        New Audio ({audioFiles[0].name})
                                      </h3>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => removeAudioFile(audioFiles[0].id)}
                                        type="button"
                                        disabled={uploadProgress.isUploading || updateResource.isPending}
                                      >
                                        <XIcon className="-ms-0.5 size-3.5 opacity-60" aria-hidden="true" />
                                        Remove
                                      </Button>
                                    </div>
                                    <div className="flex items-center justify-center">
                                      <Music className="h-12 w-12 text-purple-500" />
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex flex-col items-center justify-center px-4 py-3 text-center">
                                    <div
                                      className="bg-background mb-2 flex size-8 shrink-0 items-center justify-center rounded-full border"
                                      aria-hidden="true"
                                    >
                                      <Music className="size-3 opacity-60" />
                                    </div>
                                    <p className="mb-1 text-sm font-medium">Drop audio here</p>
                                    <p className="text-muted-foreground text-xs">
                                      MP3, WAV, OGG (max. 50MB)
                                    </p>
                                    <Button variant="outline" className="mt-2" onClick={openAudioDialog} type="button" size="sm" disabled={uploadProgress.isUploading || updateResource.isPending}>
                                      <UploadIcon className="-ms-1 opacity-60" aria-hidden="true" />
                                      Select audio
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </FormControl>
                            {resource.directUrl && (
                              <div className="flex justify-end mt-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setShowFileUpload(prev => ({ ...prev, audio: false }))}
                                  type="button"
                                  disabled={uploadProgress.isUploading || updateResource.isPending}
                                >
                                  Cancel - Keep existing file
                                </Button>
                              </div>
                            )}
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                    {audioErrors.length > 0 && (
                      <div
                        className="text-destructive flex items-center gap-1 text-xs"
                        role="alert"
                      >
                        <AlertCircleIcon className="size-3 shrink-0" />
                        <span>{audioErrors[0]}</span>
                      </div>
                    )}
                  </div>
                )}

                {selectedFormat === "document" && (
                  <div className="space-y-4 col-span-2">
                    {resource.directUrl && !showFileUpload.document ? (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-blue-600 flex-shrink-0" />
                            <div>
                              <p className="text-sm font-medium text-gray-900">{resource.title}</p>
                              <p className="text-xs text-gray-500">Document File</p>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowFileUpload(prev => ({ ...prev, document: true }))}
                            type="button"
                            disabled={uploadProgress.isUploading || updateResource.isPending}
                          >
                            <XIcon className="h-4 w-4 mr-1" />
                            Replace
                          </Button>
                        </div>
                      </div>
                    ) : (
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
                                  disabled={uploadProgress.isUploading || updateResource.isPending}
                                />
                                {documentFiles.length > 0 ? (
                                  <div className="flex w-full flex-col gap-3">
                                    <div className="flex items-center justify-between gap-2">
                                      <h3 className="truncate text-sm font-medium">
                                        New Document ({documentFiles[0].name})
                                      </h3>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => removeDocumentFile(documentFiles[0].id)}
                                        type="button"
                                        disabled={uploadProgress.isUploading || updateResource.isPending}
                                      >
                                        <XIcon className="-ms-0.5 size-3.5 opacity-60" aria-hidden="true" />
                                        Remove
                                      </Button>
                                    </div>
                                    <div className="flex items-center justify-center">
                                      <FileText className="h-12 w-12 text-blue-500" />
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex flex-col items-center justify-center px-4 py-3 text-center">
                                    <div
                                      className="bg-background mb-2 flex size-8 shrink-0 items-center justify-center rounded-full border"
                                      aria-hidden="true"
                                    >
                                      <FileText className="size-3 opacity-60" />
                                    </div>
                                    <p className="mb-1 text-sm font-medium">Drop document here</p>
                                    <p className="text-muted-foreground text-xs">
                                      DOCX, XLSX, PPTX, TXT (max. 50MB)
                                    </p>
                                    <Button variant="outline" className="mt-2" onClick={openDocumentDialog} type="button" size="sm" disabled={uploadProgress.isUploading || updateResource.isPending}>
                                      <UploadIcon className="-ms-1 opacity-60" aria-hidden="true" />
                                      Select document
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </FormControl>
                            {resource.directUrl && (
                              <div className="flex justify-end mt-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setShowFileUpload(prev => ({ ...prev, document: false }))}
                                  type="button"
                                  disabled={uploadProgress.isUploading || updateResource.isPending}
                                >
                                  Cancel - Keep existing file
                                </Button>
                              </div>
                            )}
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                    {documentErrors.length > 0 && (
                      <div
                        className="text-destructive flex items-center gap-1 text-xs"
                        role="alert"
                      >
                        <AlertCircleIcon className="size-3 shrink-0" />
                        <span>{documentErrors[0]}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Article Content Editor */}
              {selectedFormat === "article" && (
                <div className="space-y-2 h-full">
                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Resource Content (Rich Text Editor) *</FormLabel>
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

              {/* Link URL */}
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


              {/* Other Content Editor */}
              {selectedFormat === "other" && (
              <div className="space-y-2 h-full">
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                        <FormLabel>Resource Content (Rich Text Editor)</FormLabel>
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
                  onClick={() => router.push("/admin/resources")}
                  disabled={updateResource.isPending || uploadProgress.isUploading}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="w-30"
                  disabled={updateResource.isPending || uploadProgress.isUploading}
                >
                  {updateResource.isPending || uploadProgress.isUploading ? "Updating..." : "Update Resource"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </>
  );
} 