"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ReportOptions } from "@/types/reports";

interface ReportOptionsPanelProps {
  options: ReportOptions;
  onChange: (options: ReportOptions) => void;
  onCancel: () => void;
  onSave: () => void;
  isSaving?: boolean;
}

/**
 * Right panel containing report configuration options
 * Includes output type, date range, sort options, and export format
 */
export function ReportOptionsPanel({
  options,
  onChange,
  onCancel,
  onSave,
  isSaving = false,
}: ReportOptionsPanelProps) {
  return (
    <div className="w-full h-full bg-white p-6">
      <div className="max-w-xl mx-auto space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-1">Reports Options</h2>
          <p className="text-sm text-gray-500">
            Configure your report settings and output preferences
          </p>
        </div>

        <div className="space-y-6">
          {/* Report Title */}
          <div>
            <Label htmlFor="report-title" className="text-sm font-medium mb-2 block">
              Report Title
            </Label>
            <Input
              id="report-title"
              type="text"
              placeholder="Enter report title"
              value={options.title}
              onChange={(e) => onChange({ ...options, title: e.target.value })}
              className="w-full"
            />
          </div>

          {/* Output Type */}
          <div>
            <Label htmlFor="output-type" className="text-sm font-medium mb-2 block">
              Output Type
            </Label>
            <Select
              value={options.reportType}
              onValueChange={(value) =>
                onChange({ ...options, reportType: value as any })
              }
            >
              <SelectTrigger id="output-type">
                <SelectValue placeholder="Select output type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="table">Table</SelectItem>
                <SelectItem value="chart">Chart</SelectItem>
                <SelectItem value="summary">Summary</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Date Range Preset */}
          <div>
            <Label htmlFor="date-range-preset" className="text-sm font-medium mb-2 block">
              Date Range
            </Label>
            <Select
              value={options.dateRangePreset}
              onValueChange={(value) =>
                onChange({ ...options, dateRangePreset: value as any })
              }
            >
              <SelectTrigger id="date-range-preset">
                <SelectValue placeholder="Select date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="quarterly">Quarterly</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Sort By */}
          <div>
            <Label htmlFor="sort-by" className="text-sm font-medium mb-2 block">
              Sort By
            </Label>
            <Select
              value={options.sortBy}
              onValueChange={(value) => onChange({ ...options, sortBy: value as any })}
            >
              <SelectTrigger id="sort-by">
                <SelectValue placeholder="Select sort option" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="learnerName">Learner Name (A-Z)</SelectItem>
                <SelectItem value="courseName">Course Name</SelectItem>
                <SelectItem value="completionRate">Completion Rate</SelectItem>
                <SelectItem value="enrollmentDate">Enrollment Date</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Export Format */}
          <div>
            <Label htmlFor="export-format" className="text-sm font-medium mb-2 block">
              Export Format
            </Label>
            <Select
              value={options.exportFormat}
              onValueChange={(value) =>
                onChange({ ...options, exportFormat: value as any })
              }
            >
              <SelectTrigger id="export-format">
                <SelectValue placeholder="Select export format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pdf">PDF</SelectItem>
                <SelectItem value="excel">Excel</SelectItem>
                <SelectItem value="csv">CSV</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isSaving}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            onClick={onSave}
            disabled={isSaving || !options.title.trim()}
            className="flex-1 bg-blue-600 hover:bg-blue-700"
          >
            {isSaving ? "Generating..." : "Save Report"}
          </Button>
        </div>
      </div>
    </div>
  );
}

