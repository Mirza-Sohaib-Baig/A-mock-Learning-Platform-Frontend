import { useResumeCourse } from "@/hooks/use-learner-dashboard";
import { ArrowRight, Loader2 } from "lucide-react";

interface ResumeCourseBannerProps {
  imageUrl?: string;
  category?: string;
  title?: string;
  onResume?: () => void;
}

// Add custom keyframes for arrow animation
const arrowAnimation = `
@keyframes arrow-bounce {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(8px); }
}
`;

export function ResumeCourseBanner({
  imageUrl: propImageUrl,
  category: propCategory,
  title: propTitle,
  onResume: propOnResume,
}: ResumeCourseBannerProps) {
  // Fetch resume course from API
  const { data: resumeCourse, isLoading, error } = useResumeCourse();

  // Use API data or fallback to props
  const imageUrl = resumeCourse?.imageUrl || propImageUrl || "/images/auth-image.png";
  const category = resumeCourse?.category || propCategory || "Course";
  const title = resumeCourse?.title || propTitle || "Continue Learning";
  
  const handleResume = () => {
    if (resumeCourse?.courseId) {
      // Navigate to the course content page
      window.location.href = `/course-content/${resumeCourse.courseId}`;
    } else if (propOnResume) {
      propOnResume();
    }
  };

  if (isLoading) {
    return (
      <div className="relative h-36 lg:h-48 rounded-2xl shadow-lg w-full bg-gray-100 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        <span className="ml-2 text-gray-500">Loading current course...</span>
      </div>
    );
  }

  if (error || !resumeCourse) {
    return (
      <div className="relative h-36 lg:h-48 rounded-2xl shadow-lg w-full bg-gray-100 flex items-center justify-center">
        <div className="text-center text-gray-500">
          <p className="text-sm">No course in progress</p>
          <p className="text-xs mt-1">Start a new course to see it here</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{arrowAnimation}</style>
      <div
        className="relative h-36 lg:h-48 rounded-2xl shadow-lg w-full"
        style={{
          background:
            "linear-gradient(90deg, #7F5AF0 0%, #5F4BFF 50%, #B16CEA 100%)",
        }}
      >
        {/* Image floats above gradient, covers left 40% */}
        <img
          src={imageUrl}
          alt={title}
          className="absolute left-0 top-0 h-full object-contain rounded-tl-2xl rounded-bl-2xl rounded-tr-[100px] shadow-lg"
          style={{ width: "45%" }}
        />
        {/* Content right-aligned in gradient area */}
        <div className="flex h-full w-full items-center justify-end relative pr-6 lg:pr-12">
          <div className="flex flex-col items-end text-right w-full max-w-xl">
            <div className="mb-1 lg:mb-2 text-xs lg:text-sm opacity-90 text-white">
              {category}
            </div>
            <h2 className="text-lg lg:text-2xl font-bold leading-tight mb-2 lg:mb-4 text-white">
              {title}
            </h2>
          </div>
          {/* Resume Button bottom right, text-only */}
          <button
            className="absolute bottom-4 lg:bottom-6 right-6 lg:right-12 text-white text-sm lg:text-base font-semibold flex items-center gap-1 lg:gap-2 hover:underline focus:outline-none z-20"
            onClick={handleResume}
          >
            Resume Course
            <span
              style={{
                display: "inline-block",
                animation: "arrow-bounce 1s infinite",
              }}
            >
              <ArrowRight className="h-3 w-3 lg:h-4 lg:w-4" />
            </span>
          </button>
        </div>
        {/* Dots: centered at bottom of banner */}
        <div className="absolute bottom-3 lg:bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 lg:gap-2 z-30">
          <div className="w-1.5 h-1.5 lg:w-2 lg:h-2 bg-white rounded-full"></div>
          <div className="w-1.5 h-1.5 lg:w-2 lg:h-2 bg-white/50 rounded-full"></div>
          <div className="w-1.5 h-1.5 lg:w-2 lg:h-2 bg-white/50 rounded-full"></div>
        </div>
      </div>
    </>
  );
}
