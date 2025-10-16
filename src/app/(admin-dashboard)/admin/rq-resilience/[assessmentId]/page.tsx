"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function EditAssessmentRedirect() {
  const params = useParams();
  const router = useRouter();
  const assessmentId = params.assessmentId as string;

  useEffect(() => {
    // Redirect to the create page with the assessment ID as a query parameter
    // This way the create page can detect it's in edit mode
    router.replace(`/admin/rq-resilience/create?assessmentId=${assessmentId}`);
  }, [assessmentId, router]);

  return null; // This component just handles the redirect
}
