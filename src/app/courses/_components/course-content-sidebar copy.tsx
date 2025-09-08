"use client";

import { Button } from "@/components/ui/button";
import { useUser } from "@/hooks/use-user";
import { cn } from "@/lib/utils";
import {
    CheckCircle2,
    ChevronDown,
    FileEdit,
    Lock,
    LogOut,
    MoveLeft,
} from "lucide-react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";

const sidebarData = {
  courseTitle: "Course Content",
  backToCourses: "Back to Courses",
  modules: [
    {
      id: "module-1",
      title: "Module-Introduction to python",
      isExpanded: true,
      lessons: [
        {
          id: "lesson-1",
          title: "Lesson-Introduction",
          isExpanded: true,
          isActive: true,
          contents: [
            {
              id: "content-1",
              type: "reading",
              title: "Reading: Why Python.md",
              duration: "10 minutes",
              isCompleted: true,
            },
            {
              id: "content-2",
              type: "reading",
              title: "Reading: Brief-History.md",
              duration: "22 minutes",
              isCompleted: true,
            },
            {
              id: "content-3",
              type: "video",
              title: "Video: Video.mkv.json.md",
              duration: "15 minutes",
              isCompleted: true,
            },
            {
              id: "content-4",
              type: "reading",
              title: "Reading: Course Overview",
              duration: "18 minutes",
              isCompleted: true,
            },
            {
              id: "content-5",
              type: "assignment",
              title: "Practice Assignment: Exam Questions .json",
              duration: "18 minutes",
              href: "/practice-assignment",
              isActive: false,
            },
          ],
        },
        {
          id: "lesson-2",
          title: "Advance Concept-Lesson",
          isExpanded: false,
        },
      ],
    },
    {
      id: "module-2",
      title: "Module-Advanced",
      isExpanded: false,
      lessons: [
        {
          id: "lesson-3",
          title: "Lesson-Intro-Lesson",
          isExpanded: false,
        },
      ],
    },
  ],
  finalExam: {
    title: "Final Exam",
    duration: "45 minutes",
    isLocked: true,
  },
};

export function CourseContentSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const user = useUser((state) => state.user);

  const logOut = () => {
    localStorage.removeItem("access_token");
    router.replace("/signin");
  };

  // Helper function to determine if user should be redirected to learner dashboard
  const isLearnerRole = (roles: string[]): boolean => {
    const learnerRoles = ['learner', 'Learner', 'student', 'Student'];
    return roles.some(role => learnerRoles.includes(role));
  };

  // Determine the courses link based on user role
  const coursesLink = user?.roles && !isLearnerRole(user.roles)
    ? "/admin/courses"
    : "/courses";

  const handleContentClick = (content: any) => {
    if (content.href) {
      router.push(content.href);
    }
  };

  const isContentActive = (content: any) => {
    if (content.href) {
      return pathname === content.href;
    }
    return false;
  };

  return (
    <aside className="w-[243px] h-screen bg-[#F4F6F8] sticky top-0 flex flex-col">
      {/* Logo */}
      <div className="flex justify-center items-center pt-5 pb-4">
        <Image
          src="/images/logo.png"
          alt="Stellar"
          width={134}
          height={27}
          className="max-w-[134px]"
        />
      </div>

      {/* Back to Courses */}
      <div className="px-2.5 mb-4">
        <Button
          variant="ghost"
          className="w-full justify-start h-7 text-xs text-gray-500 bg-[#F4F6F8] rounded-md px-3"
          onClick={() => router.push(coursesLink)}
        >
          <MoveLeft className="w-4 h-3 mr-2" />
          Back to Courses
        </Button>
      </div>

      {/* Course Content Title */}
      <div className="px-2.5 mb-4">
        <p className="text-sm text-black font-normal">Course Content</p>
      </div>

      {/* Course Content List */}
      <div className="flex-1 px-2.5 overflow-y-auto">
        <div className="space-y-1">
          {sidebarData.modules.map((module) => (
            <div key={module.id}>
              {/* Module Header */}
              <div className="h-7 flex items-center justify-between bg-[#F4F6F8] rounded-md px-2.5">
                <span className="text-xs text-gray-500 font-normal">
                  {module.title}
                </span>
                <ChevronDown
                  className={cn("w-5 h-5 text-gray-400 transition-transform", {
                    "-rotate-90": !module.isExpanded,
                  })}
                />
              </div>

              {/* Module Content */}
              {module.isExpanded && (
                <div className="ml-2.5 space-y-1">
                  {module.lessons.map((lesson) => (
                    <div key={lesson.id}>
                      {/* Lesson Header */}
                      <div
                        className={cn(
                          "h-7 flex items-center justify-between rounded-md px-2.5",
                          lesson.isActive ? "bg-[#232731]" : "bg-[#F4F6F8]"
                        )}
                      >
                        <span
                          className={cn(
                            "text-xs font-normal",
                            lesson.isActive ? "text-white" : "text-gray-500"
                          )}
                        >
                          {lesson.title}
                        </span>
                        <ChevronDown
                          className={cn(
                            "w-5 h-5 transition-transform",
                            lesson.isActive ? "text-white" : "text-gray-400",
                            !lesson.isExpanded && "-rotate-90"
                          )}
                        />
                      </div>

                      {/* Lesson Content */}
                      {lesson.isExpanded && lesson.contents && (
                        <div className="ml-2.5 space-y-1">
                          {lesson.contents.map((content) => {
                            const isActive = isContentActive(content);
                            return (
                              <div
                                key={content.id}
                                onClick={() => handleContentClick(content)}
                                className={cn(
                                  "min-h-[55px] rounded-md p-3 flex items-start gap-2 cursor-pointer transition-all",
                                  isActive
                                    ? "bg-white border-b-[3px] border-b-[#155BE9]"
                                    : "bg-[#F4F6F8] hover:bg-gray-200"
                                )}
                              >
                                {/* Completion Icon */}
                                <div className="mt-0.5">
                                  {content.isCompleted ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                                  ) : content.type === "assignment" ? (
                                    <FileEdit className="w-3.5 h-3.5 text-gray-600" />
                                  ) : (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                                  )}
                                </div>

                                {/* Content Details */}
                                <div className="flex-1">
                                  <p
                                    className={cn(
                                      "text-xs leading-4 mb-1",
                                      content.isCompleted
                                        ? "text-black"
                                        : isActive
                                        ? "text-black"
                                        : "text-gray-500"
                                    )}
                                  >
                                    {content.title}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {content.duration}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Final Exam */}
          <div className="mt-4">
            <div className="min-h-[55px] bg-[#F4F6F8] rounded-md p-3 flex items-start gap-2">
              <div className="mt-0.5">
                <Lock className="w-3.5 h-3.5 text-gray-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-black leading-4 mb-1">
                  {sidebarData.finalExam.title}
                </p>
                <p className="text-xs text-gray-500">
                  {sidebarData.finalExam.duration}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Logout Button */}
      <div className="p-2.5 mt-auto">
        <Button
          variant="ghost"
          className="w-full justify-start text-xs text-gray-500"
          onClick={logOut}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Log Out
        </Button>
      </div>
    </aside>
  );
}
