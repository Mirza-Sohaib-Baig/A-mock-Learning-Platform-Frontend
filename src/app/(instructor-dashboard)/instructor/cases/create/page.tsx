"use client";

import { InstructorHeader } from "@/app/(instructor-dashboard)/_components/instructor-header";
import { CaseForm, CaseFormData } from "../_components/case-form";
import { useRouter } from "next/navigation";
import { useCreateCase } from "@/hooks/use-cases";
import { CircleChevronLeft } from "lucide-react";
import { CaseManagementRouteGuard } from "@/components/guards/whoami-route-guard";

function CreateCasePageContent() {
  const router = useRouter();
  const createCaseMutation = useCreateCase();

  const handleSubmit = async (data: CaseFormData) => {
    try {
      await createCaseMutation.mutateAsync({
        learnerId: data.learnerId,
        courseId: data.courseId,
        flagTypeId: data.flagType,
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
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/instructor/cases")}
            className="cursor-pointer"
          >
            <CircleChevronLeft className="h-4 w-4" />
          </button>
          <h1 className="font-semibold text-lg text-foreground dark:text-foreground">
            Create New Case
          </h1>
        </div>
      </InstructorHeader>

      <div className="flex-1 p-3 sm:p-4 lg:p-6 bg-background">
        <div className="max-w-5xl">
          <CaseForm 
            onSubmit={handleSubmit} 
            isLoading={createCaseMutation.isPending}
            onCancel={() => router.push("/instructor/cases")}
          />
        </div>
      </div>
    </>
  );
}

export default function CreateCasePage() {
  return (
    <CaseManagementRouteGuard>
      <CreateCasePageContent />
    </CaseManagementRouteGuard>
  );
}

