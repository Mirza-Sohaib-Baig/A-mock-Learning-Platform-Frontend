import { FileCheck, GraduationCap, UserCheck } from "lucide-react";

export function OverviewCards() {
  return (
    <div>
      <h3 className="text-lg lg:text-xl font-semibold mb-3 lg:mb-4">
        Overview
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
        {/* Total Assigned Courses */}
        <div className="flex items-center bg-blue-50 dark:bg-blue-950 rounded-xl p-3 lg:p-4">
          <div className="flex items-center justify-center w-8 h-8 lg:w-10 lg:h-10 bg-blue-700 rounded-lg mr-3 lg:mr-4">
            <GraduationCap className="w-4 h-4 lg:w-5 lg:h-5 text-white" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs lg:text-sm text-muted-foreground">
              Total Assigned Courses
            </span>
            <span className="text-base lg:text-lg font-bold text-foreground">
              5 Courses
            </span>
          </div>
        </div>

        {/* Currently Assigned Students */}
        <div className="flex items-center bg-orange-50 dark:bg-orange-950 rounded-xl p-3 lg:p-4">
          <div className="flex items-center justify-center w-8 h-8 lg:w-10 lg:h-10 bg-orange-500 rounded-lg mr-3 lg:mr-4">
            <UserCheck className="w-4 h-4 lg:w-6 lg:h-6 text-white" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs lg:text-sm text-muted-foreground">
              Currently Assigned Students
            </span>
            <span className="text-base lg:text-lg font-bold text-foreground">
              60
            </span>
          </div>
        </div>

        {/* Total Students Taught */}
        <div className="flex items-center bg-green-50 dark:bg-green-950 rounded-xl p-3 lg:p-4">
          <div className="flex items-center justify-center w-8 h-8 lg:w-10 lg:h-10 bg-green-600 rounded-lg mr-3 lg:mr-4">
            <FileCheck className="w-4 h-4 lg:w-5 lg:h-5 text-white" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs lg:text-sm text-muted-foreground">
              Total Students Taught
            </span>
            <span className="text-base lg:text-lg font-bold text-foreground">
              100
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
