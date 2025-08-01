"use client";

import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function ResourcesTableSkeleton() {
  return (
    <div className="border border-[#E4E4E4] rounded-[10px] bg-white">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-[#E4E4E4]">
            <TableHead className="w-12 pl-[22px]">
              <Skeleton className="h-4 w-4" />
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Name
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Related to (Course)
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Uploaded by
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Tag
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Format
            </TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 5 }).map((_, index) => (
            <TableRow key={index} className="border-b border-[#E4E4E4] last:border-b-0">
              <TableCell className="pl-[22px]">
                <Skeleton className="h-4 w-4" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-32" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-24" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-28" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-20" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-16" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-6 w-6 rounded" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
} 