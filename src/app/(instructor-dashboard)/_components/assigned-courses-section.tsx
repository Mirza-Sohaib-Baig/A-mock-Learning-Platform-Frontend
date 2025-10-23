"use client";

import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Heart, Star } from "lucide-react";

export function AssignedCoursesSection() {
  const courses = [
    {
      id: 1,
      category: "John William - Development",
      title: "App Development - Front End",
      progress: 30,
      lessons: 13,
      hours: 49,
      rating: 4.5,
      reviews: 720,
      illustration: "frontend",
    },
    {
      id: 2,
      category: "Development",
      title: "Full Stack Software Engineering",
      progress: 30,
      lessons: 13,
      hours: 49,
      rating: 4.5,
      reviews: 720,
      illustration: "fullstack",
    },
    {
      id: 3,
      category: "Product",
      title: "The Product Owner Profession: Unleashing the Power of Scrum",
      progress: 30,
      lessons: 13,
      hours: 49,
      rating: 4.5,
      reviews: 720,
      illustration: "product",
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-3 lg:mb-4">
        <h3 className="text-lg lg:text-xl font-semibold text-foreground">
          Assigned Courses
        </h3>
        <a
          href="#"
          className="text-muted-foreground text-sm font-medium hover:underline"
        >
          View All
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {courses.map((course) => (
          <Card
            key={course.id}
            className="overflow-hidden hover:shadow-lg transition-shadow"
          >
            <CardContent className="p-0">
              {/* Illustration Area */}
              <div className="relative h-48 bg-gray-100 flex items-center justify-center">
                {/* Course Illustration */}
                <div className="w-full h-full flex items-center justify-center">
                  {course.illustration === "frontend" && (
                    <div className="text-center">
                      <div className="text-4xl font-bold text-yellow-500 mb-2">
                        FRONT-END DEVELOPMENT
                      </div>
                      <div className="flex items-center justify-center gap-4 text-sm text-gray-600">
                        <span>&lt;html&gt;</span>
                        <span>CSS</span>
                        <span>JavaScript</span>
                      </div>
                    </div>
                  )}
                  {course.illustration === "fullstack" && (
                    <div className="flex items-center justify-center gap-4">
                      <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                        <div className="w-8 h-8 bg-blue-500 rounded"></div>
                      </div>
                      <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
                        <div className="w-8 h-8 bg-purple-500 rounded"></div>
                      </div>
                      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                        <div className="w-8 h-8 bg-green-500 rounded"></div>
                      </div>
                    </div>
                  )}
                  {course.illustration === "product" && (
                    <div className="flex items-center justify-center gap-4">
                      <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                        <div className="w-6 h-6 bg-orange-500 rounded"></div>
                      </div>
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <div className="w-6 h-6 bg-blue-500 rounded"></div>
                      </div>
                      <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                        <div className="w-6 h-6 bg-yellow-500 rounded"></div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Heart Icon */}
                <div className="absolute bottom-3 right-3">
                  <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center">
                    <Heart className="w-4 h-4 text-white fill-current" />
                  </div>
                </div>
              </div>

              {/* Course Details */}
              <div className="p-4">
                <div className="text-xs text-muted-foreground mb-1">
                  {course.category}
                </div>
                <h4 className="font-semibold text-foreground mb-3 text-sm leading-tight">
                  {course.title}
                </h4>

                {/* Progress Bar */}
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex-1 bg-muted rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${course.progress}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {course.progress}%
                  </span>
                </div>

                {/* Lessons & Hours */}
                <div className="text-xs text-muted-foreground mb-2">
                  {course.lessons} Lessons - {course.hours} Hours
                </div>

                {/* Rating */}
                <div className="flex items-center gap-1 mb-3">
                  <Star className="w-3 h-3 text-yellow-500 fill-current" />
                  <span className="text-xs text-muted-foreground">
                    {course.rating}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {course.reviews} Reviews
                  </span>
                </div>

                {/* Resume Button */}
                <button className="flex items-center gap-1 text-blue-600 text-sm font-medium hover:text-blue-700">
                  Resume Course
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
