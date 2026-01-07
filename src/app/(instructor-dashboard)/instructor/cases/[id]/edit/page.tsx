"use client";

import { InstructorHeader } from "@/app/(instructor-dashboard)/_components/instructor-header";
import { CaseForm, CaseFormData } from "../../_components/case-form";
import { useRouter } from "next/navigation";
import { useCaseById, useUpdateCase } from "@/hooks/use-cases";
import { useState, useEffect } from "react";
import { CircleChevronLeft } from "lucide-react";

interface EditCasePageProps {
  params: Promise<{ id: string }>;
}

export default function EditCasePage({ params }: EditCasePageProps) {
  const router = useRouter();
  const [caseId, setCaseId] = useState<string>("");
  const updateCaseMutation = useUpdateCase();

  useEffect(() => {
    params.then((resolvedParams) => {
      setCaseId(resolvedParams.id);
    });
  }, [params]);

  const { data: caseData, isLoading: isLoadingCase } = useCaseById(caseId, !!caseId);

  const initialData: Partial<CaseFormData> | undefined = caseData
    ? {
        learnerId: caseData.learnerId,
        courseId: caseData.courseId,
        flagType: typeof caseData.flagType === 'object' 
          ? (caseData.flagType.flagTypeId || caseData.flagType.id || caseData.flagType.name || "")
          : caseData.flagType,
        assignToId: caseData.assignedTo,
        description: caseData.description,
      }
    : undefined;

  const handleSubmit = async (data: CaseFormData) => {
    if (!caseId) return;
    
    try {
      await updateCaseMutation.mutateAsync({
        caseId,
        data: {
          learnerId: data.learnerId,
          courseId: data.courseId,
          flagTypeId: data.flagType,
          assignedTo: data.assignToId,
          description: data.description,
        },
      });
      router.push("/instructor/cases");
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  if (!caseId || isLoadingCase) {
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
              Edit Case
            </h1>
          </div>
        </InstructorHeader>
        <div className="flex-1 p-3 sm:p-4 lg:p-6 bg-background">
          <div className="max-w-5xl">
            <div className="flex items-center justify-center py-12">
              <p className="text-gray-500">Loading...</p>
            </div>
          </div>
        </div>
      </>
    );
  }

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
            Edit Case
          </h1>
        </div>
      </InstructorHeader>

      <div className="flex-1 p-3 sm:p-4 lg:p-6 bg-background">
        <div className="max-w-5xl">
          <CaseForm
            onSubmit={handleSubmit}
            isLoading={updateCaseMutation.isPending}
            initialData={initialData}
            onCancel={() => router.push("/instructor/cases")}
          />
        </div>
      </div>
    </>
  );
}

