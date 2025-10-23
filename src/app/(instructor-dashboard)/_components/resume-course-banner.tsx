import { ArrowRight } from "lucide-react";

export function ResumeCourseBanner() {
  return (
    <div
      className="relative h-36 lg:h-48 rounded-2xl shadow-lg w-full"
      style={{
        background:
          "linear-gradient(90deg, #7F5AF0 0%, #5F4BFF 50%, #B16CEA 100%)",
      }}
    >
      {/* Image floats above gradient, covers left 40% */}
      <img
        src="/images/auth-image.png"
        alt="Development Course"
        className="absolute left-0 top-0 h-full object-contain rounded-tl-2xl rounded-bl-2xl rounded-tr-[100px] shadow-lg"
        style={{ width: "45%" }}
      />

      {/* Content right-aligned in gradient area */}
      <div className="flex h-full w-full items-center justify-end relative pr-6 lg:pr-12">
        <div className="flex flex-col items-end text-right w-full max-w-xl">
          <div className="mb-1 lg:mb-2 text-xs lg:text-sm opacity-90 text-white">
            Development
          </div>
          <h2 className="text-lg lg:text-2xl font-bold leading-tight mb-2 lg:mb-4 text-white">
            Getting Started with App Development
          </h2>
        </div>

        {/* Resume Button bottom right */}
        <button className="absolute bottom-4 lg:bottom-6 right-6 lg:right-12 text-white text-sm lg:text-base font-semibold flex items-center gap-1 lg:gap-2 hover:underline focus:outline-none z-20">
          Resume Course
          <ArrowRight className="h-3 w-3 lg:h-4 lg:w-4" />
        </button>
      </div>

      {/* Dots: centered at bottom of banner */}
      <div className="absolute bottom-3 lg:bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 lg:gap-2 z-30">
        <div className="w-1.5 h-1.5 lg:w-2 lg:h-2 bg-white rounded-full"></div>
        <div className="w-1.5 h-1.5 lg:w-2 lg:h-2 bg-white/50 rounded-full"></div>
        <div className="w-1.5 h-1.5 lg:w-2 lg:h-2 bg-white/50 rounded-full"></div>
      </div>
    </div>
  );
}
