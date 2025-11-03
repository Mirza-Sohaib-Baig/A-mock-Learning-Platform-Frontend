"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAssignments } from "@/hooks/use-learner-dashboard";
import { Assignment } from "@/services/learner-dashboard-api";
import { AlertCircle, Calendar, CheckCircle2, Clock, FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AssignmentsPage() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<'pending' | 'submitted' | 'graded' | 'overdue' | 'all'>('all');
  
  const { data: assignments, isLoading, error, refetch } = useAssignments(
    statusFilter !== 'all' ? { status: statusFilter } : {}
  );

  const filteredAssignments = assignments || [];

  const getStatusBadge = (status: Assignment['status']) => {
    switch (status) {
      case 'completed':
      case 'graded':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            {status === 'graded' ? 'Graded' : 'Completed'}
          </span>
        );
      case 'submitted':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            <FileText className="w-3 h-3 mr-1" />
            Submitted
          </span>
        );
      case 'overdue':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <AlertCircle className="w-3 h-3 mr-1" />
            Overdue
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </span>
        );
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });
    } catch {
      return dateString;
    }
  };

  const handleAssignmentClick = (assignment: Assignment) => {
    // Navigate to assignment details or course page
    if (assignment.courseId) {
      router.push(`/courses/${assignment.courseId}`);
    }
  };

  return (
    <>
      <Header>
        <HeaderTitle>Assignments</HeaderTitle>
      </Header>

      <div className="flex-1 p-6">
        {/* Filters */}
        <div className="mb-6 flex flex-wrap gap-2">
          <Button
            variant={statusFilter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter('all')}
          >
            All
          </Button>
          <Button
            variant={statusFilter === 'pending' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter('pending')}
          >
            Pending
          </Button>
          <Button
            variant={statusFilter === 'submitted' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter('submitted')}
          >
            Submitted
          </Button>
          <Button
            variant={statusFilter === 'graded' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter('graded')}
          >
            Graded
          </Button>
          <Button
            variant={statusFilter === 'overdue' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter('overdue')}
          >
            Overdue
          </Button>
        </div>

        {/* Content */}
        {error ? (
          <div className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load assignments</h3>
            <p className="text-sm text-gray-500 mb-4">
              {error?.message || "An error occurred while loading assignments"}
            </p>
            <Button onClick={() => refetch()}>Try Again</Button>
          </div>
        ) : isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                  <Skeleton className="h-6 w-20" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredAssignments.length > 0 ? (
          <div className="space-y-4">
            {filteredAssignments.map((assignment) => (
              <div
                key={assignment.assignmentId}
                className="bg-white rounded-lg shadow border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => handleAssignmentClick(assignment)}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {assignment.title}
                    </h3>
                    <p className="text-sm text-gray-500">{assignment.courseName}</p>
                  </div>
                  {getStatusBadge(assignment.status)}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center text-gray-600">
                    <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                    <span>
                      <span className="font-medium">Due:</span>{" "}
                      {formatDate(assignment.dueDate)}
                    </span>
                  </div>
                  {assignment.submittedAt && (
                    <div className="flex items-center text-gray-600">
                      <FileText className="w-4 h-4 mr-2 text-gray-400" />
                      <span>
                        <span className="font-medium">Submitted:</span>{" "}
                        {formatDate(assignment.submittedAt)}
                      </span>
                    </div>
                  )}
                  {assignment.grade !== undefined && assignment.maxGrade && (
                    <div className="flex items-center text-gray-600">
                      <CheckCircle2 className="w-4 h-4 mr-2 text-gray-400" />
                      <span>
                        <span className="font-medium">Grade:</span>{" "}
                        {assignment.grade}/{assignment.maxGrade}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 bg-white rounded-lg border border-gray-200">
            <FileText className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No assignments found</h3>
            <p className="text-sm text-gray-500 text-center max-w-sm">
              {statusFilter !== 'all'
                ? `No ${statusFilter} assignments at this time.`
                : "You don't have any assignments yet."}
            </p>
          </div>
        )}
      </div>
    </>
  );
}
