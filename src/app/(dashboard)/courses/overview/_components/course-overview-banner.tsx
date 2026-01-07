"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Eye, Heart, Share2, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { hasWhoamiPermission } from "@/lib/whoami-permissions";

interface CourseOverviewBannerProps {
  title: string;
  author: string;
  rating: number;
  reviews: number;
  lessons: number;
  hours: number;
  courseId: string;
  image: string;
  course?: any; // Add course prop for additional data
}

export function CourseOverviewBanner({
  title,
  author,
  rating,
  reviews,
  lessons,
  hours,
  courseId,
  image,
  course,
}: CourseOverviewBannerProps) {
  const [like, setLike] = useState(false);
  // Check if user has permission to enroll in courses
  const { whoamiUser } = useAuth();
  const { selectedRoleId } = useSidebar();
  const canEnroll = hasWhoamiPermission(whoamiUser, "Courses", "Course", "Enroll", selectedRoleId);

  return (
    <div className="bg-linear-to-t from-indigo-600 to-blue-500 min-h-[430px] px-6 py-10 flex flex-col">
      <Card className="w-full h-full rounded-3xl flex-1">
        <CardContent className="grid grid-cols-5 h-full flex-1 px-10 py-4 gap-y-4">
          <div className="flex flex-col gap-2 justify-center h-full lg:col-span-3 col-span-5">
            <p className="text-base font-medium text-muted-foreground">
              {author}
            </p>
            <h2 className="text-2xl font-semibold">{title}</h2>
            <div className="flex gap-2 text-base">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-500" fill="#ff6900" />
                <p className="text-foreground">{rating}</p>
              </div>
              <p className="text-muted-foreground">
                {reviews} Reviews {lessons} Lessons - {hours} Hours
              </p>
            </div>
            {/* cta buttons */}
            <div className="flex gap-2 mt-4 items-center flex-wrap">
              {canEnroll && (
                <Button size="lg" asChild>
                  <Link href={`/course-content/${courseId}`}>Get Started</Link>
                </Button>
              )}
              <Button
                size="icon"
                variant="secondary"
                className="rounded-full"
                onClick={() => setLike(!like)}
              >
                <Heart
                  className="w-4 h-4"
                  fill={like ? "red" : "white"}
                  stroke={like ? "red" : "white"}
                />
              </Button>
              <Button variant="ghost" size="lg">
                <Share2 className="w-4 h-4" />
                <span>Share Course</span>
              </Button>
              <Button variant="ghost" size="lg">
                <Eye className="w-4 h-4" />
                <span>Preview Syllabus</span>
              </Button>
            </div>
          </div>
          <div className="relative h-full min-h-[200px] w-full lg:col-span-2 col-span-5">
            <Image
              src={image}
              alt="Course Overview Banner"
              fill
              className="object-cover rounded-2xl"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
