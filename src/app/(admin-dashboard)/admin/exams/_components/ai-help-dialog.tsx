"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { VisuallyHidden } from "@/components/ui/visually-hidden";
import {
  AIQuestionSuggestion,
  AIQuestionSuggestionRequest,
  AIService,
} from "@/services/ai-service";
import {
  Check,
  CheckSquare,
  Copy,
  Loader2,
  Sparkles,
  Square,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface AIHelpDialogProps {
  children: React.ReactNode;
  courseName: string;
  courseId: string;
  onQuestionSelect?: (question: AIQuestionSuggestion) => void;
  onCreateQuestion?: (data: any) => void;
  onCloseCreateDialog?: () => void;
  categories?: Array<{
    key?: string;
    value?: string;
    label?: string;
    id?: string;
    text?: string;
    name?: string;
  }>;
}

export function AIHelpDialog({
  children,
  courseName,
  courseId,
  onQuestionSelect,
  onCreateQuestion,
  onCloseCreateDialog,
  categories = [],
}: AIHelpDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<AIQuestionSuggestion[]>([]);
  const [filters, setFilters] = useState({
    questionType: "multiple_choice",
    difficulty: "medium",
    category:
      categories.length > 0
        ? categories[0].value ||
          categories[0].id ||
          categories[0].key ||
          "general"
        : "general",
    numberOfQuestions: 3,
  });
  const [copiedQuestionId, setCopiedQuestionId] = useState<string | null>(null);
  const [selectedQuestions, setSelectedQuestions] = useState<Set<number>>(
    new Set()
  );

  // Update category filter when categories prop changes
  useEffect(() => {
    if (
      categories.length > 0 &&
      !categories.find(
        (cat) => (cat.value || cat.id || cat.key) === filters.category
      )
    ) {
      setFilters((prev) => ({
        ...prev,
        category:
          categories[0].value ||
          categories[0].id ||
          categories[0].key ||
          "general",
      }));
    }
  }, [categories, filters.category]);

  const generateSuggestions = async () => {
    if (!courseName || !courseId) {
      toast.error("Course information is required");
      return;
    }

    setIsLoading(true);
    try {
      const request: AIQuestionSuggestionRequest = {
        courseName,
        courseId,
        ...filters,
      };

      const response = await AIService.generateQuestionSuggestions(request);
      setSuggestions(response.suggestions);
      toast.success(
        `Generated ${response.totalGenerated} question suggestions`
      );
    } catch (error) {
      console.error("Failed to generate suggestions:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to generate question suggestions"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const copyQuestionToClipboard = async (question: AIQuestionSuggestion) => {
    try {
      const questionText = `
Question: ${question.question}

Options:
A. ${question.options?.A || ""}
B. ${question.options?.B || ""}
C. ${question.options?.C || ""}
D. ${question.options?.D || ""}

Correct Answer: ${question.correctAnswer}
Explanation: ${question.explanation || ""}
Difficulty: ${question.difficulty}
Category: ${question.category}
      `.trim();

      await navigator.clipboard.writeText(questionText);
      setCopiedQuestionId(question.question);
      toast.success("Question copied to clipboard");

      setTimeout(() => setCopiedQuestionId(null), 2000);
    } catch (error) {
      toast.error("Failed to copy question");
    }
  };

  // Helper function to detect question type based on the request and options
  const detectQuestionType = (
    question: AIQuestionSuggestion,
    requestedType?: string
  ): string => {
    // If the AI service provides the question type, use it
    if (question.questionType) {
      return question.questionType.toLowerCase();
    }

    // IMPORTANT: Since backend doesn't return questionType, use the requested type from the generation request
    // If we specifically requested true_false questions, they should be true_false
    if (requestedType === "true_false") {
      return "true_false";
    }

    // Default to multiple choice for everything else
    return "multiple_choice";
  };

  const selectedQuestion = (question: AIQuestionSuggestion) => {
    if (onCreateQuestion) {
      const detectedType = detectQuestionType(question, filters.questionType);

      // Add question directly to exam using the same payload structure as Create Question
      const questionData = {
        questionText: question.question,
        questionType: detectedType,
        difficultyLevel: question.difficulty,
        category: question.category,
        order: 1,
        options: {
          A: question.options?.A || "",
          B: question.options?.B || "",
          C: question.options?.C || "",
          D: question.options?.D || "",
        },
        correctAnswer: {
          answer: question.correctAnswer,
          explanation: "",
        },
        explanation: question.explanation || "",
        isRequired: true,
      };

      onCreateQuestion(questionData);
      setOpen(false);
      // Close the Create Question dialog after adding the question
      if (onCloseCreateDialog) {
        onCloseCreateDialog();
      }
      toast.success("Question added to exam");
    } else if (onQuestionSelect) {
      // Fallback to form population - pass the question with detected type
      const detectedType = detectQuestionType(question, filters.questionType);
      const questionWithType = { ...question, questionType: detectedType };
      onQuestionSelect(questionWithType);
      setOpen(false);
      toast.success("Question selected and added to form");
    }
  };

  const toggleQuestionSelection = (index: number) => {
    const newSelected = new Set(selectedQuestions);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedQuestions(newSelected);
  };

  const useSelectedQuestions = () => {
    if (selectedQuestions.size === 0) {
      toast.error("Please select at least one question");
      return;
    }

    const selectedQuestionsList = Array.from(selectedQuestions).map(
      (index) => suggestions[index]
    );

    // Add all selected questions directly to the exam using the same payload structure
    if (onCreateQuestion) {
      selectedQuestionsList.forEach((question) => {
        const detectedType = detectQuestionType(question, filters.questionType);
        const questionData = {
          questionText: question.question,
          questionType: detectedType,
          difficultyLevel: question.difficulty,
          category: question.category,
          order: 1,
          options: {
            A: question.options?.A || "",
            B: question.options?.B || "",
            C: question.options?.C || "",
            D: question.options?.D || "",
          },
          correctAnswer: {
            answer: question.correctAnswer,
            explanation: "",
          },
          explanation: question.explanation || "",
          isRequired: true,
        };

        onCreateQuestion(questionData);
      });
    } else if (onQuestionSelect) {
      // Fallback to form population for single question
      onQuestionSelect(selectedQuestionsList[0]);
    }

    setOpen(false);
    setSelectedQuestions(new Set());
    // Close the Create Question dialog after adding all questions
    if (onCloseCreateDialog) {
      onCloseCreateDialog();
    }
    toast.success(`${selectedQuestionsList.length} questions added to exam`);
  };

  const selectAllQuestions = () => {
    const allIndices = suggestions.map((_, index) => index);
    setSelectedQuestions(new Set(allIndices));
  };

  const clearSelection = () => {
    setSelectedQuestions(new Set());
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case "easy":
        return "bg-green-100 text-green-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "hard":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent
        className="w-full sm:max-w-4xl h-[90vh] mx-4 p-0 bg-white rounded-[10px] overflow-hidden flex flex-col"
        showCloseButton={false}
      >
        <VisuallyHidden>
          <DialogTitle>AI Question Suggestions</DialogTitle>
        </VisuallyHidden>

        <div className="w-full h-full font-poppins flex flex-col">
          {/* Header */}
          <div className="px-6 pt-6 pb-4 flex-shrink-0 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-blue-600" />
                <h2 className="text-black text-xl font-bold">
                  AI Question Suggestions
                </h2>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setOpen(false)}
              >
                Close
              </Button>
            </div>
            <p className="text-gray-600 mt-2">
              Generate AI-powered questions for:{" "}
              <span className="font-semibold">{courseName}</span>
            </p>
          </div>

          {/* Filters Section */}
          <div className="px-6 py-4 flex-shrink-0 border-b border-gray-100">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Question Type
                </label>
                <Select
                  value={filters.questionType}
                  onValueChange={(value) =>
                    setFilters((prev) => ({ ...prev, questionType: value }))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="multiple_choice">
                      Multiple Choice
                    </SelectItem>
                    <SelectItem value="true_false">True/False</SelectItem>
                    <SelectItem value="essay">Essay</SelectItem>
                    <SelectItem value="short_answer">Short Answer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Difficulty
                </label>
                <Select
                  value={filters.difficulty}
                  onValueChange={(value) =>
                    setFilters((prev) => ({ ...prev, difficulty: value }))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <Select
                  value={filters.category}
                  onValueChange={(value) =>
                    setFilters((prev) => ({ ...prev, category: value }))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.length > 0 ? (
                      categories.map((category, index) => {
                        // Handle both {key, value, label} and {id, text} structures
                        const key =
                          category.value || category.id || category.key;
                        const label =
                          category.label || category.text || category.name;
                        return (
                          <SelectItem
                            key={key || `category-${index}`}
                            value={key || `category-${index}`}
                          >
                            {label}
                          </SelectItem>
                        );
                      })
                    ) : (
                      <>
                        <SelectItem value="general">General</SelectItem>
                        <SelectItem value="programming">Programming</SelectItem>
                        <SelectItem value="mathematics">Mathematics</SelectItem>
                        <SelectItem value="science">Science</SelectItem>
                        <SelectItem value="computer_science">
                          Computer Science
                        </SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Number of Questions
                </label>
                <Select
                  value={filters.numberOfQuestions.toString()}
                  onValueChange={(value) =>
                    setFilters((prev) => ({
                      ...prev,
                      numberOfQuestions: parseInt(value),
                    }))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3">3 Questions</SelectItem>
                    <SelectItem value="5">5 Questions</SelectItem>
                    <SelectItem value="10">10 Questions</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-4">
              <Button
                onClick={generateSuggestions}
                disabled={isLoading}
                className="w-full md:w-auto"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate Questions
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Suggestions Section */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {suggestions.length > 0 && (
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={selectAllQuestions}
                    disabled={selectedQuestions.size === suggestions.length}
                  >
                    <CheckSquare className="w-4 h-4 mr-2" />
                    Select All
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearSelection}
                    disabled={selectedQuestions.size === 0}
                  >
                    <Square className="w-4 h-4 mr-2" />
                    Clear Selection
                  </Button>
                  <span className="text-sm text-gray-600">
                    {selectedQuestions.size} of {suggestions.length} selected
                  </span>
                </div>
                {selectedQuestions.size > 0 && (
                  <Button
                    onClick={useSelectedQuestions}
                    size="sm"
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Add Selected ({selectedQuestions.size})
                  </Button>
                )}
              </div>
            )}

            {suggestions.length === 0 && !isLoading ? (
              <div className="text-center py-12">
                <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No suggestions yet
                </h3>
                <p className="text-gray-600">
                  Click "Generate Questions" to get AI-powered question
                  suggestions for your course.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {suggestions.map((suggestion, index) => (
                  <Card
                    key={index}
                    className={`border border-gray-200 cursor-pointer transition-colors ${
                      selectedQuestions.has(index)
                        ? "border-blue-500 bg-blue-50"
                        : ""
                    }`}
                    onClick={() => toggleQuestionSelection(index)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-5 h-5">
                            {selectedQuestions.has(index) ? (
                              <CheckSquare className="w-5 h-5 text-blue-600" />
                            ) : (
                              <Square className="w-5 h-5 text-gray-400" />
                            )}
                          </div>
                          <CardTitle className="text-base font-semibold">
                            Question {index + 1}
                          </CardTitle>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge
                            className={getDifficultyColor(
                              suggestion.difficulty
                            )}
                          >
                            {suggestion.difficulty}
                          </Badge>
                          <Badge variant="outline">{suggestion.category}</Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-2">
                          Question:
                        </p>
                        <p className="text-gray-900">{suggestion.question}</p>
                      </div>

                      {suggestion.options && (
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-2">
                            Options:
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {Object.entries(suggestion.options).map(
                              ([key, value]) => (
                                <div
                                  key={key}
                                  className="flex items-center gap-2"
                                >
                                  <span className="font-medium text-sm w-6">
                                    {key}.
                                  </span>
                                  <span className="text-sm">{value}</span>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1">
                            Correct Answer:
                          </p>
                          <p className="text-sm font-semibold text-green-700">
                            {suggestion.correctAnswer}
                          </p>
                        </div>
                        {suggestion.explanation && (
                          <div>
                            <p className="text-sm font-medium text-gray-700 mb-1">
                              Explanation:
                            </p>
                            <p className="text-sm text-gray-600">
                              {suggestion.explanation}
                            </p>
                          </div>
                        )}
                      </div>

                      <Separator />

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyQuestionToClipboard(suggestion);
                            }}
                          >
                            {copiedQuestionId === suggestion.question ? (
                              <>
                                <Check className="w-4 h-4 mr-1" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-4 h-4 mr-1" />
                                Copy
                              </>
                            )}
                          </Button>
                        </div>
                        <Button
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            selectedQuestion(suggestion);
                          }}
                        >
                          Use This Question
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
