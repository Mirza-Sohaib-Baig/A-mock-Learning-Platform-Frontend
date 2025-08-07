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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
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
        "w-[270px] h-screen bg-gray-100 transition-all duration-300 ease-in-out text-gray-600 border-r border-gray-200 sticky top-0 flex flex-col",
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
      
      <Link href={coursesLink} className="px-4">
        <Button
          variant="ghost"
          className="w-full justify-start text-xs"
        >
          <MoveLeft className="mr-2" /> 
          {!isCollapsed && "Back to Courses"}
        </Button>
      </Link>
      
      <div className="text-sm font-medium text-gray-500 flex items-center justify-between px-4 mt-2 mb-4">
        <span className={cn({ hidden: isCollapsed })}>Lesson Editor</span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className={cn("ml-auto", { "ml-0": isCollapsed })}>
              <Plus className="size-4" />
              {!isCollapsed && <span className="ml-1">Add</span>}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Module</DropdownMenuItem>
            <DropdownMenuItem>Lesson</DropdownMenuItem>
            <DropdownMenuItem>Assignment</DropdownMenuItem>
            <DropdownMenuItem>Quiz</DropdownMenuItem>
            <DropdownMenuItem>Practicum</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      
      <nav className="flex-1 flex flex-col gap-2 px-4 overflow-y-auto overflow-x-hidden">
        <Accordion type="multiple" defaultValue={["Module 1"]}>
          {courseContent.map((module) => (
            <AccordionItem key={module.label} value={module.label}>
              <AccordionTrigger className="flex items-center justify-between hover:bg-gray-50 rounded-md px-3 py-2">
                <span className="font-medium text-gray-700 text-left">{module.label}</span>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-6 w-6 p-0 hover:bg-gray-200 rounded-full ml-2 flex-shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Plus className="size-3" />
                </Button>
              </AccordionTrigger>
              <AccordionContent>
                <Accordion collapsible type="single" defaultValue={"lesson 1"}>
                  {module.subModules.map((module) => (
                    <AccordionItem
                      className="ml-2"
                      key={module.label}
                      value={module.label}
                    >
                      <AccordionTrigger className="flex items-center justify-between hover:bg-gray-50 rounded-md px-3 py-2">
                        <span className="font-medium text-gray-700 text-left">{module.label}</span>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-6 w-6 p-0 hover:bg-gray-200 rounded-full ml-2 flex-shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Plus className="size-3" />
                        </Button>
                      </AccordionTrigger>
                      <AccordionContent>
                        {module.children.map((child) => (
                          <div
                            key={child.label}
                            className={cn(
                              "flex items-start gap-3 min-h-12 mb-2 cursor-pointer px-3 py-2 rounded-md transition-colors hover:bg-gray-50",
                              {
                                "bg-white rounded-md border-l-2 border-l-indigo-500 shadow-sm":
                                  child.active,
                              }
                            )}
                          >
                            <div className="size-5 flex-shrink-0 mt-0.5">{child.icon}</div>
                            <div className="text-sm leading-4 flex-1 min-w-0">
                              <span className="text-gray-900 font-medium">
                                {child.label}:
                              </span>{" "}
                              <span className="text-gray-600">{child.content}</span>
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
      
      <div className="px-4 py-4 border-t border-gray-200">
        <Button
          variant="ghost"
          className="w-full justify-start"
          onClick={logOut}
        >
          <LogOut className="size-4 mr-2" />
          {!isCollapsed && <span>Logout</span>}
        </Button>
      </div>
    </aside>
  );
}
