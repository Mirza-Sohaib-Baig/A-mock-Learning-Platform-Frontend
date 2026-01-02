"use client";

import { Header } from "@/components/header";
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
        ...(data.organizationId && { organizationId: data.organizationId }),
      });
      router.push("/admin/cases");
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  return (
    <>
      <Header>
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/admin/cases")}
            className="cursor-pointer"
          >
            <CircleChevronLeft className="h-4 w-4" />
          </button>
          <h1 className="font-semibold text-lg text-foreground dark:text-foreground">
            Create New Case
          </h1>
        </div>
      </Header>

      <div className="w-full min-h-screen bg-white dark:bg-background">
        <div className="w-full px-6 py-6">
          <div className="max-w-5xl">
            <CaseForm 
              onSubmit={handleSubmit} 
              isLoading={createCaseMutation.isPending}
              onCancel={() => router.push("/admin/cases")}
            />
          </div>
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

