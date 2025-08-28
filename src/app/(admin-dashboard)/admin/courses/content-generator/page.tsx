"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, MoreHorizontal, Paperclip } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import React from "react";

export default function ContentGenerator() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const courseId = searchParams.get("courseId");
  const title = searchParams.get("title");
  const description = searchParams.get("description");

  const handleProceed = () => {
    console.log("Proceed");
    router.push(`/lesson-editor/${courseId}`);
  };

  const handleSaveAndExit = () => {
    console.log("Save and Exit");
    /* TODO: Save the content to the database */
    router.push("/admin/courses");
  };

  return (
    <React.Fragment>
      <Header>
        <HeaderTitle>{title}</HeaderTitle>
      </Header>
      <div className="px-6 flex flex-col min-h-[calc(100vh-64px)] gap-4">
        <div className="flex items-center justify-between gap-3 pt-4">
          <Button size="icon" variant="outline">
            <MoreHorizontal />
          </Button>
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              className="w-25"
              onClick={handleSaveAndExit}
            >
              Save & Exit
            </Button>
            <Button className="w-30" onClick={handleProceed}>
              Proceed
            </Button>
          </div>
        </div>
        {/* this will be the chat window */}
        <div
          className="flex-1 editor"
          dangerouslySetInnerHTML={{
            __html: `
            <h1>Hello</h1>
            `,
          }}
        />
        <div className="flex items-center gap-2 border border-input rounded-full p-1">
          <Button size="icon" variant="secondary" className="rounded-full">
            <Paperclip />
          </Button>
          <Input
            placeholder="Enter your prompt"
            className="border-none flex-1 shadow-none"
          />
          <Button
            size="icon"
            variant="secondary"
            className="rounded-full bg-gradient"
          >
            <ArrowRight />
          </Button>
        </div>
      </div>
    </React.Fragment>
  );
}
