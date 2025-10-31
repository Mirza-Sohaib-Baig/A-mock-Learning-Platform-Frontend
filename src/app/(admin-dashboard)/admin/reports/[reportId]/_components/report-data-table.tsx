"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ReportDataDto } from "@/types/reports";
import { Card, CardContent } from "@/components/ui/card";

interface ReportDataTableProps {
  data: ReportDataDto;
}

/**
 * Renders report data in a dynamic table format
 * Columns and rows are determined by the report data from the backend
 */
export function ReportDataTable({ data }: ReportDataTableProps) {
  if (!data || data.rows.length === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="p-12">
          <div className="text-center">
            <p className="text-gray-500 text-sm">
              No data available for this report
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Total Records */}
      <div className="text-sm text-gray-600">
        Total Records: <span className="font-medium">{data.totalRecords}</span>
      </div>

      {/* Data Table */}
      <Card className="border-0 shadow-sm overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 border-b border-gray-200">
                  {data.columns.map((column, index) => (
                    <TableHead
                      key={index}
                      className="text-xs font-semibold text-gray-700 px-4 py-3"
                    >
                      {column}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.rows.map((row, rowIndex) => (
                  <TableRow
                    key={rowIndex}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    {row.map((cell, cellIndex) => (
                      <TableCell
                        key={cellIndex}
                        className="text-sm text-gray-900 px-4 py-3"
                      >
                        {cell !== null && cell !== undefined ? String(cell) : "-"}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

