"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreVertical } from "lucide-react";
import { CaseStatusBadge } from "./case-status-badge";
import { AddNoteModal } from "./add-note-modal";
import Link from "next/link";
import { usePermission } from "@/hooks/use-permission";

export interface Case {
  id: string;
  learnerName: string;
  course: string;
  flagType: string;
  createdBy: string;
  lastUpdate: string;
  status: "Flagged" | "InProgress" | "Resolved";
}

interface CasesTableProps {
  cases: Case[];
  basePath?: string;
}

export function CasesTable({ cases, basePath = "/instructor/cases" }: CasesTableProps) {
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [isAddNoteModalOpen, setIsAddNoteModalOpen] = useState(false);
  const { canView, canEdit, canDelete } = usePermission("Case", "CaseManagement");

  const handleAddNote = (caseId: string) => {
    setSelectedCaseId(caseId);
    setIsAddNoteModalOpen(true);
  };

  return (
    <>
      <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50 dark:bg-gray-800/50">
            <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Learner Name
            </TableHead>
            <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Course
            </TableHead>
            <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Flag Type
            </TableHead>
            <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Created By
            </TableHead>
            <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Last Update
            </TableHead>
            <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Status
            </TableHead>
            <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 w-10">
              {/* Actions column */}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {cases.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                No cases found
              </TableCell>
            </TableRow>
          ) : (
            cases.map((caseItem) => (
              <TableRow
                key={caseItem.id}
                className="border-b border-gray-200 dark:border-gray-700 last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-800/30"
              >
                <TableCell>
                  {canView ? (
                    <Link
                      href={`${basePath}/${caseItem.id}`}
                      className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {caseItem.learnerName}
                    </Link>
                  ) : (
                    <span className="text-sm text-gray-900 dark:text-gray-100">
                      {caseItem.learnerName}
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-sm text-gray-900 dark:text-gray-100">
                  {caseItem.course}
                </TableCell>
                <TableCell className="text-sm text-gray-900 dark:text-gray-100">
                  {caseItem.flagType}
                </TableCell>
                <TableCell className="text-sm text-gray-900 dark:text-gray-100">
                  {caseItem.createdBy}
                </TableCell>
                <TableCell className="text-sm text-gray-900 dark:text-gray-100">
                  {caseItem.lastUpdate}
                </TableCell>
                <TableCell>
                  <CaseStatusBadge status={caseItem.status} />
                </TableCell>
                <TableCell>
                  {(canView || canEdit || canDelete) && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreVertical className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        {canView && (
                          <DropdownMenuItem asChild>
                            <Link href={`${basePath}/${caseItem.id}`}>
                              View Details
                            </Link>
                          </DropdownMenuItem>
                        )}
                        {canEdit && (
                          <DropdownMenuItem asChild>
                            <Link href={`${basePath}/${caseItem.id}/edit`}>
                              Edit Case
                            </Link>
                          </DropdownMenuItem>
                        )}
                        {canEdit && (
                          <DropdownMenuItem onClick={() => handleAddNote(caseItem.id)}>
                            Add Note
                          </DropdownMenuItem>
                        )}
                        {canDelete && (
                          <DropdownMenuItem className="text-red-600 dark:text-red-400">
                            Delete Case
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
    {selectedCaseId && (
      <AddNoteModal
        open={isAddNoteModalOpen}
        onOpenChange={(open) => {
          setIsAddNoteModalOpen(open);
          if (!open) {
            setSelectedCaseId(null);
          }
        }}
        caseId={selectedCaseId}
      />
    )}
    </>
  );
}

