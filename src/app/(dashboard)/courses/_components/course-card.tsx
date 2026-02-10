"use client";

import { Course } from "@/types/course";
import { useRouter } from "next/navigation";
import React from "react";
import {
    FaArrowRight,
    FaCrown,
    FaHeart,
    FaRegHeart,
    FaStar,
    FaUsers,
} from "react-icons/fa";

interface CourseCardProps {
  course: Course;
  onClick?: (courseId: string) => void;
  userAccessRank?: number;
  showProgress?: boolean;
  showLastAccessed?: boolean;
  className?: string;
  onFavoriteToggle?: (courseId: string) => void;
  activeTab?: string;
  variant?: "default" | "recommendation";
}

// Fallback image when course has no image (red/green/blue stacked books)
const COURSE_IMAGE_FALLBACK = "/images/course-fallback-books.png";

// Fallbacks for missing data (easy to remove later)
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

function GradientProgressBar({
  percent,
  fullWidth = false,
}: {
  percent: number;
  fullWidth?: boolean;
}) {
  return (
    <div
      className={`flex items-center ${
        fullWidth ? "w-full" : "w-28 min-w-[80px]"
      }`}
    >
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

const CourseCard: React.FC<CourseCardProps> = ({
  course,
  onClick,
  userAccessRank = 0,
  showProgress = true,
  className = "",
  onFavoriteToggle,
  activeTab = "all-available",
  variant = "default",
}) => {
  const [isFavorite, setIsFavorite] = React.useState(course.isFavorite);
  const [animateHeart, setAnimateHeart] = React.useState(false);
  const [imageError, setImageError] = React.useState(false);
  const router = useRouter();

  // Reset image error when course or its image URL changes so we retry when API returns a valid URL
  React.useEffect(() => {
    setImageError(false);
  }, [course.courseId, course.imageUrl, course.image]);

  // Use course image from API (imageUrl) when present, fallback when missing or on load error
  const imageSrc =
    (course.imageUrl ?? course.image) && !imageError
      ? (course.imageUrl ?? course.image)
      : COURSE_IMAGE_FALLBACK;

  const handleClick = () => {
    if (variant === "recommendation") {
      // Navigate to course overview/get started page for recommendations
      router.push(`/courses/overview/${course.courseId}`);
    } else if (onClick && course.courseId) {
      onClick(course.courseId);
    }
  };

  // Use real data if available, otherwise fallback
  const instructor = course.instructor
    ? `${course.instructor.firstName} ${course.instructor.lastName}`
    : FALLBACKS.instructor;
  const category = course.category || FALLBACKS.category;
  const lessons = course.lessons ?? FALLBACKS.lessons;
  const duration = course.hours ?? FALLBACKS.duration;
  const rating = course.rating ?? FALLBACKS.rating;
  const reviews = course.reviews ?? FALLBACKS.reviews;
  const progress = 0; // Mock progress for now
  const isEnrolled = activeTab === "enrolled"; // Check if we're on enrolled tab
  // Get course access rank (default to 0 if not set)
  const courseAccessRank = 0;

  // Check if user needs to upgrade to access this course
  const showCrown = isUpgradeRequired(userAccessRank, courseAccessRank);

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Check if courseId is valid before proceeding
    if (!course.courseId) {
      console.error("Cannot toggle favorite: courseId is missing", course);
      return;
    }
    
    setAnimateHeart(true);

    try {
      // Call the real API with just the courseId
      onFavoriteToggle?.(course.courseId);
      // Optimistically update the UI
      setIsFavorite((fav: boolean | undefined) => !fav);
    } catch (err) {
      console.error("Error updating favorite:", err);
      // Revert the optimistic update on error
      setIsFavorite((fav: boolean | undefined) => !fav);
    } finally {
      setTimeout(() => setAnimateHeart(false), 300);
    }
  };

  // Render tab-specific information
  const renderTabSpecificInfo = () => {
    switch (activeTab) {
      case "enrolled":
        return (
          <div className="flex items-center gap-3 mb-2">
            <GradientProgressBar percent={progress} fullWidth={true} />
            <span className="text-xs text-gray-500">{progress}%</span>
          </div>
        );

      case "top-rated":
        return (
          <div className="flex items-center gap-2 mb-2 text-xs text-gray-600">
            <FaStar className="text-yellow-400" />
            <span className="font-semibold text-gray-800">
              {rating.toFixed(1)}
            </span>
            <span className="text-gray-500">({reviews} ratings)</span>
          </div>
        );

      case "popular":
        return (
          <div className="flex items-center gap-2 mb-2 text-xs text-gray-600">
            <FaUsers className="text-blue-500" />
            <span className="font-semibold text-gray-800">
              {course.enrolledUsers || 0}
            </span>
            <span className="text-gray-500">students enrolled</span>
          </div>
        );

      case "favorites":
        return (
          <div className="flex items-center gap-2 mb-2 text-xs text-gray-600">
            <FaHeart className="text-red-500" />
            <span className="text-gray-500">Added to favorites</span>
          </div>
        );

      default:
        return null;
    }
  };

  // Sleeker design for recommendation cards - replicating the modern design
  if (variant === "recommendation") {
    return (
      <div
        onClick={handleClick}
        className={`relative w-full bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group overflow-hidden ${className} max-w-[320px]`}
      >
        {/* Course Illustration */}
        <div className="relative h-32 bg-gradient-to-br from-purple-100 via-indigo-50 to-blue-50 flex items-center justify-center overflow-hidden">
          {/* Background decorative elements */}
          <div className="absolute inset-0">
            {/* Chart/Graph illustration */}
            <div className="absolute top-4 left-4 w-8 h-6 bg-green-200 rounded-sm opacity-60"></div>
            <div className="absolute top-6 right-6 w-12 h-8 bg-blue-400 rounded-md flex items-center justify-center">
              <div className="w-8 h-1 bg-white rounded-full"></div>
            </div>
            <div className="absolute bottom-4 right-4 w-6 h-4 bg-pink-200 rounded-sm opacity-70"></div>
            
            {/* Floating UI elements */}
            <div className="absolute top-3 right-12 w-4 h-4 bg-white rounded border border-gray-200 shadow-sm"></div>
            <div className="absolute bottom-6 left-6 w-3 h-3 bg-yellow-300 rounded-full"></div>
          </div>
          
          {/* Books icon illustration */}
          <div className="relative z-10 flex items-center justify-center">
            <div className="text-6xl opacity-90 group-hover:scale-110 transition-transform duration-300">📚</div>
          </div>
          
          {/* Circular arrow button */}
          <div className="absolute bottom-3 right-3 w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center group-hover:bg-gray-900 transition-colors duration-200">
            <FaArrowRight className="text-white text-xs group-hover:translate-x-0.5 transition-transform duration-200" />
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-2">
          {/* Title */}
          <h3 className="font-semibold text-gray-900 text-base leading-tight overflow-hidden" 
              style={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}>
            {course.title}
          </h3>

          {/* Instructor and category */}
          <div className="flex items-center text-sm text-gray-500">
            <span className="truncate">{instructor}</span>
            <span className="mx-2">-</span>
            <span className="truncate">{category}</span>
          </div>
        </div>
      </div>
    );
  }

  // Default card design for main course grid
  return (
    <div
      onClick={handleClick}
      className={`relative w-full h-full bg-white border border-gray-200 shadow-sm hover:shadow-md transition flex flex-col rounded-xl p-2 ${className} ${
        onClick || variant === "recommendation" ? "cursor-pointer" : ""
      } max-w-[300px]`}
    >
      {/* Course Image from API (imageUrl); fallback to placeholder when no image or load error */}
      <div className="relative">
        <img
          src={imageSrc}
          alt={course.title}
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
                aria-label={`Upgrade to higher tier required`}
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
        {course.title}
      </div>

      {/* Tab-specific information */}
      {renderTabSpecificInfo()}

      {/* Bottom section - Always show course info consistently */}
      <div className="flex items-center justify-between mt-auto text-xs text-gray-500">
        <div className="flex items-center gap-1 text-gray-700">
          <FaStar className="text-yellow-400" />
          <span className="font-semibold">{rating}</span>
          <span className="mx-1">•</span>
          <span>{reviews} reviews</span>
        </div>
        {isEnrolled && showProgress ? (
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
          <span className="whitespace-nowrap">
            {lessons} Lessons • {duration} Hours
          </span>
        )}
      </div>
    </div>
  );
};

export default CourseCard;
