"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Calendar, Clock, Edit, Copy, Search, Users, ChevronDown } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { AssessmentTypeModal } from "./_components/assessment-type-modal";
import { useRouter } from "next/navigation";

// Dummy data interface
interface Assessment {
  id: string;
  title: string;
  status: "Published" | "Draft";
  course: string;
  instructor: string;
  assessmentType?: "Pre-Assessment" | "Post-Assessment";
  examType?: "Proctored";
  duration: number; // in minutes
  submitted: number;
  total: number;
  date: Date;
  questions: number;
  assigned: number | "Pending";
}

interface LearnerSubmission {
  id: string;
  learnerName: string;
  courseName: string;
  assessmentType: string;
  submittedAt: Date;
  grade: string; // "A+" | "-" etc
  status: "Graded" | "Pending";
}

// Dummy data
const dummyAssessments: Assessment[] = [
  {
    id: "1",
    title: "Basic Understanding",
    status: "Published",
    course: "Introduction to Computer Science (CS101)",
    instructor: "Dr. Sarah Johnson",
    assessmentType: "Pre-Assessment",
    duration: 120,
    submitted: 42,
    total: 45,
    date: new Date("2025-03-10T10:10:00"),
    questions: 50,
    assigned: 50,
  },
  {
    id: "2",
    title: "C2 Final Examination",
    status: "Draft",
    course: "Introduction to Computer Science (CS101)",
    instructor: "Dr. Sarah Johnson",
    examType: "Proctored",
    duration: 120,
    submitted: 42,
    total: 45,
    date: new Date("2025-03-10T10:10:00"),
    questions: 50,
    assigned: "Pending",
  },
  {
    id: "3",
    title: "Basic Understanding",
    status: "Draft",
    course: "Introduction to Computer Science (CS101)",
    instructor: "Dr. Sarah Johnson",
    assessmentType: "Post-Assessment",
    duration: 120,
    submitted: 42,
    total: 45,
    date: new Date("2025-03-10T10:10:00"),
    questions: 50,
    assigned: 50,
  },
];

const dummyLearnerSubmissions: LearnerSubmission[] = [
  {
    id: "sub-1",
    learnerName: "Noah Carter",
    courseName: "Intro to Python",
    assessmentType: "Practicm",
    submittedAt: new Date("2026-01-01T17:00:00"),
    grade: "A+",
    status: "Graded",
  },
  {
    id: "sub-2",
    learnerName: "Charlie Kim",
    courseName: "System Design",
    assessmentType: "Proctored",
    submittedAt: new Date("2026-08-04T17:00:00"),
    grade: "-",
    status: "Pending",
  },
];

