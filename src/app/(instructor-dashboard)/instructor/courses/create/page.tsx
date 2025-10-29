"use client";

import { InstructorHeader } from "@/app/(instructor-dashboard)/_components/instructor-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, BookOpen, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function InstructorCreateCourse() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to courses page with create modal open
    router.push("/instructor/courses?create=true");
  }, [router]);

  return (
    <>
      <InstructorHeader>
        <div className="flex items-center gap-4">
          <Link href="/instructor/courses">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Courses
            </Button>
          </Link>
          <div>
            <h5 className="font-semibold text-base text-black">Create New Course</h5>
            <p className="text-sm text-gray-600">Set up your new course</p>
          </div>
        </div>
      </InstructorHeader>

      <div className="p-6 bg-gray-50">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <BookOpen className="h-6 w-6 text-blue-600" />
              </div>
              <CardTitle>Create New Course</CardTitle>
              <p className="text-gray-600">
                Redirecting to course creation form...
              </p>
            </CardHeader>
            <CardContent className="text-center">
              <Link href="/instructor/courses">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Go to Courses
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}


