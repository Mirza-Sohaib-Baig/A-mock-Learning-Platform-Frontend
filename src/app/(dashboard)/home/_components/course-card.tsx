import { cn } from "@/lib/utils";
import React from "react";
import {
  FaArrowRight,
  FaCrown,
  FaHeart,
  FaRegHeart,
  FaStar,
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
    rating?: number;
    reviews?: number;
    lessons?: number;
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

// Fallbacks for missing data
const FALLBACKS = {
  instructor: "John William",
  category: "Development",
  lessons: 13,
  duration: 49,
  rating: 4.5,
  reviews: 720,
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

  // Use real data if available, otherwise fallback
  const instructor = course.instructor || FALLBACKS.instructor;
  const category = course.category || FALLBACKS.category;
  const lessons = course.lessons ?? FALLBACKS.lessons;
  const duration = course.duration ?? FALLBACKS.duration;
  const rating = course.rating ?? FALLBACKS.rating;
  const reviews = course.reviews ?? FALLBACKS.reviews;
  const progress = course.progress || 0;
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

      {/* Progress bar, percent, and lessons/hours */}
      {isEnrolled && showProgress && (
        <div className="flex items-center gap-3 mb-2">
          <GradientProgressBar percent={progress} />
          <span className="text-xs text-gray-500">{progress}%</span>
          <span className="text-xs text-gray-500 ml-2 whitespace-nowrap hidden lg:inline">
            {lessons} Lessons • {duration} Hours
          </span>
        </div>
      )}

      {!isEnrolled ? (
        <div className="flex items-center justify-between mt-auto text-xs text-gray-500">
          <div className="flex items-center gap-1 text-gray-700">
            <FaStar className="text-yellow-400" />
            <span className="font-semibold">{rating}</span>
            <span className="mx-1">•</span>
            <span>{reviews} reviews</span>
          </div>
          <span className="whitespace-nowrap hidden lg:inline">
            {lessons} Lessons • {duration} Hours
          </span>
        </div>
      ) : (
        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-center gap-1 text-xs text-gray-700">
            <FaStar className="text-yellow-400" />
            <span className="font-semibold">{rating}</span>
            <span className="mx-1">•</span>
            <span className="text-gray-500">{reviews} reviews</span>
          </div>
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
            <span className="whitespace-nowrap text-xs text-gray-500 hidden lg:inline">
              {lessons} Lessons • {duration} Hours
            </span>
          )}
        </div>
      )}
    </div>
  );
}
