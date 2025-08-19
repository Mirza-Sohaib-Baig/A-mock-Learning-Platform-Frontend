interface BriefHistoryContentProps {
  onNext?: () => void;
  onPrevious?: () => void;
  canGoNext?: boolean;
  canGoPrevious?: boolean;
}

export function BriefHistoryContent({
  onNext,
  onPrevious,
  canGoNext = false,
  canGoPrevious = false,
}: BriefHistoryContentProps = {}) {
  return (
    <div className="h-full flex flex-col">
      {/* Content Title */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xs font-semibold text-black">
          Reading: Brief-History.md
        </h2>
      </div>

      {/* Content Area */}
      <div className="flex-1 space-y-6">
        {/* Main Content Section */}
        <div className="bg-white border border-[#E4E4E4] rounded-[10px] p-5">
          <h3 className="text-xs font-semibold text-[#333333] mb-4 leading-[19px]">
            🌟 Introduction
          </h3>
          <div className="text-xs font-medium text-[#666666] leading-[19px] whitespace-pre-line">
            Welcome to the dynamic world of Python programming. As we navigate a
            digital-centric era, Python's role becomes increasingly pivotal. In
            this course, you will actively explore Python's multifaceted
            applications and enhance your proficiency, equipping you to excel in
            various professional landscapes with this versatile language. Why
            Python? A Deeper Perspective Python's ascent in popularity is rooted
            in its user-friendliness and adaptability. It's the preferred choice
            for beginners and expert developers, renowned for its elegant
            handling of complex data and a vast spectrum of programming
            capabilities. Through this course, you'll engage in hands-on
            learning and explore Python's practical applications in web
            scraping, data visualization, API integration, and more. Python's
            influence spans across diverse sectors:
          </div>
        </div>

        {/* Categories Section */}
        <div className="space-y-6">
          <div className="flex gap-6">
            {/* Left Column - Categories */}
            <div className="w-[230px] bg-[#F4F6F8] rounded-[10px] p-5 space-y-6">
              <div className="text-xs font-medium text-[#666666] leading-[19px]">
                Web Development
              </div>
              <div className="text-xs font-medium text-[#666666] leading-[19px]">
                Data Analysis and Visualization
              </div>
              <div className="text-xs font-medium text-[#666666] leading-[19px]">
                Machine Learning and AI
              </div>
              <div className="text-xs font-medium text-[#666666] leading-[19px]">
                Automation and Scripting
              </div>
              <div className="text-xs font-medium text-[#666666] leading-[19px]">
                APIs and Microservices
              </div>
              <div className="text-xs font-medium text-[#666666] leading-[19px]">
                Python's Advantages Over Other Languages
              </div>
            </div>

            {/* Right Column - Descriptions */}
            <div className="flex-1 bg-[#F4F6F8] rounded-[10px] p-5 space-y-6">
              <div className="text-xs font-medium text-[#666666] leading-[19px]">
                Python frameworks like Django and Flask make complex web
                application development straightforward and efficient.
              </div>
              <div className="text-xs font-medium text-[#666666] leading-[19px]">
                Tools such as Pandas and Matplotlib make Python essential for
                data analysis, complementing platforms like R and MATLAB.
              </div>
              <div className="text-xs font-medium text-[#666666] leading-[19px]">
                Libraries like TensorFlow and scikit-learn position Python at
                the forefront of AI and ML, simplifying advanced model
                development.
              </div>
              <div className="text-xs font-medium text-[#666666] leading-[19px]">
                Python enhances productivity by automating repetitive tasks and
                streamlining workflows across various fields.
              </div>
              <div className="text-xs font-medium text-[#666666] leading-[19px]">
                Python is key in developing robust APIs and microservices, which
                are vital for modern software interconnectivity.
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center mt-8">
            <h4 className="text-xs font-semibold text-[#333333]">Category</h4>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-8 pt-6">
        <button
          className="w-[100px] h-[30px] bg-white border border-[#EAECEF] rounded-[5px] text-xs font-medium text-[#6B7987] disabled:opacity-50"
          onClick={onPrevious}
          disabled={!canGoPrevious}
        >
          Back
        </button>
        <button
          className="w-[100px] h-[30px] bg-[#0C5FED] rounded-[5px] text-xs font-medium text-white disabled:opacity-50 disabled:bg-gray-400"
          onClick={onNext}
          disabled={!canGoNext}
        >
          Next
        </button>
      </div>
    </div>
  );
}
