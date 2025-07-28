"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Upload } from "lucide-react";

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
  createResourceSchema,
  CreateResourceFormData,
  tagCategoryOptions,
  formatTypeOptions,
  relatedCourseOptions,
} from "./schema";
import { RichEditorProvider } from "@/components/ui/rich-editor";
import { ContentEditor } from "./_components/content-editor";
import ImageAttachments from "./_components/image-attachments";

export default function CreateResource() {
  const form = useForm<CreateResourceFormData>({
    resolver: zodResolver(createResourceSchema),
    defaultValues: {
      title: "",
      tagCategory: "",
      formatType: "",
      relatedCourse: "",
      content: "",
      imageAttachments: [],
    },
  });

  const onSubmit = (data: CreateResourceFormData) => {
    console.log("Form submitted:", data);
    // TODO: Handle form submission - API call to create resource
  };

  return (
    <>
      <Header>
        <div className="flex items-center gap-4">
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
                  <div className="grid lg:grid-cols-3 gap-2">
                    <FormField
                      control={form.control}
                      name="tagCategory"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tag Category*</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {tagCategoryOptions.map((option) => (
                                <SelectItem
                                  key={option.value}
                                  value={option.value}
                                >
                                  {option.label}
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
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {formatTypeOptions.map((option) => (
                                <SelectItem
                                  key={option.value}
                                  value={option.value}
                                >
                                  {option.label}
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
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select Course" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {relatedCourseOptions.map((option) => (
                                <SelectItem
                                  key={option.value}
                                  value={option.value}
                                >
                                  {option.label}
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
                  <ImageAttachments />
                  {/* <div className="min-h-50 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300 hover:border-gray-400 transition-colors cursor-pointer">
                    <div className="text-center">
                      <Upload className="text-[#666] mx-auto mb-2" />
                      <p className="text-[#666]">No Image</p>
                    </div>
                  </div> */}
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
                        Resource Content (Markdown Editor) *
                      </FormLabel>
                      <FormControl>
                        <RichEditorProvider
                          immediatelyRender
                        >
                          <ContentEditor
                            onChange={field.onChange}
                            value={field.value}
                          />
                        </RichEditorProvider>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              {/* Submit Button */}
              <div className="flex justify-end">
                <Button type="submit" className="w-30">
                  Submit
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </>
  );
}
