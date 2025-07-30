"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useEffect } from "react";
import { use } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Header } from "../../_components/header";

import {
  editResourceSchema,
  EditResourceFormData,
} from "./schema";
import { RichEditorProvider } from "@/components/ui/rich-editor";
import { ContentEditor } from "../create-resource/_components/content-editor";
import { useUpdateResource, useResourceCategories, useResourceFormats, useResource, useDeleteAttachment } from "@/hooks/use-resources";
import { UpdateResourceRequest } from "@/services/resources-api";
import { useFileUpload } from "@/hooks/use-file-upload";
import { AlertCircleIcon, ImageIcon, UploadIcon, XIcon } from "lucide-react";
import Image from "next/image";

interface EditResourcePageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function EditResourcePage({ params }: EditResourcePageProps) {
  const router = useRouter();
  const { id } = use(params);
  
  const updateResource = useUpdateResource();
  const deleteAttachment = useDeleteAttachment();
  const { data: resource, isLoading: isLoadingResource, error: resourceError } = useResource(id);
  const { data: categories, isLoading: isLoadingCategories, error: categoriesError } = useResourceCategories();
  const { data: formats, isLoading: isLoadingFormats, error: formatsError } = useResourceFormats();
  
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

  const form = useForm<EditResourceFormData>({
    resolver: zodResolver(editResourceSchema),
    defaultValues: {
      title: "",
      tagCategory: "",
      formatType: "",
      relatedCourse: "",
      content: "",
      imageAttachments: [],
    },
  });

  // Update form when resource data is loaded
  useEffect(() => {
    if (resource) {
      form.reset({
        title: resource.title,
        tagCategory: resource.categoryId,
        formatType: resource.format,
        relatedCourse: resource.courseId || "",
        content: resource.content || "",
        imageAttachments: [],
      });
    }
  }, [resource, form]);

  // Debug attachments
  useEffect(() => {
    if (resource?.attachments) {
      console.log('Resource attachments:', resource.attachments);
      
      // Test image URLs
      resource.attachments
        .filter(attachment => attachment.type === 'image')
        .forEach(attachment => {
          const imageUrl = attachment.directUrl || attachment.url || attachment.staticUrl || '';
          if (imageUrl) {
            console.log('Testing image URL:', imageUrl);
            
            // Test if the image is accessible
            fetch(imageUrl, { method: 'HEAD' })
              .then(response => {
                console.log('Image URL test result:', imageUrl, response.status, response.ok);
              })
              .catch(error => {
                console.error('Image URL test failed:', imageUrl, error);
              });
          }
        });
    }
  }, [resource?.attachments]);

  const onSubmit = (data: EditResourceFormData) => {
    const requestData: UpdateResourceRequest = {
      title: data.title,
      categoryId: data.tagCategory,
      format: data.formatType,
      courseId: data.relatedCourse || undefined,
      content: data.content,
      images: imageFiles.length > 0 ? imageFiles : undefined,
    };

    updateResource.mutate(
      { id, data: requestData },
      {
        onSuccess: () => {
          toast.success("Resource updated successfully!");
          router.push("/resources");
        },
      }
    );
  };

