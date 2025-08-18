interface CourseOverviewContentProps {
  onNext?: () => void;
  onPrevious?: () => void;
  canGoNext?: boolean;
  canGoPrevious?: boolean;
}

export function CourseOverviewContent({
  onNext,
  onPrevious,
  canGoNext = false,
  canGoPrevious = false,
}: CourseOverviewContentProps = {}) {
  return (
    <div className="h-full flex flex-col">
      {/* Main Title */}
      <div className="flex justify-between items-start mb-6">
        <h1 className="text-xs font-semibold text-black font-[Poppins]">
          Expanded Lecture: Embracing Python - The Language of Now and the Future
        </h1>
      </div>

      {/* Content Area */}
      <div className="flex-1 space-y-6">
        {/* Introduction Section */}
        <div className="rounded-[10px] border border-[#E4E4E4] bg-white p-5">
          <h2 className="text-xs font-semibold text-[#333] leading-[19px] font-[Poppins] mb-8">
            🌟 Introduction
          </h2>
          <div className="text-xs font-medium text-[#666] leading-[19px] font-[Poppins]">
            Welcome to the dynamic world of Python programming. As we navigate a digital-centric era, Python's role becomes increasingly pivotal. In this course, you will actively explore Python's multifaceted applications and enhance your proficiency, equipping you to excel in various professional landscapes with this versatile language.
            <br /><br />
            Why Python? A Deeper Perspective
            <br />
            Python's ascent in popularity is rooted in its user-friendliness and adaptability. It's the preferred choice for beginners and expert developers, renowned for its elegant handling of complex data and a vast spectrum of programming capabilities. Through this course, you'll engage in hands-on learning and explore Python's practical applications in web scraping, data visualization, API integration, and more.Python's influence spans across diverse sectors:
          </div>
        </div>

        {/* Categories Section */}
        <div>
          {/* Category Header */}
          <h3 className="text-xs font-semibold text-[#333] leading-[19px] font-[Poppins] mb-6">
            Category
          </h3>

          {/* Category Content Container */}
          <div className="flex gap-2">
            {/* Left Column - Category Names */}
            <div className="w-[230px] rounded-[10px] bg-[#F4F6F8] p-5 space-y-6">
              <div className="text-xs font-medium text-[#666] leading-[19px] font-[Poppins]">
                Web Development
              </div>
              <div className="text-xs font-medium text-[#666] leading-[19px] font-[Poppins]">
                Data Analysis and Visualization
              </div>
              <div className="text-xs font-medium text-[#666] leading-[19px] font-[Poppins]">
                Machine Learning and AI
              </div>
              <div className="text-xs font-medium text-[#666] leading-[19px] font-[Poppins]">
                Automation and Scripting
              </div>
              <div className="text-xs font-medium text-[#666] leading-[19px] font-[Poppins]">
                APIs and Microservices
              </div>
              <div className="text-xs font-medium text-[#666] leading-[19px] font-[Poppins]">
                Python's Advantages Over Other Languages
              </div>
            </div>

            {/* Right Column - Descriptions */}
            <div className="flex-1 rounded-[10px] bg-[#F4F6F8] p-5 space-y-4">
              <div className="text-xs font-medium text-[#666] leading-[19px] font-[Poppins]">
                Python frameworks like Django and Flask make complex web application development straightforward and efficient.
              </div>
              <div className="text-xs font-medium text-[#666] leading-[19px] font-[Poppins]">
                Tools such as Pandas and Matplotlib make Python essential for data analysis, complementing platforms like R and MATLAB.
              </div>
              <div className="text-xs font-medium text-[#666] leading-[19px] font-[Poppins]">
                Libraries like TensorFlow and scikit-learn position Python at the forefront of AI and ML, simplifying advanced model development.
              </div>
              <div className="text-xs font-medium text-[#666] leading-[19px] font-[Poppins]">
                Python enhances productivity by automating repetitive tasks and streamlining workflows across various fields.
              </div>
              <div className="text-xs font-medium text-[#666] leading-[19px] font-[Poppins]">
                Python is key in developing robust APIs and microservices, which are vital for modern software interconnectivity.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-8 pt-6">
        <button
          className="w-[100px] h-[30px] rounded-[5px] border border-[#EAECEF] bg-white text-xs font-medium text-[#6B7987] font-[Poppins] disabled:opacity-50"
          onClick={onPrevious}
          disabled={!canGoPrevious}
        >
          Back
        </button>
        <button
          className="w-[100px] h-[30px] rounded-[5px] bg-[#0C5FED] text-xs font-medium text-white font-[Poppins] disabled:opacity-50 disabled:bg-gray-400"
          onClick={onNext}
          disabled={!canGoNext}
        >
          Next
        </button>
      </div>
    </div>
  );
}
