import { Button } from "@/components/ui/button";
import { VideoContent } from "./video-content";
import { BriefHistoryContent } from "../../../../(course-content)/_components/brief-history-content";
import { CourseOverviewContent } from "./course-overview-content";
import { PracticeAssignmentOverview } from "./practice-assignment-overview";

interface ContentItem {
  id: string;
  type: "reading" | "video" | "assignment" | "exam";
  title: string;
  duration: string;
  completed: boolean;
  locked: boolean;
  active: boolean;
  content?: string;
}

interface CourseContentMainProps {
  content: ContentItem | null;
  onNext?: () => void;
  onPrevious?: () => void;
  canGoNext?: boolean;
  canGoPrevious?: boolean;
}

export function CourseContentMain({
  content,
  onNext,
  onPrevious,
  canGoNext = false,
  canGoPrevious = false,
}: CourseContentMainProps) {
  const defaultContent = {
    title:
      "Expanded Lecture: Embracing Python - The Language of Now and the Future",
    sections: [
      {
        title: "🌟 Introduction",
        content: `Welcome to the dynamic world of Python programming. As we navigate a digital-centric era, Python's role becomes increasingly pivotal. In this course, you will actively explore Python's multifaceted applications and enhance your proficiency, equipping you to excel in various professional landscapes with this versatile language.

Why Python? A Deeper Perspective
Python's ascent in popularity is rooted in its user-friendliness and adaptability. It's the preferred choice for beginners and expert developers, renowned for its elegant handling of complex data and a vast spectrum of programming capabilities. Through this course, you'll engage in hands-on learning and explore Python's practical applications in web scraping, data visualization, API integration, and more.Python's influence spans across diverse sectors:`,
      },
      {
        title: "Category",
        categories: [
          {
            title: "Web Development",
            description:
              "Python frameworks like Django and Flask make complex web application development straightforward and efficient.",
          },
          {
            title: "Data Analysis and Visualization",
            description:
              "Tools such as Pandas and Matplotlib make Python essential for data analysis, complementing platforms like R and MATLAB.",
          },
          {
            title: "Machine Learning and AI",
            description:
              "Libraries like TensorFlow and scikit-learn position Python at the forefront of AI and ML, simplifying advanced model development.",
          },
          {
            title: "Automation and Scripting",
            description:
              "Python enhances productivity by automating repetitive tasks and streamlining workflows across various fields.",
          },
          {
            title: "APIs and Microservices",
            description:
              "Python is key in developing robust APIs and microservices, which are vital for modern software interconnectivity.",
          },
          {
            title: "Python's Advantages Over Other Languages",
            description: "",
          },
        ],
      },
    ],
  };

  // Show original design for "Why Python.md" content, simple display for others
  const isWhyPythonContent = content?.id === "reading-why-python";
  const isBriefHistoryContent = content?.id === "reading-brief-history";
  const isCourseOverviewContent = content?.id === "reading-course-overview";
  const displayTitle = content
    ? `${
        content.type === "reading"
          ? "Reading"
          : content.type === "video"
          ? "Video"
          : content.type === "assignment"
          ? "Practice Assignment"
          : "Exam"
      }: ${content.title}`
    : defaultContent.title;

  // Show video content for video type
  if (content?.type === "video") {
    return (
      <VideoContent
        title="Embracing Python - The Language of Now and the Future"
        duration="15m"
        viewCount="321,198"
        onNext={onNext}
        onPrevious={onPrevious}
        canGoNext={canGoNext}
        canGoPrevious={canGoPrevious}
      />
    );
  }

  // Show BriefHistoryContent for Brief History content
  if (content?.type === "reading" && isBriefHistoryContent) {
    return (
      <div className="flex-1 bg-white p-6 overflow-y-auto">
        <BriefHistoryContent
          onNext={onNext}
          onPrevious={onPrevious}
          canGoNext={canGoNext}
          canGoPrevious={canGoPrevious}
        />
      </div>
    );
  }

  // Show CourseOverviewContent for Course Overview content
  if (content?.type === "reading" && isCourseOverviewContent) {
    return (
      <div className="flex-1 bg-white p-6 overflow-y-auto">
        <CourseOverviewContent
          onNext={onNext}
          onPrevious={onPrevious}
          canGoNext={canGoNext}
          canGoPrevious={canGoPrevious}
        />
      </div>
    );
  }

  // Show PracticeAssignmentOverview for assignment type content
  if (content?.type === "assignment") {
    return (
      <div className="flex-1 bg-white overflow-y-auto">
        <PracticeAssignmentOverview
          onNext={onNext}
          onPrevious={onPrevious}
          canGoNext={canGoNext}
          canGoPrevious={canGoPrevious}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 bg-white p-6 overflow-y-auto">
      <div className="h-full flex flex-col">
        {/* Content Title */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xs font-semibold text-black">
            {isWhyPythonContent ? defaultContent.title : displayTitle}
          </h2>
        </div>

        {/* Content Area */}
        <div className="flex-1 space-y-6">
          {/* Main Content Section */}
          <div className="bg-white border border-[#E4E4E4] rounded-[10px] p-5">
            <h3 className="text-xs font-semibold text-[#333333] mb-4 leading-[19px]">
              {isWhyPythonContent
                ? defaultContent.sections[0].title
                : `🌟 ${
                    content?.type === "reading"
                      ? "Reading"
                      : content?.type === "video"
                      ? "Video Content"
                      : content?.type === "assignment"
                      ? "Practice Assignment"
                      : content?.type === "exam"
                      ? "Exam"
                      : "Introduction"
                  }`}
            </h3>
            <div className="text-xs font-medium text-[#666666] leading-[19px] whitespace-pre-line">
              {isWhyPythonContent
                ? defaultContent.sections[0].content
                : content?.content || "Content not available"}
            </div>
          </div>

          {/* Categories Section - only show for Why Python content */}
          {isWhyPythonContent && (
            <div className="space-y-6">
              <div className="flex gap-6">
                {/* Left Column - Categories */}
                <div className="w-[230px] bg-[#F4F6F8] rounded-[10px] p-5 space-y-6">
                  {defaultContent.sections[1].categories
                    .slice(0, 6)
                    .map((category, index) => (
                      <div
                        key={index}
                        className="text-xs font-medium text-[#666666] leading-[19px]"
                      >
                        {category.title}
                      </div>
                    ))}
                </div>

                {/* Right Column - Descriptions */}
                <div className="flex-1 bg-[#F4F6F8] rounded-[10px] p-5 space-y-6">
                  {defaultContent.sections[1].categories
                    .slice(0, 5)
                    .map((category, index) => (
                      <div
                        key={index}
                        className="text-xs font-medium text-[#666666] leading-[19px]"
                      >
                        {category.description}
                      </div>
                    ))}
                </div>
              </div>

              <div className="flex justify-between items-center mt-8">
                <h4 className="text-xs font-semibold text-[#333333]">
                  Category
                </h4>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8 pt-6">
          <Button
            variant="outline"
            className="w-[100px] h-[30px] bg-white border border-[#EAECEF] rounded-[5px] text-xs font-medium text-[#6B7987] disabled:opacity-50"
            onClick={onPrevious}
            disabled={!canGoPrevious}
          >
            Back
          </Button>
          <Button
            className="w-[100px] h-[30px] bg-[#0C5FED] rounded-[5px] text-xs font-medium text-white disabled:opacity-50 disabled:bg-gray-400"
            onClick={onNext}
            disabled={!canGoNext}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
