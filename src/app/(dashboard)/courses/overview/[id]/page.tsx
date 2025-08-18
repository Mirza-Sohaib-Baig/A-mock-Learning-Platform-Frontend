"use client";

import { Header, HeaderTitle } from "@/components/header";
import { useParams } from "next/navigation";
import React from "react";

export default function CourseOverviewPage() {
  const { id } = useParams();

  return (
    <React.Fragment>
      <Header>
        <HeaderTitle>Course</HeaderTitle>
      </Header>
      <div className="px-6">CourseOverviewPage {id}</div>
    </React.Fragment>
  );
}
