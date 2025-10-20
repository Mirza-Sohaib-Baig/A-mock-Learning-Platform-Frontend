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
  BarChart3,
  Download,
  Eye,
  FileText,
  MoreHorizontal,
  PieChart,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { Report } from "../_data/mock-reports-data";

interface ReportsListProps {
  reports: Report[];
}

export function ReportsList({ reports }: ReportsListProps) {
  const handleView = (reportId: string) => {
    console.log("View report:", reportId);
    // TODO: Implement view functionality
  };

  const handleDownload = (reportId: string) => {
    console.log("Download report:", reportId);
    // TODO: Implement download functionality
  };

  const handleDelete = (reportId: string) => {
    console.log("Delete report:", reportId);
    // TODO: Implement delete functionality
  };

  const handleEmbed = (reportId: string) => {
    console.log("Embed report:", reportId);
    // TODO: Implement embed functionality
  };

  const getReportTypeIcon = (type: string) => {
    switch (type) {
      case "enrollment":
        return <BarChart3 className="h-4 w-4" />;
      case "completion":
        return <PieChart className="h-4 w-4" />;
      case "activity":
        return <TrendingUp className="h-4 w-4" />;
      case "revenue":
        return <TrendingUp className="h-4 w-4" />;
      case "engagement":
        return <BarChart3 className="h-4 w-4" />;
      case "performance":
        return <PieChart className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-3">
      {reports.map((report) => (
        <Card key={report.id} className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {/* Report Icon */}
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: report.backgroundColor }}
                >
                  <div
                    className="w-8 h-8 rounded-md flex items-center justify-center"
                    style={{ backgroundColor: report.iconBackgroundColor }}
                  >
                    {getReportTypeIcon(report.type)}
                  </div>
                </div>

                {/* Report Details */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-gray-900 truncate">
                    {report.title}
                  </h3>
                  <p className="text-xs text-gray-500">
                    Generated on {report.generatedDate}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleView(report.id)}
                  className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                >
                  <Eye className="h-4 w-4 mr-1" />
                  View
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDownload(report.id)}
                  className="text-gray-600 hover:text-gray-700 hover:bg-gray-50"
                >
                  <Download className="h-4 w-4" />
                </Button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-gray-600 hover:text-gray-700 hover:bg-gray-50"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={() => handleView(report.id)}>
                      <Eye className="h-4 w-4 mr-2" />
                      View Report
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleEmbed(report.id)}>
                      <FileText className="h-4 w-4 mr-2" />
                      Embed
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleDownload(report.id)}>
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleDelete(report.id)}
                      className="text-red-600 focus:text-red-600"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
