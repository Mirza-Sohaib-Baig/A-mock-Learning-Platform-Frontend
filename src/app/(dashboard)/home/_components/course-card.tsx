"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowRight, BookOpen } from "lucide-react";
import React from "react";

interface CourseCardProps {
  course: {
    id: string;
    name: string;
    description: string;
    instructor: string;
    enrolledUsers: number;
    pendingComments: number;
    progress?: number;
    lastAccessed?: string;
    image?: string;
    level?: string;
    duration?: number;
    lessons?: number;
    modules?: number;
    status?: string;
    category?: string;
  };
  onClick: (courseId: string) => void;
  showProgress?: boolean;
  showLastAccessed?: boolean;
  className?: string;
  userAccessRank?: number;
  isInitiallyFavorite?: boolean;
  onFavoriteToggle?: (courseId: string, isNowFavorite: boolean) => void;
}

const FALLBACKS = {
  lessons: 0,
  duration: 0,
  modules: 0,
};

function GradientProgressBar({ percent }: { percent: number }) {
  return (
    <div className="flex items-center w-28 min-w-[80px]">
      <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
        <div
          className="h-2 rounded-full bg-primary/80"
          style={{
            width: `${percent}%`,
            background: "linear-gradient(90deg, #6D5DFB 0%, #46C6F9 100%)",
            transition: "width 0.3s",
          }}
        />
      </div>
    </div>
  );
}

export function CourseCard({
  course,
  onClick,
  showProgress = true,
  className = "",
}: CourseCardProps) {
  const [imageError, setImageError] = React.useState(false);
  const showImage = course.image && !imageError;

  React.useEffect(() => {
    setImageError(false);
  }, [course.id, course.image]);

  const handleClick = () => onClick?.(course.id);

  const lessons = course.lessons ?? FALLBACKS.lessons;
  const duration = course.duration ?? FALLBACKS.duration;
  const modules = course.modules ?? FALLBACKS.modules;
  const progress = course.progress || 0;
  const status = course.status?.trim();
  const statusLabel = status ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase() : "";
  const isEnrolled = progress > 0;
  const isCompleted = status?.toLowerCase() === "completed";

  return (
    <Card
      className={cn(
        "overflow-hidden hover:shadow-lg transition-shadow cursor-pointer py-0 gap-0",
        className
      )}
      onClick={handleClick}
    >
      <CardContent className="p-0 px-0">
        {/* Course Image – same as instructor: h-48, gradient, object-cover or BookOpen */}
        <div className="relative h-48 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 flex items-center justify-center overflow-hidden">
          {showImage ? (
            <img
              src={course.image!}
              alt={course.name}
              className="w-full h-full object-cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <BookOpen className="w-16 h-16 text-blue-500 dark:text-blue-400 opacity-50" />
          )}
        </div>

        {/* Course Details – compact, less gap */}
        <div className="p-3">
          <h4 className="font-semibold text-foreground mb-1 text-sm leading-tight line-clamp-2">
            {course.name}
          </h4>
          {course.description && (
            <p className="text-xs text-muted-foreground mb-1 line-clamp-2">
              {course.description}
            </p>
          )}
          {statusLabel && (
            <span className="inline-block text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground mb-1">
              {statusLabel}
            </span>
          )}
          {(modules > 0 || lessons > 0 || duration > 0) && (
            <p className="text-xs text-muted-foreground mb-1.5">
              {[
                modules > 0 && `${modules} Module${modules !== 1 ? "s" : ""}`,
                `${lessons} Lesson${lessons !== 1 ? "s" : ""}`,
                `${duration}h`,
              ].filter(Boolean).join(" • ")}
            </p>
          )}
          {isEnrolled && showProgress && (
            <div className="flex items-center gap-2 mb-2">
              <GradientProgressBar percent={progress} />
              <span className="text-xs text-muted-foreground">{progress}%</span>
            </div>
          )}
          {isCompleted ? (
            <span className="flex items-center gap-1 text-muted-foreground text-sm font-medium">
              Completed
            </span>
          ) : (
            <button
              className="flex items-center gap-1 text-blue-600 dark:text-blue-400 text-sm font-medium hover:text-blue-700 dark:hover:text-blue-300"
              onClick={(e) => {
                e.stopPropagation();
                handleClick();
              }}
            >
              {isEnrolled ? "Resume Course" : "View Course"}
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
