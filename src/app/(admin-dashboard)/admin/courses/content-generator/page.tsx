"use client";

import { Header, HeaderTitle } from "@/components/header";
import { useSearchParams } from "next/navigation";
import React from "react";

export default function ContentGenerator() {
  const searchParams = useSearchParams();
  const courseId = searchParams.get("courseId");
  const title = searchParams.get("title");
  const description = searchParams.get("description");

  return (
    <React.Fragment>
      <Header>
        <HeaderTitle>{title}</HeaderTitle>
      </Header>
    </React.Fragment>
  );
}
