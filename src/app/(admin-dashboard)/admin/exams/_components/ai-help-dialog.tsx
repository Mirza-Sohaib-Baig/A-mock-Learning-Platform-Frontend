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
    Brain,
    Check,
    CheckSquare,
    Copy,
    Lightbulb,
    Loader2,
    Rocket,
    Sparkles,
    Square,
    Zap,
} from "lucide-react";
import { useState } from "react";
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
  examCategory?: string;
}

// Loading stage interface for better UX
interface LoadingStage {
  id: string;
  message: string;
  icon: React.ReactNode;
  duration: number;
}

export function AIHelpDialog({
  children,
  courseName,
  courseId,
  onQuestionSelect,
  onCreateQuestion,
  onCloseCreateDialog,
  categories = [],
  examCategory = "",
}: AIHelpDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState<string>("");
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [suggestions, setSuggestions] = useState<AIQuestionSuggestion[]>([]);
  const [filters, setFilters] = useState({
    questionType: "multiple_choice",
    difficulty: "medium",
    // category:
    //   categories.length > 0
    //     ? categories[0].value ||
    //       categories[0].id ||
    //       categories[0].key ||
    //       "general"
    //     : "general",
    numberOfQuestions: 3,
  });
  const [copiedQuestionId, setCopiedQuestionId] = useState<string | null>(null);
  const [selectedQuestions, setSelectedQuestions] = useState<Set<number>>(
    new Set()
  );

  // Define loading stages with engaging messages and icons
  const loadingStages: LoadingStage[] = [
    {
      id: "connecting",
      message: "Connecting to AI...",
      icon: <Zap className="w-6 h-6 text-blue-500 animate-pulse" />,
      duration: 1000,
    },
    {
      id: "analyzing",
      message: "Analyzing course content...",
      icon: <Brain className="w-6 h-6 text-purple-500 animate-pulse" />,
      duration: 1500,
    },
    {
      id: "generating",
      message: "Generating questions...",
      icon: <Lightbulb className="w-6 h-6 text-yellow-500 animate-pulse" />,
      duration: 2000,
    },
    {
      id: "polishing",
      message: "Polishing and refining...",
      icon: <Sparkles className="w-6 h-6 text-pink-500 animate-pulse" />,
      duration: 1000,
    },
    {
      id: "finalizing",
      message: "Finalizing your questions...",
      icon: <Rocket className="w-6 h-6 text-green-500 animate-pulse" />,
      duration: 500,
    },
  ];

  // Update category filter when categories prop changes - Commented out
  // useEffect(() => {
  //   if (
  //     categories.length > 0 &&
  //     !categories.find(
  //       (cat) => (cat.value || cat.id || cat.key) === filters.category
  //     )
  //   ) {
  //     setFilters((prev) => ({
  //       ...prev,
  //       category:
  //         categories[0].value ||
  //         categories[0].id ||
  //         categories[0].key ||
  //         "general",
  //     }));
  //   }
  // }, [categories, filters.category]);

  // Simulate loading stages with progress
  const simulateLoadingStages = () => {
    let currentStageIndex = 0;
    
    const runStage = () => {
      if (currentStageIndex >= loadingStages.length) {
        return;
      }

      const stage = loadingStages[currentStageIndex];
      setLoadingStage(stage.id);
      
      // Calculate progress for this stage
      // Hold at 90% until API response arrives
      const stageProgress = (currentStageIndex + 1) / loadingStages.length;
      const targetProgress = Math.min(stageProgress * 90, 90); // Cap at 90%
      
      // Animate progress bar
      const progressInterval = setInterval(() => {
        setLoadingProgress(prev => {
          if (prev >= targetProgress) {
            clearInterval(progressInterval);
            return targetProgress;
          }
          return prev + 1; // Slower increment for more realistic feel
        });
      }, 100); // Slower update for smoother animation

      setTimeout(() => {
        currentStageIndex++;
        if (currentStageIndex < loadingStages.length) {
          runStage();
        }
      }, stage.duration);
    };

    runStage();
  };

  // Enhanced progress completion function
  const completeProgress = () => {
    // Smoothly animate from current progress to 100%
    const currentProgress = loadingProgress;
    const remainingProgress = 100 - currentProgress;
    const steps = 10; // Number of steps to reach 100%
    const increment = remainingProgress / steps;
    
    let step = 0;
    const completionInterval = setInterval(() => {
      step++;
      setLoadingProgress(prev => {
        const newProgress = prev + increment;
        if (step >= steps || newProgress >= 100) {
          clearInterval(completionInterval);
          return 100;
        }
        return newProgress;
      });
    }, 50); // Faster completion animation
  };

  const generateSuggestions = async () => {
    if (!courseName || !courseId) {
      toast.error("Course information is required. Please ensure a course is selected.");
      return;
    }

    setIsLoading(true);
    setLoadingProgress(0);
    setLoadingStage("connecting");
    
    // Start the loading stage simulation
    simulateLoadingStages();

    // Track when we started to handle very fast responses
    const startTime = Date.now();
    const minimumLoadingTime = 2000; // Minimum 2 seconds to show meaningful progress

    try {
      const request: AIQuestionSuggestionRequest = {
        courseName,
        courseId,
        questionType: filters.questionType,
        difficulty: filters.difficulty,
        // category: filters.category, // Commented out
        numberOfQuestions: filters.numberOfQuestions,
      };

      const response = await AIService.generateQuestionSuggestions(request);
      setSuggestions(response.suggestions);
      
      // Calculate how long the request took
      const requestTime = Date.now() - startTime;
      
      // If the request was very fast, ensure we show at least some progress
      if (requestTime < minimumLoadingTime) {
        // Wait a bit more to show meaningful progress
        await new Promise(resolve => setTimeout(resolve, minimumLoadingTime - requestTime));
      }
      
      // Now complete the loading to 100% since we have the response
      setLoadingStage("finalizing");
      completeProgress(); // Use enhanced completion
      
      // Small delay to show completion
      setTimeout(() => {
        setIsLoading(false);
        setLoadingStage("");
        setLoadingProgress(0);
        toast.success(
          `Generated ${response.totalGenerated} question suggestions`
        );
      }, 800); // Slightly longer delay to show completion
      
    } catch (error) {
      console.error("Failed to generate suggestions:", error);
      setIsLoading(false);
      setLoadingStage("");
      setLoadingProgress(0);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to generate question suggestions"
      );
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

Correct Answer: ${Array.isArray(question.correctAnswer) 
  ? question.correctAnswer.join(", ") 
  : question.correctAnswer}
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
        // category: question.category, // Commented out
        order: 1,
        options: {
          A: question.options?.A || "",
          B: question.options?.B || "",
          C: question.options?.C || "",
          D: question.options?.D || "",
        },
        correctAnswer: {
          answer: question.questionType === "multiple_choice" 
            ? (Array.isArray(question.correctAnswer) ? question.correctAnswer : [question.correctAnswer])
            : (Array.isArray(question.correctAnswer) ? question.correctAnswer[0] : question.correctAnswer),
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
          // category: question.category, // Commented out
          order: 1,
          options: {
            A: question.options?.A || "",
            B: question.options?.B || "",
            C: question.options?.C || "",
            D: question.options?.D || "",
          },
          correctAnswer: {
            answer: detectedType === "multiple_choice" 
              ? (Array.isArray(question.correctAnswer) ? question.correctAnswer : [question.correctAnswer])
              : (Array.isArray(question.correctAnswer) ? question.correctAnswer[0] : question.correctAnswer),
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

  // Get current loading stage display
  const getCurrentLoadingStage = () => {
    const stage = loadingStages.find(s => s.id === loadingStage);
    return stage || loadingStages[0];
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
              <span className="font-semibold">
                {courseName || courseId || "Course"}
              </span>
              {(!courseName && !courseId) && (
                <span className="text-red-500 text-sm ml-2">
                  (Course information not available)
                </span>
              )}
            </p>
          </div>

          {/* Filters Section */}
          <div className="px-6 py-4 flex-shrink-0 border-b border-gray-100">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Question Type
                </label>
                <Select
                  value={filters.questionType}
                  onValueChange={(value) =>
                    setFilters((prev) => ({ ...prev, questionType: value }))
                  }
                  disabled={isLoading}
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
                    {examCategory !== "quiz" && (
                      <SelectItem value="short_answer">Short Answer</SelectItem>
                    )}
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
                  disabled={isLoading}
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

              {/* Category dropdown - Commented out for now */}
              {/* <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <Select
                  value={filters.category}
                  onValueChange={(value) =>
                    setFilters((prev) => ({ ...prev, category: value }))
                  }
                  disabled={isLoading}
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
              </div> */}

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
                  disabled={isLoading}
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
            {/* Loading Animation Area */}
            {isLoading && (
              <div className="text-center py-12">
                {/* Animated Icon */}
                <div className="mb-6 flex justify-center">
                  {getCurrentLoadingStage().icon}
                </div>
                
                {/* Status Message */}
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {getCurrentLoadingStage().message}
                </h3>
                
                {/* Progress Bar */}
                <div className="w-full max-w-md mx-auto bg-gray-200 rounded-full h-3 mb-4 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 h-full rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${loadingProgress}%` }}
                  />
                </div>
                
                {/* Progress Percentage */}
                <p className="text-sm text-gray-600 mb-4">
                  {Math.round(loadingProgress)}% Complete
                </p>
                
                {/* Fun Loading Messages */}
                <div className="space-y-2">
                  <p className="text-xs text-gray-500">
                    🤖 AI is thinking...
                  </p>
                  <p className="text-xs text-gray-500">
                    ✨ Magic in progress...
                  </p>
                  <p className="text-xs text-gray-500">
                    🚀 Almost there...
                  </p>
                </div>
              </div>
            )}

            {/* Existing Suggestions Content */}
            {suggestions.length > 0 && !isLoading && (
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
              !isLoading && (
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
                              {Array.isArray(suggestion.correctAnswer) 
                                ? suggestion.correctAnswer.join(", ") 
                                : suggestion.correctAnswer}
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
              )
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
