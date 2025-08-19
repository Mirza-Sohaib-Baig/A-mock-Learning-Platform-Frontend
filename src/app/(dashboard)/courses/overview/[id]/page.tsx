"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useParams } from "next/navigation";
import React from "react";
import { CommentsTabContent } from "../_components/comments-tab-content";
import { CourseOverviewBanner } from "../_components/course-overview-banner";
import { CourseRequirements } from "../_components/course-requirements";
import { CurriculumTabContent } from "../_components/curriculum-tab-content";
import { FaqTabContent } from "../_components/faq-tab-content";
import { OverviewTabContent } from "../_components/overview-tab-content";
import { Recommendation } from "../_components/recommendation";

export default function CourseOverviewPage() {
  const { id } = useParams();

  return (
    <React.Fragment>
      <Header>
        <HeaderTitle>Courses</HeaderTitle>
      </Header>
      <div className="grid grid-cols-7 h-full">
        <div className="lg:col-span-5 col-span-7">
          <CourseOverviewBanner
            title="Fundamentals of Python"
            author="John Williams - Development"
            rating={4.9}
            reviews={720}
            lessons={13}
            hours={49}
            courseId={id as string}
            image="/images/banner.jpg"
          />
          <div className="px-6 py-4">
            <Tabs defaultValue="overview">
              <TabsList className="h-12 rounded">
                <TabsTrigger
                  className="rounded data-[state=active]:shadow-none border-none px-5"
                  value="overview"
                >
                  Overview
                </TabsTrigger>
                <TabsTrigger
                  className="rounded data-[state=active]:shadow-none border-none px-5"
                  value="curriculum"
                >
                  Course Curriculum
                </TabsTrigger>
                <TabsTrigger
                  className="rounded data-[state=active]:shadow-none border-none px-5"
                  value="faq"
                >
                  FAQ
                </TabsTrigger>
                <TabsTrigger
                  className="rounded data-[state=active]:shadow-none border-none px-5"
                  value="comments"
                >
                  Comments
                </TabsTrigger>
              </TabsList>
              <TabsContent value="overview">
                <OverviewTabContent />
              </TabsContent>
              <TabsContent value="curriculum">
                <CurriculumTabContent />
              </TabsContent>
              <TabsContent value="faq">
                <FaqTabContent />
              </TabsContent>
              <TabsContent value="comments">
                <CommentsTabContent />
              </TabsContent>
            </Tabs>
          </div>
        </div>
        <div className="lg:col-span-2 col-span-7 border-l">
          <CourseRequirements />
          <Recommendation />
        </div>
      </div>
    </React.Fragment>
  );
}
