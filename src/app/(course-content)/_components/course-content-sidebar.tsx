"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import { useCourseSidebar } from "../_hooks/use-course-sidebar";
import { Button } from "@/components/ui/button";
import { LogOut, MoveLeft, Plus } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { courseContent } from "@/constants/course-content";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/use-user";

export function CourseContentSidebar() {
  const { isCollapsed, toggleSidebar } = useCourseSidebar();
  const router = useRouter();
  const user = useUser((state) => state.user);
  
  const logOut = () => {
    localStorage.removeItem("access_token");
    router.replace("/signin");
  };
  
  // Determine the courses link based on user role
  const coursesLink = user?.roles.includes('admin') ? '/admin/courses' : '/courses';

  return (
    <aside
      className={cn(
        "w-[270px] h-screen bg-gray-100 transition-all duration-300 ease-in-out text-gray-600 border-r border-gray-200 sticky top-0",
        {
          "w-15": isCollapsed,
        }
      )}
    >
      <div className="flex justify-center items-center">
        <Image
          src="/images/logo.png"
          alt="logo"
          width={140}
          height={29}
          className={cn("py-4 px-6 w-full max-w-[200px] mx-auto", {
            hidden: isCollapsed,
          })}
        />
        <Image
          src="/images/icon.png"
          alt="logo"
          width={50}
          height={50}
          className={cn("size-10 mt-4", { hidden: !isCollapsed })}
        />
      </div>
      <Button
        variant="ghost"
        className="flex justify-start mt-4 mb-2 text-xs px-4"
        onClick={() => router.push(coursesLink)}
      >
        <MoveLeft /> Back to Courses
      </Button>
      <div className="text-sm font-medium text-gray-500 flex items-center justify-between px-4">
        <span>Course Content</span>
        <Button variant="outline" size="sm">
          <Plus /> Add
        </Button>
      </div>
      <nav className="flex flex-col gap-2 px-4 h-[calc(100vh-220px)] mt-5 overflow-y-auto overflow-x-hidden">
        <Accordion type="multiple" defaultValue={["Module 1"]}>
          {courseContent.map((module) => (
            <AccordionItem key={module.label} value={module.label}>
              <AccordionTrigger>{module.label}</AccordionTrigger>
              <AccordionContent>
                <Accordion collapsible type="single" defaultValue={"Lesson 1"}>
                  {module.subModules.map((module) => (
                    <AccordionItem
                      className="ml-2"
                      key={module.label}
                      value={module.label}
                    >
                      <AccordionTrigger>{module.label}</AccordionTrigger>
                      <AccordionContent>
                        {module.children.map((child) => (
                          <div
                            key={child.label}
                            className={cn(
                              "flex items-start gap-2 min-h-12 mb-2 cursor-pointer px-2 py-2",
                              {
                                "bg-white rounded-md border-b-3 border-b-indigo-500":
                                  child.active,
                              }
                            )}
                          >
                            <div className="size-5">{child.icon}</div>
                            <div className="text-sm leading-4">
                              <span className="text-gray-900">
                                {child.label}:
                              </span>{" "}
                              {child.content}
                            </div>
                          </div>
                        ))}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </nav>
      <div className="px-4">
        <Button
          variant="ghost"
          className="w-full justify-start mt-auto"
          onClick={logOut}
        >
          <LogOut className="size-4" />
          <span className={cn({ hidden: isCollapsed })}>Logout</span>
        </Button>
      </div>
    </aside>
  );
}
