"use client";

import { InstructorHeader } from "@/app/(instructor-dashboard)/_components/instructor-header";
import { CaseForm, CaseFormData } from "../_components/case-form";
import { useRouter } from "next/navigation";
import { useCreateCase } from "@/hooks/use-cases";

export default function CreateCasePage() {
  const router = useRouter();
  const createCaseMutation = useCreateCase();

  const handleSubmit = async (data: CaseFormData) => {
    try {
      await createCaseMutation.mutateAsync({
        learnerId: data.learnerId,
        courseId: data.courseId,
        flagType: data.flagType,
        assignedTo: data.assignToId,
        description: data.description,
      });
      router.push("/instructor/cases");
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  return (
    <>
      <InstructorHeader>
        <h1 className="font-semibold text-lg text-foreground dark:text-foreground">
          Create New Case
        </h1>
      </InstructorHeader>

      <div className="flex-1 p-3 sm:p-4 lg:p-6 bg-background">
        <div className="max-w-5xl">
          <CaseForm onSubmit={handleSubmit} isLoading={createCaseMutation.isPending} />
        </div>
      </div>
    </>
  );
}

