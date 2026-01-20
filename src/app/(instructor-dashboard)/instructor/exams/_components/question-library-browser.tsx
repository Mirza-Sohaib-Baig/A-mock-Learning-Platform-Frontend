"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuestionLibrary } from "@/hooks/use-question-library";
import { Plus, Search } from "lucide-react";
import { useQueryState } from "nuqs";
import { useState } from "react";

interface QuestionLibraryBrowserProps {
  examId?: string;
  onAddQuestions?: (questionIds: string[]) => void;
  isAddingQuestions?: boolean;
  onQuestionsAdded?: () => void;
  examQuestions?: Array<{ questionLibraryId: string }>; // Questions already in the exam
}

export function QuestionLibraryBrowser({
  examId,
  onAddQuestions,
  isAddingQuestions = false,
  onQuestionsAdded,
  examQuestions = [],
}: QuestionLibraryBrowserProps) {
  const [selectedQuestions, setSelectedQuestions] = useState<Set<string>>(
    new Set()
  );

  // URL state management with nuqs
  const [searchQuery, setSearchQuery] = useQueryState("search", {
    defaultValue: "",
  });
  const [selectedCategory, setSelectedCategory] = useQueryState("category", {
    defaultValue: "",
  });
  const [selectedDifficulty, setSelectedDifficulty] = useQueryState(
    "difficulty",
    { defaultValue: "" }
  );
  const [selectedType, setSelectedType] = useQueryState("type", {
    defaultValue: "",
  });
  const [currentPage, setCurrentPage] = useQueryState("page", {
    defaultValue: "1",
  });

  // Query parameters for the API
  const queryParams = {
    page: parseInt(currentPage) || 1,
    limit: 10,
    search: searchQuery.trim() || undefined,
    category:
      selectedCategory === "all" ? undefined : selectedCategory || undefined,
    difficultyLevel:
      selectedDifficulty === "all"
        ? undefined
        : selectedDifficulty || undefined,
    questionType:
      selectedType === "all" ? undefined : selectedType || undefined,
    isActive: true,
  };

  const {
    questions: allQuestions,
    totalQuestions,
    categories,
    isLoadingQuestions,
    isLoadingCategories,
    addQuestionsToExam,
    isAddingQuestionsToExam,
    refetchQuestions,
  } = useQuestionLibrary(queryParams);

  // Filter out questions that are already in the exam
  const examQuestionLibraryIds = new Set(
    examQuestions.map((q) => q.questionLibraryId)
  );
  const questions = allQuestions.filter(
    (q) => !examQuestionLibraryIds.has(q.questionId)
  );

  const totalPages = Math.ceil(totalQuestions / 10);

  const handleQuestionToggle = (questionId: string) => {
    const newSelected = new Set(selectedQuestions);
    if (newSelected.has(questionId)) {
      newSelected.delete(questionId);
    } else {
      newSelected.add(questionId);
    }
    setSelectedQuestions(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedQuestions.size === questions.length) {
      setSelectedQuestions(new Set());
    } else {
      setSelectedQuestions(new Set(questions.map((q) => q.questionId)));
    }
  };

  const handleAddSelectedQuestions = async () => {
    if (selectedQuestions.size === 0) return;

    const questionIds = Array.from(selectedQuestions);

    if (onAddQuestions) {
      onAddQuestions(questionIds);
      setSelectedQuestions(new Set());
      // Call callback to refresh exam questions
      if (onQuestionsAdded) {
        onQuestionsAdded();
      }
    } else if (examId) {
      try {
        await addQuestionsToExam({
          examId,
          data: {
            questionIds,
            points: 5, // Default points
          },
        });
        setSelectedQuestions(new Set());
        // Refetch questions after adding to exam
        refetchQuestions();
        // Call callback to refresh exam questions
        if (onQuestionsAdded) {
          onQuestionsAdded();
        }
      } catch (error) {
        console.error("Failed to add questions to exam:", error);
      }
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case "medium":
        return "bg-[#333] text-white";
      case "hard":
        return "bg-[#EF4444] text-white";
      case "easy":
        return "bg-green-500 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  const getQuestionTypeDisplay = (type: string) => {
    switch (type.toLowerCase()) {
      case "multiple_choice":
        return "MCQ";
      case "true_false":
        return "T/F";
      case "essay":
        return "Essay";
      case "short_answer":
        return "Short";
      case "fill_in_the_blank":
        return "Fill";
      case "numerical":
        return "Num";
      case "matching":
        return "Match";
      default:
        return type.toUpperCase();
    }
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage.toString());
  };

  return (
    <div className="space-y-6">
      {/* Header with search and filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 h-8 w-8 -translate-y-1/2 text-white bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-2" />
            <Input
              type="text"
              placeholder="Search questions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-14 pr-4 h-9 text-sm"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Category Filter */}
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="h-9 w-40 text-sm">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.value} value={category.value}>
                  {category.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Difficulty Filter */}
          <Select
            value={selectedDifficulty}
            onValueChange={setSelectedDifficulty}
          >
            <SelectTrigger className="h-9 w-32 text-sm">
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="easy">Easy</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="hard">Hard</SelectItem>
            </SelectContent>
          </Select>

          {/* Type Filter */}
          <Select value={selectedType} onValueChange={setSelectedType}>
            <SelectTrigger className="h-9 w-32 text-sm">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="multiple_choice">MCQ</SelectItem>
              <SelectItem value="true_false">T/F</SelectItem>
              <SelectItem value="essay">Essay</SelectItem>
              <SelectItem value="short_answer">Short</SelectItem>
              <SelectItem value="fill_in_the_blank">Fill</SelectItem>
              <SelectItem value="numerical">Numerical</SelectItem>
              <SelectItem value="matching">Matching</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Checkbox
              checked={
                selectedQuestions.size === questions.length &&
                questions.length > 0
              }
              onCheckedChange={handleSelectAll}
            />
            <span className="text-sm text-gray-600">
              Select All ({selectedQuestions.size} selected)
            </span>
          </div>
        </div>

        {selectedQuestions.size > 0 && (
          <Button
            onClick={handleAddSelectedQuestions}
            disabled={isAddingQuestionsToExam || isAddingQuestions}
            size="sm"
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add {selectedQuestions.size} Question
            {selectedQuestions.size !== 1 ? "s" : ""} to Exam
          </Button>
        )}
      </div>

      {/* Questions List */}
      <div className="space-y-3">
        {isLoadingQuestions ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-4 border rounded-lg animate-pulse"
              >
                <div className="h-4 w-4 bg-gray-200 rounded mt-1"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : questions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No questions found. Try adjusting your search or filters.
          </div>
        ) : (
          questions.map((question) => (
            <div
              key={question.questionId}
              className="flex items-start gap-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Checkbox
                checked={selectedQuestions.has(question.questionId)}
                onCheckedChange={() =>
                  handleQuestionToggle(question.questionId)
                }
                className="mt-1"
              />

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Badge
                    variant="secondary"
                    className="h-5 rounded-full border border-[#E4E4E4] bg-[#ECECEC] px-2 py-0.5 text-xs font-normal text-[#333]"
                  >
                    {getQuestionTypeDisplay(question.questionType)}
                  </Badge>

                  <Badge
                    className={`h-5 rounded-full px-2 py-0.5 text-xs font-normal ${getDifficultyColor(
                      question.difficultyLevel
                    )}`}
                  >
                    {question.difficultyLevel}
                  </Badge>

                  <Badge variant="outline" className="h-5 text-xs">
                    {question.category}
                  </Badge>

                  <Badge variant="outline" className="h-5 text-xs">
                    {question.points} pts
                  </Badge>
                </div>

                <p className="text-sm text-gray-900 leading-relaxed">
                  {question.questionText}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Showing {(parseInt(currentPage) - 1) * 10 + 1} to{" "}
            {Math.min(parseInt(currentPage) * 10, totalQuestions)} of{" "}
            {totalQuestions} questions
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(parseInt(currentPage) - 1)}
              disabled={parseInt(currentPage) === 1}
            >
              Previous
            </Button>

            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>

            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(parseInt(currentPage) + 1)}
              disabled={parseInt(currentPage) === totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