export default function InstructorAssessments() {
  const [activeTab, setActiveTab] = useState<"all" | "submissions">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [examType, setExamType] = useState<string>("all");
  const [assessmentType, setAssessmentType] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [showTypeModal, setShowTypeModal] = useState(false);
  const router = useRouter();

  const handleCreateAssessment = (type: "pre_assessment" | "post_assessment") => {
    router.push(`/instructor/assessments/${type}`);
    setShowTypeModal(false);
  };

  const handleEdit = (assessment: Assessment) => {
    // Navigate to edit page based on assessment type
    if (assessment.assessmentType === "Pre-Assessment") {
      router.push(`/instructor/assessments/pre_assessment/${assessment.id}`);
    } else if (assessment.assessmentType === "Post-Assessment") {
      router.push(`/instructor/assessments/post_assessment/${assessment.id}`);
    }
  };

  const handleDuplicate = (assessment: Assessment) => {
    // Handle duplicate logic
    console.log("Duplicate assessment:", assessment);
  };

  const handleDelete = (assessment: Assessment) => {
    // Handle delete logic
    console.log("Delete assessment:", assessment);
  };

  const handleViewSubmission = (submission: LearnerSubmission) => {
    router.push(`/instructor/assessments/submissions/${submission.id}`);
  };

  const handleGradeSubmission = (submission: LearnerSubmission) => {
    // Until grading flow is implemented, route to the same detail view
    router.push(`/instructor/assessments/submissions/${submission.id}`);
  };

  // Filter assessments based on search and filters
  const filteredAssessments = dummyAssessments.filter((assessment) => {
    const matchesSearch =
      searchQuery === "" ||
      assessment.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      assessment.course.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesExamType =
      examType === "all" ||
      (examType === "proctored" && assessment.examType === "Proctored") ||
      (examType === "non-proctored" && !assessment.examType);

    const matchesAssessmentType =
      assessmentType === "all" ||
      (assessmentType === "pre" && assessment.assessmentType === "Pre-Assessment") ||
      (assessmentType === "post" && assessment.assessmentType === "Post-Assessment");

    const matchesStatus =
      status === "all" ||
      (status === "published" && assessment.status === "Published") ||
      (status === "draft" && assessment.status === "Draft");

    return matchesSearch && matchesExamType && matchesAssessmentType && matchesStatus;
  });

  const filteredSubmissions = dummyLearnerSubmissions.filter((s) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      s.learnerName.toLowerCase().includes(q) || s.courseName.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <Header>
        <div className="flex items-center justify-between w-full">
          <HeaderTitle>All Assessments</HeaderTitle>
        </div>
      </Header>

      <div className="p-6">
        {/* Tabs + Filters Row (matches screenshot layout) */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-4">
          {/* Tabs */}
          <div className="inline-flex items-center bg-[#FAFAFA] dark:bg-gray-800 border border-[#EEEEEE] dark:border-gray-700 rounded-lg p-1 w-fit">
            <button
              onClick={() => setActiveTab("all")}
              className={[
                "px-6 py-2 text-sm font-medium rounded-md transition-colors",
                activeTab === "all"
                  ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-100",
              ].join(" ")}
            >
              All Assessments
            </button>
            <button
              onClick={() => setActiveTab("submissions")}
              className={[
                "px-6 py-2 text-sm font-medium rounded-md transition-colors",
                activeTab === "submissions"
                  ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-100",
              ].join(" ")}
            >
              Learner Submissions
            </button>
          </div>

          {/* Filters + Actions */}
          {activeTab === "all" ? (
            <div className="flex flex-wrap items-center gap-3 lg:justify-end">
            <Select value={examType} onValueChange={setExamType}>
              <SelectTrigger className="w-[165px] h-[34px] bg-[#FAFAFA] dark:bg-gray-800 border-[#EEEEEE] dark:border-gray-700 text-[#666666] dark:text-gray-200">
                <SelectValue placeholder="Exam Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Exam Type</SelectItem>
                <SelectItem value="proctored">Proctored</SelectItem>
                <SelectItem value="non-proctored">Non-Proctored</SelectItem>
              </SelectContent>
            </Select>

            <Select value={assessmentType} onValueChange={setAssessmentType}>
              <SelectTrigger className="w-[185px] h-[34px] bg-[#FAFAFA] dark:bg-gray-800 border-[#EEEEEE] dark:border-gray-700 text-[#666666] dark:text-gray-200">
                <SelectValue placeholder="Assessment Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Assessment Type</SelectItem>
                <SelectItem value="pre">Pre-Assessment</SelectItem>
                <SelectItem value="post">Post-Assessment</SelectItem>
              </SelectContent>
            </Select>

            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-[140px] h-[34px] bg-[#FAFAFA] dark:bg-gray-800 border-[#EEEEEE] dark:border-gray-700 text-[#666666] dark:text-gray-200">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Status</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="sm"
              className="h-[34px] bg-[#FAFAFA] dark:bg-gray-800 border-[#EEEEEE] dark:border-gray-700 text-[#666666] dark:text-gray-200"
            >
              Quick Schedule
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  className="h-[34px] px-6 bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white"
                >
                  Create
                  <ChevronDown className="h-4 w-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleCreateAssessment("pre_assessment")}>
                  Pre-Assessment
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleCreateAssessment("post_assessment")}>
                  Post-Assessment
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            </div>
          ) : (
            <div />
          )}
        </div>

        {/* Search Bar (right aligned) */}
        <div className="flex justify-end mb-6">
          <div className="relative w-full max-w-[280px]">
            <div className="absolute left-[3px] top-1/2 -translate-y-1/2 w-8 h-8 bg-gradient-to-r from-[#155BE9] to-[#BD23EF] rounded-md flex items-center justify-center">
              <Search className="h-4 w-4 text-white" />
            </div>
            <Input
              placeholder={
                activeTab === "submissions"
                  ? "Search by learner or Course...."
                  : "Search users..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-[44px] border-[#E4E4E4] dark:border-gray-700 text-black dark:text-white placeholder:text-[#989898] h-[38px] bg-white dark:bg-gray-900"
            />
          </div>
        </div>

        {/* Assessments Grid */}
        {activeTab === "all" && (
          <div className="grid grid-cols-1 gap-4">
            {filteredAssessments.length > 0 ? (
              filteredAssessments.map((assessment) => (
                <Card
                  key={assessment.id}
                  className="w-full border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 shadow-none"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        {/* Title + Status */}
                        <div className="flex items-center gap-3">
                          <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate">
                            {assessment.title}
                          </h3>
                          <span
                            className={[
                              "px-2.5 py-0.5 text-xs font-semibold rounded-full",
                              assessment.status === "Published"
                                ? "bg-[#2E2E2E] text-white"
                                : "bg-[#EAEAEA] dark:bg-gray-800 text-[#666666] dark:text-gray-300",
                            ].join(" ")}
                          >
                            {assessment.status}
                          </span>
                        </div>

                        {/* Course */}
                        <p className="text-sm text-gray-500 dark:text-gray-300 mt-2">
                          {assessment.course}
                        </p>

                        {/* Instructor + Type */}
                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 text-sm">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-gray-900 dark:text-white">
                              Instructor:
                            </span>
                            <span className="text-gray-500 dark:text-gray-300">
                              {assessment.instructor}
                            </span>
                          </div>
                          {assessment.assessmentType ? (
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-gray-900 dark:text-white">
                                Assessment Type:
                              </span>
                              <span className="text-gray-500 dark:text-gray-300">
                                {assessment.assessmentType}
                              </span>
                            </div>
                          ) : assessment.examType ? (
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-gray-900 dark:text-white">
                                Exam Type:
                              </span>
                              <span className="text-gray-500 dark:text-gray-300">
                                {assessment.examType}
                              </span>
                            </div>
                          ) : null}
                        </div>

                        {/* Meta Row */}
                        <div className="flex flex-wrap items-center gap-6 mt-4 text-sm text-gray-500 dark:text-gray-300">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 flex-shrink-0" />
                            <span>{assessment.duration} minutes</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 flex-shrink-0" />
                            <span>
                              {assessment.submitted}/{assessment.total} Submitted
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 flex-shrink-0" />
                            <span className="whitespace-nowrap">
                              {format(assessment.date, "MM-dd-yyyy 'at' hh:mm a")}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-500 dark:text-gray-300">
                              Questions:
                            </span>
                            <span className="font-semibold text-gray-900 dark:text-white">
                              {assessment.questions}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-500 dark:text-gray-300">
                              Assigned:
                            </span>
                            <span className="font-semibold text-gray-900 dark:text-white">
                              {typeof assessment.assigned === "number"
                                ? assessment.assigned
                                : assessment.assigned}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Edit */}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(assessment)}
                        className="text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white"
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 mt-5">
                      {assessment.status === "Published" && (
                        <Button
                          size="sm"
                          onClick={() => handleDuplicate(assessment)}
                          className="h-9 px-8 bg-[#2E2E2E] hover:bg-[#2E2E2E]/90 text-white"
                        >
                          <Copy className="h-4 w-4 mr-2" />
                          Duplicate
                        </Button>
                      )}
                      <Button
                        size="sm"
                        onClick={() => handleDelete(assessment)}
                        className="h-9 px-10 bg-[#FDE7EF] hover:bg-[#FBCFE0] text-[#B4235A]"
                      >
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No assessments found
                </h3>
                <p className="text-gray-500 dark:text-gray-400">
                  {searchQuery
                    ? "Try adjusting your search criteria"
                    : "Get started by creating your first assessment"}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "submissions" && (
          <div className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 overflow-hidden">
            <Table>
              <TableHeader className="border-b border-gray-200 dark:border-gray-700">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-[#9B9B9B] font-medium px-6 py-4">
                    Learner Name
                  </TableHead>
                  <TableHead className="text-[#9B9B9B] font-medium px-6 py-4">
                    Course Name
                  </TableHead>
                  <TableHead className="text-[#9B9B9B] font-medium px-6 py-4">
                    Assessment Type
                  </TableHead>
                  <TableHead className="text-[#9B9B9B] font-medium px-6 py-4">
                    Submitted At
                  </TableHead>
                  <TableHead className="text-[#9B9B9B] font-medium px-6 py-4">
                    Grade
                  </TableHead>
                  <TableHead className="text-[#9B9B9B] font-medium px-6 py-4">
                    Status
                  </TableHead>
                  <TableHead className="text-[#9B9B9B] font-medium px-6 py-4 text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredSubmissions.map((s) => (
                  <TableRow
                    key={s.id}
                    className="border-b border-gray-100 dark:border-gray-800 cursor-pointer"
                    onClick={() => handleViewSubmission(s)}
                  >
                    <TableCell className="px-6 py-4">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewSubmission(s);
                        }}
                        className="text-gray-900 dark:text-white underline underline-offset-4 font-medium"
                      >
                        {s.learnerName}
                      </button>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-gray-900 dark:text-white">
                      {s.courseName}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-gray-900 dark:text-white">
                      {s.assessmentType}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-gray-900 dark:text-white">
                      {format(s.submittedAt, "MMM dd, yyyy hh:mm a")}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-gray-900 dark:text-white">
                      {s.grade}
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <span
                        className={[
                          "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold",
                          s.status === "Graded"
                            ? "bg-[#EAF7EF] text-[#4AA46A]"
                            : "bg-[#FFF4D6] text-[#F0B429]",
                        ].join(" ")}
                      >
                        {s.status}
                      </span>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-right">
                      {s.status === "Graded" ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewSubmission(s);
                          }}
                          className="text-gray-900 dark:text-white underline underline-offset-4 font-medium"
                        >
                          View
                        </button>
                      ) : (
                        <Button
                          size="sm"
                          className="h-8 px-8 bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleGradeSubmission(s);
                          }}
                        >
                          Grade
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <AssessmentTypeModal
        open={showTypeModal}
        onOpenChange={setShowTypeModal}
        onSelectType={handleCreateAssessment}
      />
    </>
  );
}
