"use client";

import { Header } from "@/components/header";
import { CaseForm, CaseFormData } from "../../_components/case-form";
import { useRouter } from "next/navigation";
import { useCaseById, useUpdateCase } from "@/hooks/use-cases";
import { useState, useEffect } from "react";
import { CircleChevronLeft } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { isSuperadminFromWhoami } from "@/lib/whoami-permissions";

interface EditCasePageProps {
  params: Promise<{ id: string }>;
}

export default function EditCasePage({ params }: EditCasePageProps) {
  const router = useRouter();
  const [caseId, setCaseId] = useState<string>("");
  const updateCaseMutation = useUpdateCase();
  const { whoamiUser } = useAuth();
  const isSuperAdmin = isSuperadminFromWhoami(whoamiUser);
  const [selectedOrganizationId, setSelectedOrganizationId] = useState<string>("");

  useEffect(() => {
    params.then((resolvedParams) => {
      setCaseId(resolvedParams.id);
    });
  }, [params]);

  const { data: caseData, isLoading: isLoadingCase } = useCaseById(caseId, !!caseId);

  const initialData: Partial<CaseFormData> | undefined = caseData
    ? {
        organizationId: caseData.organizationId || "",
        learnerId: caseData.learnerId,
        courseId: caseData.courseId,
        flagType: typeof caseData.flagType === 'object' 
          ? (caseData.flagType.flagTypeId || caseData.flagType.id || caseData.flagType.name || "")
          : caseData.flagType,
        assignToId: caseData.assignedTo,
        description: caseData.description,
      }
    : undefined;

  // Set selectedOrganizationId when caseData loads
  useEffect(() => {
    if (caseData?.organizationId) {
      setSelectedOrganizationId(caseData.organizationId);
    }
  }, [caseData]);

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
          ...(data.organizationId && { organizationId: data.organizationId }),
        },
      });
      router.push("/admin/cases");
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  if (!caseId || isLoadingCase) {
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
              Edit Case
            </h1>
          </div>
        </Header>
        <div className="w-full min-h-screen bg-white dark:bg-background">
          <div className="w-full px-6 py-6">
            <div className="max-w-5xl">
              <div className="flex items-center justify-center py-12">
                <p className="text-gray-500">Loading...</p>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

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
            Edit Case
          </h1>
        </div>
      </Header>

      <div className="w-full min-h-screen bg-white dark:bg-background">
        <div className="w-full px-6 py-6">
          <div className="max-w-5xl">
            <CaseForm
              onSubmit={handleSubmit}
              isLoading={updateCaseMutation.isPending}
              initialData={initialData}
              isSuperAdmin={isSuperAdmin}
              selectedOrganizationId={selectedOrganizationId}
              setSelectedOrganizationId={setSelectedOrganizationId}
              onCancel={() => router.push("/admin/cases")}
            />
          </div>
        </div>
      </div>
    </>
  );
}

