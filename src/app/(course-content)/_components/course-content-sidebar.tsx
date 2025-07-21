"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import { useCourseSidebar } from "../_hooks/use-course-sidebar";
import { Button } from "@/components/ui/button";
import { MoveLeft, Plus } from "lucide-react";
import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { courseContent } from "@/constants/course-content";

export function CourseContentSidebar() {
  const { isCollapsed, toggleSidebar } = useCourseSidebar();

  return (
    <aside
      className={cn(
        "w-[270px] h-screen bg-gray-100 px-4 transition-all duration-300 ease-in-out text-gray-600 border-r border-gray-200 flex-shrink-0",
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
      <Button variant="ghost" className="flex justify-start mt-4 mb-2 text-xs">
        <MoveLeft /> Back to Courses
      </Button>
      <div className="text-sm font-medium text-gray-500 flex items-center justify-between">
        <span>Course Content</span>
        <Button variant="outline" size="sm">
          <Plus /> Add
        </Button>
      </div>
      <nav className="flex flex-col gap-2 h-[calc(100vh-120px)] mt-5">
        <Accordion type="multiple" defaultValue={["Introduction to Python"]}>
          {courseContent.map((module) => (
            <AccordionItem key={module.label} value={module.label}>
              <AccordionTrigger>{module.label}</AccordionTrigger>
              <AccordionContent>
                <Accordion collapsible type="single">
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
    </aside>
  );
}
