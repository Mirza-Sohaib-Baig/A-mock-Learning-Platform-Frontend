import { ChevronLeft, ChevronRight } from "lucide-react";

interface Lecture {
  time: string;
  title: string;
  type: string;
  platform: string;
  color: string;
}

interface LecturesCalendarProps {
  lectures: Lecture[];
  currentMonth?: string;
}

export function LecturesCalendar({
  lectures,
  currentMonth = "May 2025",
}: LecturesCalendarProps) {
  return (
    <div className="bg-white rounded-xl shadow-md p-4 lg:p-7">
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold text-base lg:text-lg">Lectures</span>
        <button className="text-blue-600 text-xs lg:text-sm font-medium hover:underline">
          View All
        </button>
      </div>

      {/* Month navigation */}
      <div className="flex items-center justify-center gap-3 lg:gap-4 mb-3 lg:mb-4">
        <button className="w-6 h-6 lg:w-8 lg:h-8 flex items-center justify-center rounded-full bg-white border border-gray-200 shadow-sm">
          <ChevronLeft className="h-3 w-3 lg:h-4 lg:w-4" />
        </button>
        <span className="font-semibold text-sm lg:text-base">
          {currentMonth}
        </span>
        <button className="w-6 h-6 lg:w-8 lg:h-8 flex items-center justify-center rounded-full bg-white border border-gray-200 shadow-sm">
          <ChevronRight className="h-3 w-3 lg:h-4 lg:w-4" />
        </button>
      </div>

      {/* Days row */}
      <div className="grid grid-cols-5 gap-1 lg:gap-2 mb-6 lg:mb-8">
        <div className="flex flex-col items-center">
          <span className="text-xs font-bold text-gray-700">20</span>
          <span className="text-xs text-gray-400">Sat</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-xs font-bold text-gray-700">21</span>
          <span className="text-xs text-gray-400">Sun</span>
        </div>
        <div className="flex flex-col items-center">
          <div className="flex flex-col items-center bg-gradient-to-b from-blue-500 to-purple-500 text-white rounded-lg px-2 lg:px-3 py-1 font-semibold">
            <span className="text-xs font-bold">22</span>
            <span className="text-xs font-bold">Mon</span>
          </div>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-xs font-bold text-gray-700">23</span>
          <span className="text-xs text-gray-400">Tue</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-xs font-bold text-gray-700">24</span>
          <span className="text-xs text-gray-400">Wed</span>
        </div>
      </div>

      {/* Lectures list */}
      <div className="space-y-3 lg:space-y-5">
        {lectures.map((lecture, index) => (
          <div key={index} className="flex items-center gap-3 lg:gap-5">
            <div
              className="font-bold rounded-md w-16 lg:w-20 h-8 lg:h-10 flex items-center justify-center text-xs lg:text-sm"
              style={{
                backgroundColor: lecture.color,
                color:
                  lecture.color === "bg-purple-100" ? "#8b5cf6" : "#ca8a04",
              }}
            >
              {lecture.time}
            </div>
            <div className="flex-1">
              <div className="font-semibold text-xs lg:text-sm">
                {lecture.title}
              </div>
              <div className="text-xs text-gray-500">
                <span className="text-blue-500 font-medium">
                  {lecture.type}
                </span>{" "}
                - {lecture.platform}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
