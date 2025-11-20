"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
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
import { ContentEditor } from "./_components/content-editor";
import {
    CreateResourceFormData,
    createResourceSchema,
} from "./schema";

export default function CreateResource() {
  const router = useRouter();
  
  const createResource = useCreateResource();
  const { data: categories, isLoading: isLoadingCategories, error: categoriesError } = useResourceCategories();
  const { data: formats, isLoading: isLoadingFormats, error: formatsError } = useResourceFormats();
  const { data: courses, isLoading: isLoadingCourses, error: coursesError } = useCoursesList();
  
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
      imageAttachments: [],
    },
  });

  const onSubmit = (data: CreateResourceFormData) => {
    const requestData: CreateResourceRequest = {
      title: data.title,
      format: data.formatType,
      courseId: data.relatedCourse,
      content: data.content,
      images: imageFiles.length > 0 ? imageFiles : undefined,
      ...(data.tagCategory && data.tagCategory !== "undefined" && data.tagCategory !== "" && { categoryId: data.tagCategory }),
    };

    createResource.mutate(requestData, {
      onSuccess: () => {
        toast.success("Resource created successfully!");
        router.push("/admin/resources");
      },
    });
  };

  return (
    <>
      <LoadingOverlay 
        isVisible={createResource.isPending} 
        message="Creating resource..." 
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
                {/* Image Attachments */}
                <div className="space-y-3 col-span-2">
                  <Label>Image Attachments</Label>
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
                </div>
              </div>
              {/* Markdown Editor */}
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
                          value={field.value}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              {/* Submit Button */}
              <div className="flex justify-end gap-3">
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => router.push("/admin/resources")}
                  disabled={createResource.isPending}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="w-30"
                  disabled={createResource.isPending || isLoadingFormats || isLoadingCourses}
                >
                  {createResource.isPending ? "Creating..." : "Submit"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </>
  );
}
