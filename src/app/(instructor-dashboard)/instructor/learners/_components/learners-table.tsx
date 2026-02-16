"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { InstructorLearner } from "@/types/instructor-learners";
import { StatusBadge } from "@/app/(instructor-dashboard)/instructor/users/_components/status-badge";
import { LearnerRowActions } from "./learner-row-actions";

interface LearnersTableProps {
  learners: InstructorLearner[];
  onDelete: (userId: string) => void;
  isDeleting?: boolean;
}

export function LearnersTable({
  learners,
  onDelete,
  isDeleting = false,
}: LearnersTableProps) {
  return (
    <div className="border border-[#E4E4E4] rounded-[10px] bg-white">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-[#E4E4E4]">
            <TableHead className="text-[#989898] text-xs font-medium">Name</TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">Email</TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Enrolled Courses
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">Last Active</TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">Status</TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {learners.map((learner) => (
            <TableRow
              key={learner.userId}
              className="border-b border-[#E4E4E4] last:border-b-0"
            >
              <TableCell className="text-[#333] text-xs font-medium">
                {learner.name}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {learner.email}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium max-w-[200px]">
                {Array.isArray(learner.enrolledCourses) && learner.enrolledCourses.length > 0
                  ? learner.enrolledCourses.join(", ")
                  : "-"}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {learner.lastActive
                  ? new Date(learner.lastActive).toLocaleString(undefined, {
                      dateStyle: "short",
                      timeStyle: "short",
                    })
                  : "-"}
              </TableCell>
              <TableCell>
                <StatusBadge
                  status={
                    learner.status === "Active" || learner.status === "Inactive"
                      ? learner.status
                      : learner.status === "active" || learner.status === "inactive"
                        ? (learner.status === "active" ? "Active" : "Inactive")
                        : "Active"
                  }
                />
              </TableCell>
              <TableCell>
                <LearnerRowActions
                  learner={learner}
                  onDelete={onDelete}
                  isDeleting={isDeleting}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
