"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import {
  BarChart3,
  Download,
  Eye,
  FileText,
  MoreHorizontal,
  PieChart,
  Trash2,
} from "lucide-react";
import { ReportDto } from "@/types/reports";
import { useRouter } from "next/navigation";
import { useDeleteReport } from "@/hooks/use-reports";
import { useState } from "react";
import { usePermission } from "@/hooks/use-permission";

interface ReportsListProps {
  reports: ReportDto[];
}

export function ReportsList({ reports }: ReportsListProps) {
  const router = useRouter();
  const deleteReportMutation = useDeleteReport();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [reportToDelete, setReportToDelete] = useState<string | null>(null);
  const { canView, canDelete } = usePermission("Reports", "Report");

  const handleView = (reportId: string) => {
    router.push(`/admin/reports/${reportId}`);
  };

  const handleDownload = (reportId: string) => {
    // TODO: Implement download functionality (client-side export)
    console.log("Download report:", reportId);
  };

  const handleDeleteClick = (reportId: string) => {
    setReportToDelete(reportId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (reportToDelete) {
      await deleteReportMutation.mutateAsync(reportToDelete);
      setDeleteDialogOpen(false);
      setReportToDelete(null);
    }
  };

  const getReportTypeIcon = (type: string) => {
    switch (type) {
      case "table":
        return <BarChart3 className="h-4 w-4 text-white" />;
      case "chart":
        return <PieChart className="h-4 w-4 text-white" />;
      case "summary":
        return <FileText className="h-4 w-4 text-white" />;
      default:
        return <FileText className="h-4 w-4 text-white" />;
    }
  };

  const getReportTypeColor = (type: string) => {
    switch (type) {
      case "table":
        return { bg: "#E3F8F5", icon: "#16B4A2" };
      case "chart":
        return { bg: "#E9EFF3", icon: "#1A59C5" };
      case "summary":
        return { bg: "#FFF6E7", icon: "#FC9F09" };
      default:
        return { bg: "#F3F4F6", icon: "#6B7280" };
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <>
      <div className="space-y-3">
        {reports.map((report) => {
          const colors = getReportTypeColor(report.reportType);
          return (
            <Card key={report.reportId} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {/* Report Icon */}
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: colors.bg }}
                    >
                      <div
                        className="w-8 h-8 rounded-md flex items-center justify-center"
                        style={{ backgroundColor: colors.icon }}
                      >
                        {getReportTypeIcon(report.reportType)}
                      </div>
                    </div>

                    {/* Report Details */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-gray-900 dark:text-foreground truncate">
                        {report.title}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-muted-foreground">
                        Generated on {formatDate(report.generatedAt)}
                      </p>
                      {report.filterSummary && (
                        <p className="text-xs text-gray-400 dark:text-muted-foreground mt-1 truncate">
                          {report.filterSummary}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  {(canView || canDelete) && (
                    <div className="flex items-center gap-2">
                      {canView && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleView(report.reportId)}
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      )}

                      {canView && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDownload(report.reportId)}
                          className="text-gray-600 dark:text-muted-foreground hover:text-gray-700 dark:hover:text-foreground hover:bg-gray-50 dark:hover:bg-muted"
                          disabled
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      )}

                      {(canView || canDelete) && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-gray-600 dark:text-muted-foreground hover:text-gray-700 dark:hover:text-foreground hover:bg-gray-50 dark:hover:bg-muted"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            {canView && (
                              <DropdownMenuItem
                                onClick={() => handleView(report.reportId)}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                View Report
                              </DropdownMenuItem>
                            )}
                            {canView && (
                              <DropdownMenuItem
                                onClick={() => handleDownload(report.reportId)}
                                disabled
                              >
                                <Download className="h-4 w-4 mr-2" />
                                Download
                              </DropdownMenuItem>
                            )}
                            {canDelete && (
                              <DropdownMenuItem
                                onClick={() => handleDeleteClick(report.reportId)}
                                className="text-red-600 focus:text-red-600"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Report</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this report? This action cannot be
              undone.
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
