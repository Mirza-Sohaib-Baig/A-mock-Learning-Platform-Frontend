"use client";

import { useState } from "react";
import { Header } from "../_components/header";
import { ExamsHeader } from "./_components/exams-header";
import { ExamCard } from "./_components/exam-card";
import { Exam } from "@/types/exam";
import { mockExams } from "@/constants/exam-mock-data";

export default function ExamsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [exams, setExams] = useState<Exam[]>(mockExams);

  // Filter exams based on search query
  const filteredExams = exams.filter((exam) =>
    exam.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    exam.course.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    exam.course.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    exam.instructor.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleEdit = (exam: Exam) => {
    console.log("Edit exam:", exam);
    // Implement edit functionality
  };

  const handleDuplicate = (exam: Exam) => {
    console.log("Duplicate exam:", exam);
    // Implement duplicate functionality
    const duplicatedExam: Exam = {
      ...exam,
      id: `${exam.id}-copy`,
      title: `${exam.title} (Copy)`,
      status: "Draft",
      createdAt: new Date(),
      updatedAt: new Date()
    };
    setExams(prev => [...prev, duplicatedExam]);
  };

  const handleDelete = (exam: Exam) => {
    console.log("Delete exam:", exam);
    // Implement delete functionality
    setExams(prev => prev.filter(e => e.id !== exam.id));
  };

  const handleCreateExam = () => {
    console.log("Create new exam");
    // Implement create functionality
  };

  const handleQuickSchedule = () => {
    console.log("Quick schedule");
    // Implement quick schedule functionality
  };

  const handleCreateFromTemplate = () => {
    console.log("Create from template");
    // Implement template functionality
  };

  const handleBulkImport = () => {
    console.log("Bulk import");
    // Implement bulk import functionality
  };

  return (
    <div className="flex flex-col h-full">
      <Header>
        <h1 className="text-lg font-semibold text-gray-900">Exam</h1>
      </Header>

      <div className="flex-1 p-4 sm:p-6 overflow-auto">
        <ExamsHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onCreateExam={handleCreateExam}
          onQuickSchedule={handleQuickSchedule}
          onCreateFromTemplate={handleCreateFromTemplate}
          onBulkImport={handleBulkImport}
        />

        {/* Exams Grid */}
        <div className="space-y-4">
          {filteredExams.length > 0 ? (
            filteredExams.map((exam) => (
              <ExamCard
                key={exam.id}
                exam={exam}
                onEdit={handleEdit}
                onDuplicate={handleDuplicate}
                onDelete={handleDelete}
              />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="text-gray-400 mb-2">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-sm font-medium text-gray-900 mb-1">No exams found</h3>
              <p className="text-xs text-gray-500 text-center max-w-sm">
                {searchQuery ? "No exams match your search criteria." : "Get started by creating your first exam."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
