import React from "react";
import { Header, HeaderTitle } from "../_components/header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TabContentWrapper } from "./_components/tab-content-wrapper";
import { Course } from "@/types/course";
import CourseCard from "../courses/_components/course-card";

const mockResources: Course[] = [
  {
    id: "1",
    name: "WCTD Hackathon",
    description: "Web Development Course",
    instructor: "John William",
    enrolledUsers: 150,
    pendingComments: 5,
    rating: 4.7,
    reviews: 720,
    lessons: 13,
    hours: 16,
    category: "Web Development",
  },
  {
    id: "2",
    name: "Software Engineering",
    description: "Advanced Software Development",
    instructor: "Sarah Johnson",
    enrolledUsers: 200,
    pendingComments: 3,
    rating: 4.85,
    reviews: 450,
    lessons: 25,
    hours: 305,
    category: "Software Engineering",
  },
  {
    id: "3",
    name: "Responsive Design",
    description: "Modern Web Design Principles",
    instructor: "Mike Chen",
    enrolledUsers: 120,
    pendingComments: 8,
    rating: 4.6,
    reviews: 320,
    lessons: 8,
    hours: 8,
    category: "Web Design",
  },
  {
    id: "4",
    name: "Python Data Analysis",
    description: "Data Science with Python",
    instructor: "John William",
    enrolledUsers: 180,
    pendingComments: 2,
    rating: 4.6,
    reviews: 720,
    lessons: 13,
    hours: 80,
    category: "Data Science",
  },
];

export default function ResourcesPage() {
  return (
    <React.Fragment>
      <Header>
        <HeaderTitle>Resources</HeaderTitle>
      </Header>
      <div className="flex flex-col gap-3 px-8 pt-5">
        <Tabs defaultValue="all">
          <TabsList className="w-full h-11 rounded-sm justify-start">
            <TabsTrigger value="all" className="h-9 flex-initial rounded px-4">
              All Resources
            </TabsTrigger>
            <TabsTrigger
              value="favorites"
              className="h-9 flex-initial rounded px-4"
            >
              Favorites Resources
            </TabsTrigger>
          </TabsList>
          <TabsContent value="all">
            <TabContentWrapper>
              <div className="flex flex-wrap gap-3">
                {mockResources.map((resource) => (
                  <CourseCard key={resource.id} course={resource as Course} />
                ))}
              </div>
            </TabContentWrapper>
          </TabsContent>
          <TabsContent value="favorites">
            <TabContentWrapper>
              <div className="flex flex-col gap-3">
                <h1 className="text-2xl font-bold">Favorite Resources</h1>
              </div>
            </TabContentWrapper>
          </TabsContent>
        </Tabs>
      </div>
    </React.Fragment>
  );
}
