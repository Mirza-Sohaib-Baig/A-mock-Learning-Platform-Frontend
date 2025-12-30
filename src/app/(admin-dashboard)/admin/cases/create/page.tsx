"use client";

import { Header } from "@/components/header";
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
      router.push("/admin/cases");
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  return (
    <>
      <Header>
        <h1 className="font-semibold text-lg text-foreground dark:text-foreground">
          Create New Case
        </h1>
      </Header>

      <div className="w-full min-h-screen bg-white dark:bg-background">
        <div className="w-full px-6 py-6">
          <div className="max-w-5xl">
            <CaseForm onSubmit={handleSubmit} isLoading={createCaseMutation.isPending} />
          </div>
        </div>
      </div>
    </>
  );
}

