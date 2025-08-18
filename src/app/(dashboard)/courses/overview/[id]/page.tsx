"use client";

import { useParams } from "next/navigation";

export default function CourseOverviewPage() {
  const { id } = useParams();

  return <div>CourseOverviewPage {id}</div>;
}
