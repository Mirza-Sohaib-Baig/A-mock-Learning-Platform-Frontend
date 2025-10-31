"use client";

import { Header } from "@/components/header";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useReport, useDeleteReport, useRegenerateReport } from "@/hooks/use-reports";
import { ReportHeader } from "./_components/report-header";
import { ReportDataTable } from "./_components/report-data-table";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

export default function ReportViewPage() {
  const params = useParams();
  const router = useRouter();
  const reportId = params.reportId as string;

  const { data: reportResponse, isLoading, error } = useReport(reportId);
  const deleteReportMutation = useDeleteReport();
  const regenerateReportMutation = useRegenerateReport();

  const report = reportResponse?.data?.report;
  const data = reportResponse?.data?.data;

  const handleDelete = async () => {
    await deleteReportMutation.mutateAsync(reportId);
    router.push("/admin/reports");
  };

  const handleRegenerate = async () => {
    await regenerateReportMutation.mutateAsync(reportId);
  };

  const handleDownload = () => {
    // TODO: Implement client-side export
    console.log("Download report:", reportId);
  };

  if (error) {
    return (
      <>
        <Header>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/reports"
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
              <span className="text-sm font-medium">Back to Reports</span>
            </Link>
          </div>
        </Header>

        <div className="p-6">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-12">
              <div className="text-center">
                <p className="text-red-600 text-sm mb-2">
                  Failed to load report
                </p>
                <p className="text-gray-500 text-sm">
                  The report may have been deleted or you don't have permission to
                  view it.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  if (isLoading || !report || !data) {
    return (
      <>
        <Header>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/reports"
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
              <span className="text-sm font-medium">Back to Reports</span>
            </Link>
          </div>
        </Header>

        <div className="p-6">
          <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-96 w-full" />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/reports"
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
            <span className="text-sm font-medium">Back to Reports</span>
          </Link>
        </div>
      </Header>

      <div className="min-h-screen bg-gray-50">
        {/* Report Header */}
        <ReportHeader
          report={report}
          onDelete={handleDelete}
          onRegenerate={handleRegenerate}
          onDownload={handleDownload}
          isRegenerating={regenerateReportMutation.isPending}
        />

        {/* Report Data */}
        <div className="p-6">
          <ReportDataTable data={data} />
        </div>
      </div>
    </>
  );
}

