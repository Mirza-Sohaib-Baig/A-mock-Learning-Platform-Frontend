"use client";

import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { CircleChevronLeft } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ReportFilters, ReportOptions } from "@/types/reports";
import { ReportBuilderSidebar } from "./_components/report-builder-sidebar";
import { ReportOptionsPanel } from "./_components/report-options-panel";
import { useGenerateReport } from "@/hooks/use-reports";
import { toast } from "sonner";

const initialFilters: ReportFilters = {
  userRoles: [],
  statuses: [],
  courseIds: [],
  enrollmentDateRange: null,
  assessmentTypes: [],
  engagementMetrics: {},
  evaluationMetrics: {},
  employmentMetrics: {},
  completionMetrics: {},
  demographicMetrics: {},
  organizationIds: [],
  dateRange: null,
};

const initialOptions: ReportOptions = {
  title: "",
  reportType: "table",
  dateRangePreset: "monthly",
  sortBy: "enrollmentDate",
  sortOrder: "DESC",
  exportFormat: "csv",
};

export default function ReportBuilderPage() {
  const router = useRouter();
  const [filters, setFilters] = useState<ReportFilters>(initialFilters);
  const [options, setOptions] = useState<ReportOptions>(initialOptions);
  const [validationError, setValidationError] = useState<string>("");
  
  const generateReportMutation = useGenerateReport();

  const handleCancel = () => {
    router.push("/admin/reports");
  };

  const handleSave = async () => {
    // Clear previous validation errors
    setValidationError("");

    // Validate report title
    if (!options.title.trim()) {
      setValidationError("Please enter a report title");
      toast.error("Please enter a report title");
      return;
    }

    // Validate that at least one filter is selected
    const hasFilters =
      filters.userRoles.length > 0 ||
      filters.statuses.length > 0 ||
      filters.courseIds.length > 0 ||
      filters.assessmentTypes.length > 0 ||
      filters.organizationIds.length > 0 ||
      filters.enrollmentDateRange !== null ||
      filters.dateRange !== null ||
      Object.values(filters.engagementMetrics).some((v) => v) ||
      Object.values(filters.evaluationMetrics).some((v) => v) ||
      Object.values(filters.employmentMetrics).some((v) => v) ||
      Object.values(filters.completionMetrics).some((v) => v);

    if (!hasFilters) {
      setValidationError("Please select at least one filter to generate a report");
      toast.error("Please select at least one filter to generate a report");
      return;
    }

    try {
      const response = await generateReportMutation.mutateAsync({
        title: options.title,
        userRoles: filters.userRoles.length > 0 ? filters.userRoles : undefined,
        statuses: filters.statuses.length > 0 ? filters.statuses : undefined,
        courseIds: filters.courseIds.length > 0 ? filters.courseIds : undefined,
        enrollmentDateRange: filters.enrollmentDateRange || undefined,
        assessmentTypes:
          filters.assessmentTypes.length > 0 ? filters.assessmentTypes : undefined,
        engagementMetrics:
          Object.keys(filters.engagementMetrics).length > 0
            ? filters.engagementMetrics
            : undefined,
        evaluationMetrics:
          Object.keys(filters.evaluationMetrics).length > 0
            ? filters.evaluationMetrics
            : undefined,
        employmentMetrics:
          Object.keys(filters.employmentMetrics).length > 0
            ? filters.employmentMetrics
            : undefined,
        completionMetrics:
          Object.keys(filters.completionMetrics).length > 0
            ? filters.completionMetrics
            : undefined,
        organizationIds:
          filters.organizationIds.length > 0 ? filters.organizationIds : undefined,
        dateRange: filters.dateRange || undefined,
        sortBy: options.sortBy,
        sortOrder: options.sortOrder,
        reportType: options.reportType,
        exportFormat: options.exportFormat,
      });

      // Navigate to the report view page
      if (response?.data?.report?.reportId) {
        router.push(`/admin/reports/${response.data.report.reportId}`);
      } else {
        router.push("/admin/reports");
      }
    } catch (error) {
      // Error handling is done in the mutation hook
      console.error("Failed to generate report:", error);
    }
  };

  return (
    <>
      <Header>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/admin/reports")}
            className="text-gray-600 hover:text-gray-900"
          >
            <CircleChevronLeft className="h-4 w-4" />
          </Button>
          <h1 className="font-semibold text-lg">Create Report</h1>
        </div>
      </Header>

      <div className="flex h-[calc(100vh-4rem)] bg-gray-50">
        {/* Left Sidebar - Filter Options */}
        <div className="w-[300px] flex-shrink-0">
          <ReportBuilderSidebar filters={filters} onChange={setFilters} />
        </div>

        {/* Right Panel - Report Options */}
        <div className="flex-1 overflow-auto">
          {validationError && (
            <div className="mx-auto max-w-xl mt-6">
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <p className="text-sm text-red-800">{validationError}</p>
              </div>
            </div>
          )}
          <ReportOptionsPanel
            options={options}
            onChange={setOptions}
            onCancel={handleCancel}
            onSave={handleSave}
            isSaving={generateReportMutation.isPending}
          />
        </div>
      </div>
    </>
  );
}

