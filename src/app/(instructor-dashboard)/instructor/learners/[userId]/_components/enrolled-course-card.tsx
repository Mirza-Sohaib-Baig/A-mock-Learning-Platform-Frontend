"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { BookOpen } from "lucide-react";
import type { MyLearnerEnrolledCourse } from "@/types/my-learner-dashboard";

function GradientProgressBar({ percent }: { percent: number }) {
  return (
    <div className="flex items-center w-28 min-w-[80px]">
      <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
        <div
          className="h-2 rounded-full bg-primary/80"
          style={{
            width: `${Math.min(100, percent)}%`,
            background: "linear-gradient(90deg, #6D5DFB 0%, #46C6F9 100%)",
            transition: "width 0.3s",
          }}
        />
      </div>
    </div>
  );
}

interface EnrolledCourseCardProps {
  course: MyLearnerEnrolledCourse;
  className?: string;
}

export function EnrolledCourseCard({ course, className = "" }: EnrolledCourseCardProps) {
  const [imageError, setImageError] = React.useState(false);
  const showImage = course.imageUrl && !imageError;
  const modules = course.modulesCount ?? 0;
  const lessons = course.lessonsCount ?? 0;
  const duration = course.duration ?? 0;
  const progress = course.progressPercentage ?? 0;
  const statusLabel = course.status
    ? course.status.charAt(0).toUpperCase() + course.status.slice(1).toLowerCase()
    : "";

  return (
    <Card className={cn("overflow-hidden py-0 gap-0 bg-card", className)}>
      <CardContent className="p-0">
        <div className="relative h-40 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 flex items-center justify-center overflow-hidden">
          {showImage ? (
            <img
              src={course.imageUrl!}
              alt={course.title}
              className="w-full h-full object-cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <BookOpen className="w-14 h-14 text-blue-500 dark:text-blue-400 opacity-50" />
          )}
        </div>
        <div className="p-3">
          <h4 className="font-semibold text-foreground mb-1 text-sm leading-tight line-clamp-2">
            {course.title}
          </h4>
          <p className="text-xs text-muted-foreground mb-1">
            Progress: {progress}%
          </p>
          {statusLabel && (
            <span className="inline-block text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground mb-1">
              {statusLabel}
            </span>
          )}
          {course.instructorName && (
            <p className="text-xs text-muted-foreground mb-1">Instructor: {course.instructorName}</p>
          )}
          {(modules > 0 || lessons > 0 || duration > 0) && (
            <p className="text-xs text-muted-foreground mb-1.5">
              {[
                modules > 0 && `${modules} Module${modules !== 1 ? "s" : ""}`,
                `${lessons} Lesson${lessons !== 1 ? "s" : ""}`,
                duration > 0 && `${duration}h`,
              ].filter(Boolean).join(" • ")}
            </p>
          )}
          <div className="flex items-center gap-2 mt-1">
            <GradientProgressBar percent={progress} />
            <span className="text-xs text-muted-foreground">{progress}%</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
