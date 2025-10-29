"use client";

import { InstructorHeader } from "@/app/(instructor-dashboard)/_components/instructor-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCourseById, useUpdateCourse } from "@/hooks/use-instructor-courses";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

export default function InstructorCourseEdit() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;

  const { data: courseResponse, isLoading: courseLoading } = useCourseById(courseId);
  const updateCourseMutation = useUpdateCourse();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    duration: "",
    level: "",
    language: "",
    deliveryMode: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const course = courseResponse?.data;

  // Update form data when course loads
  useState(() => {
    if (course) {
      setFormData({
        title: course.title || "",
        description: course.description || "",
        duration: course.duration?.toString() || "",
        level: course.level || "",
        language: course.language || "",
        deliveryMode: course.deliveryMode || "",
      });
    }
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!course) return;

    setIsSubmitting(true);
    try {
      await updateCourseMutation.mutateAsync({
        id: course.courseId,
        payload: {
          title: formData.title,
          description: formData.description,
          duration: formData.duration ? parseInt(formData.duration) : undefined,
          level: formData.level,
          language: formData.language,
          deliveryMode: formData.deliveryMode,
        },
      });

      // Navigate back to course details
      router.push(`/instructor/courses/${courseId}`);
    } catch (error) {
      console.error("Error updating course:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (courseLoading) {
    return (
      <>
        <InstructorHeader>
          <div>
            <h5 className="font-semibold text-base text-black">Loading Course...</h5>
          </div>
        </InstructorHeader>
        <div className="p-6 bg-gray-50">
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Loading course details...</div>
          </div>
        </div>
      </>
    );
  }

  if (!course) {
    return (
      <>
        <InstructorHeader>
          <div>
            <h5 className="font-semibold text-base text-black">Course Not Found</h5>
          </div>
        </InstructorHeader>
        <div className="p-6 bg-gray-50">
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Course not found</div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <InstructorHeader>
        <div className="flex items-center gap-4">
          <Link href={`/instructor/courses/${courseId}`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Course
            </Button>
          </Link>
          <div>
            <h5 className="font-semibold text-base text-black">Edit Course</h5>
            <p className="text-sm text-gray-600">{course.title}</p>
          </div>
        </div>
      </InstructorHeader>

      <div className="p-6 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="title">Course Title *</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => handleInputChange("title", e.target.value)}
                      placeholder="Enter course title"
                      required
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleInputChange("description", e.target.value)}
                      placeholder="Enter course description"
                      rows={4}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="duration">Duration (minutes)</Label>
                      <Input
                        id="duration"
                        type="number"
                        value={formData.duration}
                        onChange={(e) => handleInputChange("duration", e.target.value)}
                        placeholder="120"
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="level">Level</Label>
                      <Input
                        id="level"
                        value={formData.level}
                        onChange={(e) => handleInputChange("level", e.target.value)}
                        placeholder="Beginner, Intermediate, Advanced"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="language">Language</Label>
                      <Input
                        id="language"
                        value={formData.language}
                        onChange={(e) => handleInputChange("language", e.target.value)}
                        placeholder="English"
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="deliveryMode">Delivery Mode</Label>
                      <Input
                        id="deliveryMode"
                        value={formData.deliveryMode}
                        onChange={(e) => handleInputChange("deliveryMode", e.target.value)}
                        placeholder="Online, Hybrid, In-person"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Course Content</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <p>Course content management will be available soon.</p>
                  <p className="text-sm">You can manage modules, lessons, and files here.</p>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-4">
              <Link href={`/instructor/courses/${courseId}`}>
                <Button variant="outline">Cancel</Button>
              </Link>
              <Button type="submit" disabled={isSubmitting}>
                <Save className="h-4 w-4 mr-2" />
                {isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}


