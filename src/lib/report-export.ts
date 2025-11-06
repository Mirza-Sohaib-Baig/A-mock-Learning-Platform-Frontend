import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import type { ReportDataDto } from "@/types/reports";

/**
 * Sanitize filename by removing invalid characters
 */
function sanitizeFilename(title: string): string {
  return title
    .replace(/[<>:"/\\|?*]/g, "") // Remove invalid filename characters
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .trim();
}

/**
 * Export report data to CSV format
 */
export function exportToCsv(
  columns: string[],
  rows: (string | number)[][],
  title: string
): void {
  try {
    // Create CSV header
    const csvHeader = columns.map((col) => `"${col.replace(/"/g, '""')}"`).join(",");

    // Create CSV rows
    const csvRows = rows.map((row) =>
      row
        .map((cell) => {
          const value = cell !== null && cell !== undefined ? String(cell) : "";
          // Escape quotes and wrap in quotes if contains comma, newline, or quote
          const escaped = value.replace(/"/g, '""');
          if (value.includes(",") || value.includes("\n") || value.includes('"')) {
            return `"${escaped}"`;
          }
          return escaped;
        })
        .join(",")
    );

    // Combine header and rows
    const csvContent = [csvHeader, ...csvRows].join("\n");

    // Add BOM for UTF-8 encoding (Excel compatibility)
    const BOM = "\uFEFF";
    const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });

    // Download file
    const filename = `${sanitizeFilename(title)}.csv`;
    saveAs(blob, filename);
  } catch (error) {
    console.error("Error exporting to CSV:", error);
    throw new Error("Failed to export report to CSV");
  }
}

/**
 * Export report data to Excel format (XLSX)
 */
export function exportToExcel(
  columns: string[],
  rows: (string | number)[][],
  title: string
): void {
  try {
    // Create worksheet data
    const worksheetData: (string | number)[][] = [
      columns, // Header row
      ...rows, // Data rows
    ];

    // Create workbook and worksheet
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

    // Set column widths (auto-width based on content)
    const maxWidth = 50;
    const colWidths = columns.map((_, colIndex) => {
      const columnData = worksheetData.map((row) => row[colIndex]);
      const maxLength = Math.max(
        ...columnData.map((cell) => String(cell || "").length),
        columns[colIndex].length
      );
      return { wch: Math.min(maxLength + 2, maxWidth) };
    });
    worksheet["!cols"] = colWidths;

    // Style header row (bold)
    const range = XLSX.utils.decode_range(worksheet["!ref"] || "A1");
    for (let col = range.s.c; col <= range.e.c; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
      if (!worksheet[cellAddress]) continue;

      if (!worksheet[cellAddress].s) {
        worksheet[cellAddress].s = {};
      }
      worksheet[cellAddress].s.font = { bold: true };
      worksheet[cellAddress].s.fill = {
        fgColor: { rgb: "E3F2FD" }, // Light blue background
      };
    }

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, "Report");

    // Generate Excel file buffer
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    // Create blob and download
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const filename = `${sanitizeFilename(title)}.xlsx`;
    saveAs(blob, filename);
  } catch (error) {
    console.error("Error exporting to Excel:", error);
    throw new Error("Failed to export report to Excel");
  }
}

/**
 * Export report data to PDF format
 */
export function exportToPdf(
  columns: string[],
  rows: (string | number)[][],
  title: string,
  metadata?: {
    generatedAt?: string;
    filterSummary?: string;
  }
): void {
  try {
    // Create PDF document
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    // Set margins
    const margin = 15;
    let yPosition = margin;

    // Add report title
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text(title, margin, yPosition);
    yPosition += 10;

    // Add metadata if provided
    if (metadata) {
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 100, 100);

      if (metadata.generatedAt) {
        const date = new Date(metadata.generatedAt);
        const formattedDate = date.toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
        doc.text(`Generated on: ${formattedDate}`, margin, yPosition);
        yPosition += 5;
      }

      if (metadata.filterSummary) {
        doc.text(`Filters: ${metadata.filterSummary}`, margin, yPosition);
        yPosition += 5;
      }

      // Reset text color
      doc.setTextColor(0, 0, 0);
      yPosition += 5;
    }

    // Prepare table data
    const tableData = rows.map((row) =>
      row.map((cell) => (cell !== null && cell !== undefined ? String(cell) : ""))
    );

    // Add table using autoTable
    autoTable(doc, {
      head: [columns],
      body: tableData,
      startY: yPosition,
      margin: { left: margin, right: margin },
      styles: {
        fontSize: 9,
        cellPadding: 3,
        overflow: "linebreak",
      },
      headStyles: {
        fillColor: [66, 139, 202], // Blue background
        textColor: [255, 255, 255], // White text
        fontStyle: "bold",
        halign: "left",
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245],
      },
      columnStyles: {
        // Auto-size columns based on content
        0: { cellWidth: "auto" },
      },
      didDrawPage: (data) => {
        // Add page number on each page
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text(
          `Page ${data.pageNumber}`,
          doc.internal.pageSize.getWidth() / 2,
          doc.internal.pageSize.getHeight() - 10,
          { align: "center" }
        );
        doc.setTextColor(0, 0, 0);
      },
    });

    // Save PDF
    const filename = `${sanitizeFilename(title)}.pdf`;
    doc.save(filename);
  } catch (error) {
    console.error("Error exporting to PDF:", error);
    throw new Error("Failed to export report to PDF");
  }
}

/**
 * Export report using the specified format
 * Convenience function that handles all export types
 */
export function exportReport(
  data: ReportDataDto,
  title: string,
  format: "csv" | "excel" | "pdf",
  metadata?: {
    generatedAt?: string;
    filterSummary?: string;
  }
): void {
  if (!data || !data.columns || !data.rows) {
    throw new Error("Invalid report data");
  }

  if (data.rows.length === 0) {
    throw new Error("No data to export");
  }

  switch (format) {
    case "csv":
      exportToCsv(data.columns, data.rows, title);
      break;
    case "excel":
      exportToExcel(data.columns, data.rows, title);
      break;
    case "pdf":
      exportToPdf(data.columns, data.rows, title, metadata);
      break;
    default:
      throw new Error(`Unsupported export format: ${format}`);
  }
}

