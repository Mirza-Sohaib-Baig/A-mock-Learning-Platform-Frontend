import { Progress } from "@/components/ui/progress";
import { LinuxIcon, GitIcon, DockerIcon } from "@/components/icons";

const courses = [
  {
    title: "Learn Linux",
    category: "Design",
    lessons: "13 Lessons",
    hours: "21 Hours",
    progress: 100,
    status: "Done",
    icon: LinuxIcon
  },
  {
    title: "Master Git & GitHub",
    category: "Product",
    lessons: "15 Lessons",
    hours: "21 Hours",
    progress: 70,
    status: "Resume",
    icon: GitIcon
  },
  {
    title: "Understand Docker and",
    category: "Development",
    lessons: "21 Lessons",
    hours: "21 Hours",
    progress: 25,
    status: "Resume",
    icon: DockerIcon
  }
];

export function LearningGoals() {
  return (
    <div className="space-y-2">
      {/* Header */}
      <h3 className="text-sm font-semibold text-black dark:text-white">Learning Goals</h3>

      {/* Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {courses.map((course, index) => (
          <div
            key={index}
            className="relative border border-[#E4E4E4] dark:border-gray-700 rounded-[10px] bg-gradient-faded dark:bg-gray-800 p-5"
          >
            {/* Course Icon */}
            <div className="w-10 h-10 bg-white dark:bg-gray-700 rounded-[5px] mb-4 flex items-center justify-center">
              <course.icon className="w-6 h-6" />
            </div>
            
            {/* Course Title and Category */}
            <div className="mb-3">
              <h4 className="text-xs font-semibold text-black dark:text-white mb-1 leading-[14px]">
                {course.title}
              </h4>
              <p className="text-xs font-medium text-[#989898] dark:text-gray-400">{course.category}</p>
            </div>

            {/* Progress Bar */}
            <div className="relative w-full h-2 bg-white rounded-full mb-4 overflow-hidden">
              <div
                className="h-full bg-gradient rounded-full transition-all"
                style={{ width: `${course.progress}%` }}
              />
            </div>

            {/* Course Stats */}
            <div className="flex justify-between items-center text-[11px] font-medium text-[#989898] dark:text-gray-400 mb-3">
              <span>{course.lessons}</span>
              <span>{course.hours}</span>
            </div>

            {/* Status */}
            <div className="absolute bottom-5 right-5">
              <span className={`text-[11px] font-medium ${
                course.status === "Done"
                  ? "text-black"
                  : "text-gradient"
              }`}>
                {course.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
