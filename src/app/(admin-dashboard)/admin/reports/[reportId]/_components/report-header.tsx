"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ReportDto, ReportDataDto } from "@/types/reports";
import { Download, RefreshCw, Trash2, FileText, FileSpreadsheet } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { usePermission } from "@/hooks/use-permission";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { exportToCsv, exportToExcel, exportToPdf } from "@/lib/report-export";

interface ReportHeaderProps {
  report: ReportDto;
  reportData: ReportDataDto;
  onDelete: () => void;
  onRegenerate: () => void;
  isRegenerating?: boolean;
}

/**
 * Report header displaying metadata and action buttons
 */
export function ReportHeader({
  report,
  reportData,
  onDelete,
  onRegenerate,
  isRegenerating = false,
}: ReportHeaderProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const { canCreate, canDelete } = usePermission("Reports", "Report");

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleDeleteConfirm = () => {
    setDeleteDialogOpen(false);
    onDelete();
  };

  const handleExport = async (
    format: "csv" | "excel" | "pdf",
    exportFunction: () => void
  ) => {
    if (!reportData || reportData.rows.length === 0) {
      toast.error("No data available to export");
      return;
    }

    setIsExporting(true);
    try {
      exportFunction();
      toast.success(`Report exported to ${format.toUpperCase()} successfully`);
    } catch (error) {
      console.error(`Error exporting to ${format}:`, error);
      toast.error(`Failed to export report to ${format.toUpperCase()}. Please try again.`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportCsv = () => {
    handleExport("csv", () => {
      exportToCsv(reportData.columns, reportData.rows, report.title);
    });
  };

  const handleExportExcel = () => {
    handleExport("excel", () => {
      exportToExcel(reportData.columns, reportData.rows, report.title);
    });
  };

  const handleExportPdf = () => {
    handleExport("pdf", () => {
      exportToPdf(reportData.columns, reportData.rows, report.title, {
        generatedAt: report.generatedAt,
        filterSummary: report.filterSummary,
      });
    });
  };

  return (
    <>
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="space-y-1">
              <p className="text-sm text-gray-600">
                Generated on {formatDate(report.generatedAt)}
              </p>
              {report.filterSummary && (
                <p className="text-sm text-gray-500">{report.filterSummary}</p>
              )}
              <div className="flex items-center gap-4 mt-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {report.reportType.charAt(0).toUpperCase() +
                    report.reportType.slice(1)}
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                  {report.outputFormat.toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {(canCreate || canDelete) && (
            <div className="flex items-center gap-2 ml-4">
              {canCreate && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onRegenerate}
                  disabled={isRegenerating}
                  className="text-gray-700 border-gray-300"
                >
                  <RefreshCw
                    className={`h-4 w-4 mr-2 ${isRegenerating ? "animate-spin" : ""}`}
                  />
                  {isRegenerating ? "Regenerating..." : "Regenerate"}
                </Button>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isExporting || !reportData || reportData.rows.length === 0}
                    className="text-gray-700 border-gray-300"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={handleExportPdf} disabled={isExporting}>
                    <FileText className="h-4 w-4 mr-2" />
                    Export to PDF
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportExcel} disabled={isExporting}>
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    Export to Excel
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportCsv} disabled={isExporting}>
                    <FileText className="h-4 w-4 mr-2" />
                    Export to CSV
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              {canDelete && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDeleteDialogOpen(true)}
                  className="text-red-600 border-red-300 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Report</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{report.title}"? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