  // Handle loading and error states
  if (isLoadingResource) {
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
                onClick={() => router.push("/resources")}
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
      <Header>
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/resources")}
            className="p-0 h-auto"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Button>
          <h5 className="font-semibold text-base text-black">
            Edit Resource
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
                  <div className="grid lg:grid-cols-3 gap-2">
                    <FormField
                      control={form.control}
                      name="tagCategory"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tag Category*</FormLabel>
                          <Select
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
                          <FormLabel>Format Type *</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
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
                          <FormLabel>Related Course (Optional)</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter course ID or leave empty..."
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
                {/* Image Attachments */}
                <div className="space-y-3 col-span-2">
                  <Label>Image Attachments</Label>
                  <div className="flex flex-col gap-4">
                    {/* Existing Attachments */}
                    {resource?.attachments && resource.attachments.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-sm font-medium text-gray-700">Existing Images</h4>
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-6">
                          {resource.attachments
                            .filter(attachment => attachment.type === 'image')
                            .map((attachment) => {
                              // Prioritize directUrl for image previews
                              const imageUrl = attachment.directUrl || attachment.url || attachment.staticUrl || '';
                              console.log('Processing attachment:', attachment);
                              console.log('Image URL from API (prioritizing directUrl):', imageUrl);
                              
                              return (
                                <div
                                  key={attachment.attachmentId}
                                  className="bg-accent relative aspect-square rounded-md overflow-hidden"
                                >

                                  
                                  
                                  <img
                                    src={imageUrl}
                                    alt={attachment.originalName}
                                    className="w-full h-full object-cover"
                                    style={{ minHeight: '100px', minWidth: '100px' }}
                                    onError={(e) => {
                                      const target = e.target as HTMLImageElement;
                                      console.error('Image failed to load:', target.src);
                                      console.error('Error details:', e);
                                      
                                      // Try fallback URLs if available
                                      if (target.src === attachment.directUrl && attachment.url) {
                                        console.log('Trying URL:', attachment.url);
                                        target.src = attachment.url;
                                      } else if (target.src === attachment.url && attachment.staticUrl) {
                                        console.log('Trying static URL:', attachment.staticUrl);
                                        target.src = attachment.staticUrl;
                                      } else {
                                        // Show placeholder if all URLs fail
                                        console.log('All URLs failed, showing placeholder');
                                        target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik01MCAyNUMyOC4wNTg5IDI1IDEwIDQzLjA1ODkgMTAgNjVDMTAgODYuOTQxMSAyOC4wNTg5IDEwNSA1MCAxMDVDNzEuOTQxMSAxMDUgOTAgODYuOTQxMSA5MCA2NUM5MCA0My4wNTg5IDcxLjk0MTEgMjUgNTAgMjVaIiBmaWxsPSIjOUI5QkEwIi8+CjxwYXRoIGQ9Ik01MCA0NUM0Mi4zODU4IDQ1IDM2IDUxLjM4NTggMzYgNTlDMzYgNjYuNjE0MiA0Mi4zODU4IDczIDUwIDczQzU3LjYxNDIgNzMgNjQgNjYuNjE0MiA2NCA1OUM2NCA1MS4zODU4IDU3LjYxNDIgNDUgNTAgNDVaIiBmaWxsPSIjOUI5QkEwIi8+Cjwvc3ZnPgo=';
                                      }
                                    }}
                                    onLoad={(e) => {
                                      const target = e.target as HTMLImageElement;
                                      console.log('Image loaded successfully:', target.src);
                                      console.log('Image dimensions:', target.naturalWidth, 'x', target.naturalHeight);
                                    }}
                                  />
                                  <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 transition-all duration-200 rounded-[inherit] flex items-center justify-center">
                                    <Button
                                      size="icon"
                                      variant="destructive"
                                      className="opacity-0 hover:opacity-100 transition-opacity duration-200 size-8"
                                      aria-label="Remove existing image"
                                      type="button"
                                      onClick={() => {
                                        deleteAttachment.mutate({
                                          resourceId: id,
                                          attachmentId: attachment.attachmentId
                                        });
                                      }}
                                      disabled={deleteAttachment.isPending}
                                    >
                                      <XIcon className="size-3.5" />
                                    </Button>
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    )}

                    {/* New Image Upload */}
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-gray-700">Add New Images</h4>
                      <div
                        onDragEnter={handleDragEnter}
                        onDragLeave={handleDragLeave}
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                        data-dragging={imageFiles.length > 0 || undefined}
                        className="border-input data-[dragging=true]:bg-accent/50 bg-accent has-[input:focus]:border-ring has-[input:focus]:ring-ring/50 relative flex min-h-32 flex-col items-center overflow-hidden rounded-lg border border-dashed p-4 transition-colors justify-center has-[input:focus]:ring-[3px]"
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
                                New Files ({imageFiles.length})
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
                                  className="bg-accent relative aspect-square rounded-md overflow-hidden"
                                >
                                  <img
                                    src={file.preview}
                                    alt={file.name}
                                    className="w-full h-full object-cover"
                                    style={{ minHeight: '100px', minWidth: '100px' }}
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
                              className="bg-background mb-2 flex size-8 shrink-0 items-center justify-center rounded-full border"
                              aria-hidden="true"
                            >
                              <ImageIcon className="size-3 opacity-60" />
                            </div>
                            <p className="mb-1 text-sm font-medium">Drop new images here</p>
                            <p className="text-muted-foreground text-xs">
                              SVG, PNG, JPG or GIF (max. 5MB)
                            </p>
                            <Button variant="outline" className="mt-2" onClick={openFileDialog} type="button" size="sm">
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
                  onClick={() => router.push("/resources")}
                  disabled={updateResource.isPending}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="w-30"
                  disabled={updateResource.isPending || isLoadingCategories || isLoadingFormats}
                >
                  {updateResource.isPending ? "Updating..." : "Update Resource"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </>
  );
} 