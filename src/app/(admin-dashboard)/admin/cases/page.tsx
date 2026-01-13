"use client";

import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Plus } from "lucide-react";
import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { CasesTable } from "./_components/cases-table";
import { CaseSegmentControl } from "./_components/case-segment-control";
import { useCases } from "@/hooks/use-cases";
import { useFlagTypes } from "@/hooks/use-case-data";
import { formatDistanceToNow } from "date-fns";
import { CaseManagementRouteGuard } from "@/components/guards/whoami-route-guard";
import { usePermission } from "@/hooks/use-permission";

type FilterTab = "all" | "flagged" | "inprogress" | "resolved";

// Map API status to display status
const mapStatusToDisplay = (status: string): "Flagged" | "InProgress" | "Resolved" => {
  const statusLower = status.toLowerCase();
  if (statusLower === "open" || statusLower === "flagged") return "Flagged";
  if (statusLower === "in_progress" || statusLower === "inprogress") return "InProgress";
  if (statusLower === "resolved" || statusLower === "closed") return "Resolved";
  return "Flagged"; // default
};

function CaseManagementPageContent() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;
  const { canCreate } = usePermission("Cases", "Case");

  // Map tab to API status
  const apiStatus = useMemo(() => {
    if (activeTab === "flagged") return "open";
    if (activeTab === "inprogress") return "in_progress";
    if (activeTab === "resolved") return "resolved";
    return undefined; // "all" - no status filter
  }, [activeTab]);

  // Fetch cases from API
  const { data: casesData, isLoading, error } = useCases({
    page,
    limit,
    status: apiStatus,
    search: searchQuery || undefined,
  });

  // Fetch flag types for label mapping
  const { data: flagTypes = [] } = useFlagTypes();

  // Transform API data to table format
  const transformedCases = useMemo(() => {
    if (!casesData?.items) return [];

    return casesData.items.map((caseItem) => {
      const learnerName = caseItem.learner
        ? `${caseItem.learner.firstName} ${caseItem.learner.lastName}`
        : "Unknown Learner";
      
      const course = caseItem.course?.title || "Unknown Course";
      
      const createdBy = caseItem.creator
        ? `${caseItem.creator.firstName} ${caseItem.creator.lastName}`
        : "Unknown";
      
      const lastUpdate = caseItem.updatedAt
        ? formatDistanceToNow(new Date(caseItem.updatedAt), { addSuffix: true })
        : "Unknown";

      // Get flag type label from API or fallback
      // Handle both string (id/name) and object (with id and name) formats
      const flagTypeValue = typeof caseItem.flagType === 'object' 
        ? (caseItem.flagType.flagTypeId || caseItem.flagType.id || caseItem.flagType.name || "")
        : caseItem.flagType;
      
      const flagType = flagTypes.find((ft: any) => 
        ft.flagTypeId === flagTypeValue || 
        ft.name === flagTypeValue ||
        (typeof caseItem.flagType === 'object' && (
          ft.flagTypeId === caseItem.flagType.flagTypeId ||
          ft.flagTypeId === caseItem.flagType.id ||
          ft.name === caseItem.flagType.name
        ))
      );
      
      let flagTypeLabel = "Unknown";
      
      if (flagType) {
        flagTypeLabel = flagType.label;
      } else if (caseItem.flagType) {
        // If it's an object, try to use the name or label
        if (typeof caseItem.flagType === 'object') {
          flagTypeLabel = caseItem.flagType.label || caseItem.flagType.name || "Unknown";
        } else if (typeof caseItem.flagType === "string" && caseItem.flagType.includes("_")) {
          // If it's a name string (contains underscores), format it
          flagTypeLabel = caseItem.flagType
            .split("_")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
        } else {
          // Otherwise it's likely a UUID, just show "Unknown"
          flagTypeLabel = "Unknown";
        }
      }

      return {
        id: caseItem.caseId,
        learnerName,
        course,
        flagType: flagTypeLabel,
        createdBy,
        lastUpdate,
        status: mapStatusToDisplay(caseItem.status),
      };
    });
  }, [casesData, flagTypes]);

  return (
    <>
      <Header>
        <h1 className="font-semibold text-lg text-foreground dark:text-foreground">
          Case Management
        </h1>
      </Header>

      <div className="w-full min-h-screen bg-white dark:bg-background">
        <div className="w-full px-6 py-6">
          {/* Filter Tabs */}
          <div className="flex items-center justify-between mb-6">
            <CaseSegmentControl
              tabs={[
                { key: "all", label: "All Cases" },
                { key: "flagged", label: "Flagged" },
                { key: "inprogress", label: "Inprogress" },
                { key: "resolved", label: "Resolved" },
              ]}
              activeTab={activeTab}
              onTabChange={setActiveTab}
            />

            {/* Search and Create Button */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute left-[3px] top-1/2 -translate-y-1/2 w-6 h-6 bg-gradient-to-r from-[#155BE9] to-[#BD23EF] rounded-sm flex items-center justify-center">
                  <Search className="h-3 w-3 text-white" />
                </div>
                <Input
                  type="text"
                  placeholder="Search Student..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-[37px] w-64 border-[#E4E4E4] dark:border-border h-[30px]"
                />
              </div>
              {canCreate && (
                <Button
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() => router.push("/admin/cases/create")}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Case
                </Button>
              )}
            </div>
          </div>

          {/* Cases Table */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-gray-500">Loading cases...</p>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-red-500">Failed to load cases. Please try again.</p>
            </div>
          ) : (
            <CasesTable cases={transformedCases} basePath="/admin/cases" />
          )}
        </div>
      </div>
    </>
  );
}

export default function CaseManagementPage() {
  return (
    <CaseManagementRouteGuard>
      <CaseManagementPageContent />
    </CaseManagementRouteGuard>
  );
}

