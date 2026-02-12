import { cn } from "@/lib/utils";
import React from "react";
import {
  FaArrowRight,
  FaCrown,
  FaHeart,
  FaRegHeart,
} from "react-icons/fa";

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

// Fallback image when course has no image (red/green/blue stacked books)
const COURSE_IMAGE_FALLBACK = "/images/course-fallback-books.png";

// Fallbacks for missing data (only for display when API does not send)
const FALLBACKS = {
  instructor: "John William",
  category: "Development",
  lessons: 0,
  duration: 0,
  modules: 0,
};

function isUpgradeRequired(
  userAccessRank: number | undefined,
  courseAccessRank: number | undefined
) {
  if (userAccessRank === undefined || courseAccessRank === undefined)
    return false;
  return userAccessRank < courseAccessRank;
}

function GradientProgressBar({ percent }: { percent: number }) {
  return (
    <div className="flex items-center w-28 min-w-[80px]">
      <div className="w-full h-2 rounded-full bg-gray-200 overflow-hidden">
        <div
          className="h-2 rounded-full"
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
  userAccessRank = 0,
  showProgress = true,
  className = "",
  isInitiallyFavorite = false,
  onFavoriteToggle,
}: CourseCardProps) {
  const [isFavorite, setIsFavorite] = React.useState(isInitiallyFavorite);
  const [animateHeart, setAnimateHeart] = React.useState(false);
  const [imageError, setImageError] = React.useState(false);

  // Reset image error when course or its image URL changes so we retry when API returns a valid URL
  React.useEffect(() => {
    setImageError(false);
  }, [course.id, course.image]);

  // Use course image from API (imageUrl) when present, fallback when missing or on load error
  const imageSrc = course.image && !imageError ? course.image : COURSE_IMAGE_FALLBACK;

  const handleClick = () => {
    if (onClick) onClick(course.id);
  };

  // Use real data if available (lessons, duration, modules dynamic from API)
  const instructor = course.instructor || FALLBACKS.instructor;
  const category = course.category || FALLBACKS.category;
  const lessons = course.lessons ?? FALLBACKS.lessons;
  const duration = course.duration ?? FALLBACKS.duration;
  const modules = course.modules ?? FALLBACKS.modules;
  const progress = course.progress || 0;
  const status = course.status?.trim();
  const statusLabel = status ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase() : "";
  const isEnrolled = !!course.progress;
  const courseAccessRank = 0; // Default for now

  // Check if user needs to upgrade to access this course
  const showCrown = isUpgradeRequired(userAccessRank, courseAccessRank);

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setAnimateHeart(true);

    try {
      // Simulate API call for now
      setIsFavorite((fav) => !fav);
      onFavoriteToggle?.(course.id, !isFavorite);
    } catch (err) {
      console.error("Error updating favorite:", err);
    } finally {
      setTimeout(() => setAnimateHeart(false), 300);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={cn(
        "relative w-full h-full bg-white border border-gray-200 shadow-sm hover:shadow-md transition flex flex-col rounded-xl p-2 cursor-pointer",
        className
      )}
    >
      {/* Course Image from API (imageUrl); fallback to placeholder when no image or load error */}
      <div className="relative">
        <img
          src={imageSrc}
          alt={course.name}
          className="w-full aspect-[16/9] object-cover rounded-md mb-1"
          onError={() => setImageError(true)}
        />
        {showCrown && (
          <div className="absolute top-2 right-2 group">
            <div
              className="rounded-xl bg-[#333333] w-8 h-8 flex items-center justify-center"
              style={{ boxShadow: "none" }}
            >
              <FaCrown
                className="text-[#FEA348] text-xl"
                aria-label="Upgrade to higher tier required"
              />
            </div>
            {/* Tooltip */}
            <div className="absolute right-10 top-1/2 -translate-y-1/2 z-20 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200">
              <div className="bg-[#333333] text-white text-xs rounded px-3 py-1 shadow-lg whitespace-nowrap">
                Upgrade to higher tier required
              </div>
            </div>
          </div>
        )}
        <button
          className="absolute z-10 shadow-lg bg-white rounded-full p-2 border border-gray-200 transition-colors bottom-[-6px] right-[-5px] flex items-center justify-center"
          style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.10)" }}
          onClick={handleFavoriteClick}
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          {isFavorite ? (
            <FaHeart
              className={`text-red-500 text-xl transition-transform duration-200 ${
                animateHeart ? "scale-110" : "scale-100"
              }`}
            />
          ) : (
            <FaRegHeart
              className={`text-black text-xl transition-transform duration-200 ${
                animateHeart ? "scale-110" : "scale-100"
              }`}
            />
          )}
        </button>
      </div>

      {/* Instructor and category */}
      <div className="text-[11px] text-gray-500 mb-1 mt-1">
        {instructor} – {category}
      </div>

      {/* Title */}
      <div className="font-bold text-sm text-gray-900 mb-1 truncate">
        {course.name}
      </div>

      {/* Status from API */}
      {statusLabel && (
        <span className="inline-block text-[10px] font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground mb-2">
          {statusLabel}
        </span>
      )}

      {/* Progress bar, percent, and lessons / hours / modules (dynamic from API) */}
      {isEnrolled && showProgress && (
        <div className="flex items-center gap-3 mb-2">
          <GradientProgressBar percent={progress} />
          <span className="text-xs text-gray-500">{progress}%</span>
          <span className="text-xs text-gray-500 ml-2 whitespace-nowrap hidden lg:inline">
            {modules > 0 && `${modules} Module${modules !== 1 ? "s" : ""} • `}
            {lessons} Lesson{lessons !== 1 ? "s" : ""} • {duration}h
          </span>
        </div>
      )}

      {!isEnrolled ? (
        <div className="flex items-end justify-end mt-auto text-xs text-gray-500">
          <span className="whitespace-nowrap">
            {modules > 0 && `${modules} Module${modules !== 1 ? "s" : ""} • `}
            {lessons} Lesson{lessons !== 1 ? "s" : ""} • {duration}h
          </span>
        </div>
      ) : (
        <div className="flex items-center justify-between mt-auto">
          <span className="text-xs text-gray-500 whitespace-nowrap">
            {modules > 0 && `${modules} Module${modules !== 1 ? "s" : ""} • `}
            {lessons} Lesson{lessons !== 1 ? "s" : ""} • {duration}h
          </span>
          {showProgress ? (
            <button
              className="flex items-center gap-1 text-xs font-semibold group"
              onClick={(e) => {
                e.stopPropagation();
                handleClick();
              }}
            >
              <span className="bg-gradient-to-t from-[#6D5DFB] to-[#46C6F9] bg-clip-text text-transparent">
                Resume Course
              </span>
              <span className="w-5 h-5 rounded-full flex items-center justify-center bg-gradient-to-t from-[#6D5DFB] to-[#46C6F9] transition-transform duration-300 group-hover:animate-bounce-once">
                <FaArrowRight className="text-white text-xs transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </button>
          ) : (
            <span className="whitespace-nowrap text-xs text-gray-500">
              {modules > 0 && `${modules} Module${modules !== 1 ? "s" : ""} • `}
              {lessons} Lesson{lessons !== 1 ? "s" : ""} • {duration}h
            </span>
          )}
        </div>
      )}
    </div>
  );
}
