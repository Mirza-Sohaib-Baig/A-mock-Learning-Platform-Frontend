"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { VisuallyHidden } from "@/components/ui/visually-hidden";
import { AIQuestionSuggestion, AIService } from "@/services/ai-service";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, Bot, Link2, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import { AIHelpDialog } from "./ai-help-dialog";

const createQuestionSchema = z
  .object({
    questionType: z.string().min(1, "Question type is required"),
    difficulty: z.string().min(1, "Difficulty is required"),
    // category: z.string().min(1, "Category is required"),
    question: z
      .string()
      .min(10, "Question must be at least 10 characters long"),
    choiceA: z.string().optional(),
    choiceB: z.string().optional(),
    choiceC: z.string().optional(),
    choiceD: z.string().optional(),
    correctAnswer: z
      .union([z.string().optional(), z.array(z.string()).optional()])
      .optional(),
    // New fields for advanced question types
    rankingOptions: z.array(z.string()).optional(),
    ratingLabels: z
      .object({
        min: z.string().optional(),
        mid: z.string().optional(),
        max: z.string().optional(),
      })
      .optional(),
  })
  .refine(
    (data) => {
      // Conditional validation based on question type
      if (data.questionType === "true_false") {
        // For true/false, only require choiceA, choiceB, and correctAnswer
        return (
          data.choiceA &&
          data.choiceB &&
          data.correctAnswer
        );
      }
      if (
        data.questionType === "multiple_choice" ||
        data.questionType === "single_choice"
      ) {
        // For multiple choice and single choice, require all four choices
        return (
          data.choiceA &&
          data.choiceB &&
          data.choiceC &&
          data.choiceD &&
          data.correctAnswer
        );
      }
      if (data.questionType === "ranking") {
        return (
          data.rankingOptions &&
          data.rankingOptions.filter((opt) => opt.trim() !== "").length >= 2
        );
      }
      if (data.questionType === "rating") {
        return (
          data.ratingLabels &&
          (data.ratingLabels.min ||
            data.ratingLabels.mid ||
            data.ratingLabels.max)
        );
      }
      return true;
    },
    {
      message:
        "Please fill in all required fields for the selected question type",
      path: ["questionType"],
    }
  );

type CreateQuestionForm = z.infer<typeof createQuestionSchema>;

interface CreateQuestionDialogProps {
  children: React.ReactNode;
  onCreateQuestion?: (data: any) => void;
  isLoading?: boolean;
  examId?: string;
  categories?: Array<{
    key?: string;
    value?: string;
    label?: string;
    id?: string;
    text?: string;
    name?: string;
  }>;
  isLoadingCategories?: boolean;
  onSuccess?: () => void;
  courseName?: string;
  courseId?: string;
  examCategory?: string;
}

export function CreateQuestionDialog({
  children,
  onCreateQuestion,
  isLoading = false,
  examId,
  categories = [],
  isLoadingCategories = false,
  onSuccess,
  courseName = "",
  courseId = "",
  examCategory = "",
}: CreateQuestionDialogProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [isAIServiceAvailable, setIsAIServiceAvailable] = useState(false);

  // State for advanced question types (ranking: min 2, user can add more)
  const [rankingOptions, setRankingOptions] = useState(["", ""]);
  const [ratingLabels, setRatingLabels] = useState({
    min: "",
    mid: "",
    max: "",
  });

  // Prevent hydration issues
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Check AI service availability when dialog opens
  useEffect(() => {
    if (open) {
      const checkAIService = async () => {
        try {
          const isAvailable = await AIService.checkAIHealth();
          setIsAIServiceAvailable(isAvailable);
        } catch (error) {
          console.error("Failed to check AI service health:", error);
          setIsAIServiceAvailable(false);
        }
      };
      checkAIService();
    }
  }, [open]);

  const form = useForm<CreateQuestionForm>({
    resolver: zodResolver(createQuestionSchema),
    defaultValues: {
      questionType: "multiple_choice",
      difficulty: "",
      // category: "",
      question: "",
      choiceA: "",
      choiceB: "",
      choiceC: "",
      choiceD: "",
      correctAnswer: [],
      rankingOptions: ["", ""],
      ratingLabels: {
        min: "",
        mid: "",
        max: "",
      },
    },
  });

  // Reset form with default values when dialog opens
  useEffect(() => {
    if (open) {
      form.reset({
        questionType: "multiple_choice",
        difficulty: "",
        question: "",
        choiceA: "",
        choiceB: "",
        choiceC: "",
        choiceD: "",
        correctAnswer: [],
        rankingOptions: ["", ""],
        ratingLabels: {
          min: "",
          mid: "",
          max: "",
        },
      });
      setRankingOptions(["", ""]);
    }
  }, [open, form]);

  // Watch for loading state changes to close dialog when API succeeds
  useEffect(() => {
    if (isSubmitting && !isLoading) {
      // API call completed successfully
      setOpen(false);
      setIsSubmitting(false);
      form.reset(); // Reset form when API succeeds
      setRankingOptions(["", ""]);
      if (onSuccess) {
        onSuccess();
      }
    }
  }, [isLoading, isSubmitting, onSuccess, form]);

  const questionType = form.watch("questionType");

  // When switching to ranking, ensure at least 2 options
  useEffect(() => {
    if (questionType === "ranking" && rankingOptions.length < 2) {
      const initial = ["", ""];
      setRankingOptions(initial);
      form.setValue("rankingOptions", initial);
    }
  }, [questionType]);

  // Auto-populate True/False options when question type is true_false
  useEffect(() => {
    if (questionType === "true_false") {
      form.setValue("choiceA", "True");
      form.setValue("choiceB", "False");
      form.setValue("choiceC", "");
      form.setValue("choiceD", "");
    }
  }, [questionType, form]);

  const onSubmit = (data: CreateQuestionForm) => {
    if (!examId) {
      toast.error(
        "Please complete the exam details first before creating questions"
      );
      return;
    }

    // Prepare question data based on type
    let questionText = data.question;
    let options: any = undefined;
    let correctAnswer: any = undefined;

    if (data.questionType === "ranking") {
      const filledOptions =
        data.rankingOptions?.filter((opt) => opt.trim() !== "") || [];
      const optionKeys = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
      options = Object.fromEntries(
        filledOptions.map((text, index) => [optionKeys[index], text])
      );
      correctAnswer = {
        answer: optionKeys.slice(0, filledOptions.length),
        explanation: "",
      };
    } else if (data.questionType === "likert_scale") {
      options = {
        scale: {
          min: 1,
          max: 5,
          labels: {
            "1": "Strongly Disagree",
            "2": "Disagree",
            "3": "Neutral",
            "4": "Agree",
            "5": "Strongly Agree",
          },
        },
      };
    } else if (data.questionType === "rating") {
      // For rating questions, settings go at the top level, not in options
      options = undefined;
    } else if (
      data.questionType === "multiple_choice" ||
      data.questionType === "single_choice" ||
      data.questionType === "true_false"
    ) {
      options = {
        A: data.choiceA || "",
        B: data.choiceB || "",
        C: data.choiceC || "",
        D: data.choiceD || "",
      };
      correctAnswer = {
        answer:
          data.questionType === "multiple_choice"
            ? Array.isArray(data.correctAnswer)
              ? data.correctAnswer
              : [data.correctAnswer]
            : Array.isArray(data.correctAnswer)
              ? data.correctAnswer[0]
              : data.correctAnswer,
        explanation: "",
      };
    }

    // Prepare the data object
    const questionData: any = {
      questionText,
      questionType: data.questionType.toLowerCase(),
      difficultyLevel: data.difficulty,
      order: 1,
      isRequired: true,
    };

    // Add options for non-rating questions
    if (data.questionType !== "rating" && options) {
      questionData.options = options;
    }

    // Add correct answer for choice-based questions
    if (correctAnswer) {
      questionData.correctAnswer = correctAnswer;
    }

    // Add settings for rating questions
    if (data.questionType === "rating") {
      questionData.settings = {
        min: 1,
        max: 10,
        step: 1,
        labels: {
          min: data.ratingLabels?.min || "Strongly Disagree",
          middle: data.ratingLabels?.mid || "Neither Agree or Disagree",
          max: data.ratingLabels?.max || "Strongly Agree",
        },
        showNumbers: true,
        allowDecimals: false,
      };
    }

    if (onCreateQuestion) {
      setIsSubmitting(true);
      // Call the API but don't close popup yet
      onCreateQuestion(questionData);
      // The popup will be closed by useEffect when API succeeds
    }
  };

  const handleCancel = () => {
    setOpen(false);
    form.reset();
    setRankingOptions(["", ""]);
  };

  // Helper function to detect question type based on the backend response
  const detectQuestionType = (question: AIQuestionSuggestion): string => {
    // If the AI service provides the question type, use it
    if (question.questionType) {
      return question.questionType.toLowerCase();
    }

    // If not provided, detect based on options as fallback ONLY for explicit patterns
    if (question.options) {
      // Filter out empty/undefined options first
      const nonEmptyOptions = Object.values(question.options)
        .filter((v) => v && v.trim().length > 0)
        .map((v) => v.toLowerCase().trim());

      // Only detect true/false if we have exactly 2 non-empty options with explicit true/false patterns
      if (nonEmptyOptions.length === 2) {
        // Check for explicit true/false patterns only
        if (
          (nonEmptyOptions.includes("true") &&
            nonEmptyOptions.includes("false")) ||
          (nonEmptyOptions.includes("yes") && nonEmptyOptions.includes("no")) ||
          (nonEmptyOptions.includes("correct") &&
            nonEmptyOptions.includes("incorrect"))
        ) {
          return "true_false";
        }
      }
    }

    // Default to multiple choice for everything else (including 2 options that aren't true/false)
    return "multiple_choice";
  };

  const handleAIQuestionSelect = (question: AIQuestionSuggestion) => {
    const detectedType = detectQuestionType(question);

    // If this is a single question selection, populate the form
    if (form.getValues("question") === "") {
      // Form is empty, populate it
      form.setValue("question", question.question);
      form.setValue("difficulty", question.difficulty);
      // form.setValue("category", question.category);
      form.setValue("questionType", detectedType);
      if (question.options) {
        form.setValue("choiceA", question.options.A);
        form.setValue("choiceB", question.options.B);
        form.setValue("choiceC", question.options.C);
        form.setValue("choiceD", question.options.D);
        // Convert correctAnswer to array format for multiple choice questions
        const correctAnswer =
          detectedType === "multiple_choice"
            ? Array.isArray(question.correctAnswer)
              ? question.correctAnswer
              : [question.correctAnswer]
            : question.correctAnswer;
        form.setValue("correctAnswer", correctAnswer);
      }
    } else {
      // Form already has content, this is a bulk addition
      // We need to submit the current form and then populate with new question
      const currentFormData = form.getValues();

      // Submit current question first
      onSubmit(currentFormData);

      // Then populate with new question after a short delay
      setTimeout(() => {
        form.reset();
        form.setValue("question", question.question);
        form.setValue("difficulty", question.difficulty);
        // form.setValue("category", question.category);
        form.setValue("questionType", detectedType);
        if (question.options) {
          form.setValue("choiceA", question.options.A);
          form.setValue("choiceB", question.options.B);
          form.setValue("choiceC", question.options.C);
          form.setValue("choiceD", question.options.D);
          // Convert correctAnswer to array format for multiple choice questions
          const correctAnswer =
            detectedType === "multiple_choice"
              ? Array.isArray(question.correctAnswer)
                ? question.correctAnswer
                : [question.correctAnswer]
              : question.correctAnswer;
          form.setValue("correctAnswer", correctAnswer);
        }
      }, 500);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent
        className="w-full max-w-[800px] sm:max-w-[800px] h-[90vh] sm:h-[586px] mx-4 p-0 bg-white dark:bg-card rounded-[10px] overflow-hidden flex flex-col"
        showCloseButton={false}
      >
        <VisuallyHidden>
          <DialogTitle>Create New Question</DialogTitle>
        </VisuallyHidden>
        <div className="w-full h-full font-poppins flex flex-col">
          {/* Header */}
          <div className="px-4 sm:px-[30px] pt-6 sm:pt-[27px] pb-4 sm:pb-[20px] flex-shrink-0">
            <div className="flex items-center justify-between">
              <h2 className="text-black text-[16px] font-bold leading-[21px]">
                Create New Question
              </h2>
              {open && (
                <AIHelpDialog
                  courseName={courseName}
                  courseId={courseId}
                  onQuestionSelect={handleAIQuestionSelect}
                  onCreateQuestion={onCreateQuestion}
                  onCloseCreateDialog={() => setOpen(false)}
                  categories={categories}
                  examCategory={examCategory}
                >
                  <Button className="flex items-center gap-2 bg-gradient text-white text-sm">
                    <div className="size-5 flex items-center justify-center">
                      <Bot className="size-5" />
                    </div>
                    <span>AI Help</span>
                  </Button>
                </AIHelpDialog>
              )}
            </div>
          </div>

          {/* Scrollable Form Content */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-[30px] pb-5">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4 sm:space-y-6"
              >
                {/* Question Type and Difficulty Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-[20px]">
                  {/* Question Type */}
                  <FormField
                    control={form.control}
                    name="questionType"
                    render={({ field }) => (
                      <FormItem className="space-y-2">
                        <FormLabel className="text-[#333] text-[14px] font-medium">
                          Question Type
                        </FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select Question Type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="multiple_choice">
                              Multiple Choice
                            </SelectItem>
                            <SelectItem value="true_false">
                              True/False
                            </SelectItem>
                            {examCategory !== "quiz" && (
                              <SelectItem value="short_answer">
                                Short Answer
                              </SelectItem>
                            )}
                            {examCategory !== "practice_assignment" && examCategory !== "proctored" && (
                              <SelectItem value="likert_scale">
                                Likert Scale
                              </SelectItem>
                            )}
                            {examCategory !== "practice_assignment" && examCategory !== "proctored" && (
                              <SelectItem value="ranking">Ranking</SelectItem>
                            )}
                             {examCategory !== "practice_assignment" && examCategory !== "proctored" && (
                            <SelectItem value="rating">Rating</SelectItem>
                             )}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Difficulty */}
                  <FormField
                    control={form.control}
                    name="difficulty"
                    render={({ field }) => (
                      <FormItem className="space-y-2">
                        <FormLabel className="text-[#333] text-[14px] font-medium">
                          Difficulty
                        </FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select Difficulty" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="easy">Easy</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="hard">Hard</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Category - Commented out for now */}
                {/* <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-[#333] text-[14px] font-medium">
                        Category
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select Category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="general">General</SelectItem>
                          <SelectItem value="science">Science</SelectItem>
                          <SelectItem value="mathematics">
                            Mathematics
                          </SelectItem>
                          <SelectItem value="programming">
                            Programming
                          </SelectItem>
                          <SelectItem value="literature">Literature</SelectItem>
                          <SelectItem value="history">History</SelectItem>
                          <SelectItem value="geography">Geography</SelectItem>
                          <SelectItem value="physics">Physics</SelectItem>
                          <SelectItem value="chemistry">Chemistry</SelectItem>
                          <SelectItem value="biology">Biology</SelectItem>
                          <SelectItem value="computer_science">
                            Computer Science
                          </SelectItem>
                          <SelectItem value="business">Business</SelectItem>
                          <SelectItem value="economics">Economics</SelectItem>
                          <SelectItem value="psychology">Psychology</SelectItem>
                          <SelectItem value="sociology">Sociology</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                /> */}

                {/* Question Input */}
                <FormField
                  control={form.control}
                  name="question"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-[#333] text-[14px] font-medium">
                        Question
                      </FormLabel>
                      <div className="relative">
                        <FormControl>
                          <Textarea
                            placeholder="Enter your question here"
                            className="w-full"
                            {...field}
                          />
                        </FormControl>
                        <Link2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9F9F9F]" />
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Conditional rendering based on question type */}
                {form.watch("questionType") === "likert_scale" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-[300px_1fr] gap-8 items-center">
                      <label className="text-[#333] text-[14px] font-medium">
                        Likert Scale Preview
                      </label>
                      <div className="flex justify-around items-center">
                        <span className="text-sm font-medium">
                          Strongly Disagree
                        </span>
                        <span className="text-sm font-medium">Disagree</span>
                        <span className="text-sm font-medium">Neutral</span>
                        <span className="text-sm font-medium">Agree</span>
                        <span className="text-sm font-medium">
                          Strongly Agree
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-[300px_1fr] gap-8 items-center bg-gray-50 p-4 rounded-lg">
                      <div className="text-sm text-gray-600">
                        Your question will appear here
                      </div>
                      <div className="flex justify-around items-center">
                        <input
                          type="radio"
                          name="likert-preview"
                          disabled
                          className="w-5 h-5"
                        />
                        <input
                          type="radio"
                          name="likert-preview"
                          disabled
                          className="w-5 h-5"
                        />
                        <input
                          type="radio"
                          name="likert-preview"
                          disabled
                          className="w-5 h-5"
                        />
                        <input
                          type="radio"
                          name="likert-preview"
                          disabled
                          className="w-5 h-5"
                        />
                        <input
                          type="radio"
                          name="likert-preview"
                          disabled
                          className="w-5 h-5"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {form.watch("questionType") === "ranking" && (
                  <div className="space-y-4">
                    <label className="text-[#333] text-[14px] font-medium">
                      Ranking Options (order = correct ranking)
                    </label>
                    <div className="space-y-3">
                      {rankingOptions.map((option, index) => {
                        const optionLabel = String.fromCharCode(65 + index);
                        return (
                          <div key={index} className="flex items-center gap-3">
                            <div className="relative flex-1">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-700 dark:text-foreground">
                                {optionLabel}.
                              </span>
                              <Input
                                value={option}
                                onChange={(e) => {
                                  const newOptions = [...rankingOptions];
                                  newOptions[index] = e.target.value;
                                  setRankingOptions(newOptions);
                                  form.setValue("rankingOptions", newOptions);
                                }}
                                placeholder={`Option ${optionLabel}`}
                                className="pl-8"
                              />
                            </div>
                            <div className="flex gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                disabled={index === 0}
                                onClick={() => {
                                  if (index > 0) {
                                    const newOptions = [...rankingOptions];
                                    [newOptions[index - 1], newOptions[index]] = [
                                      newOptions[index],
                                      newOptions[index - 1],
                                    ];
                                    setRankingOptions(newOptions);
                                    form.setValue("rankingOptions", newOptions);
                                  }
                                }}
                              >
                                <ArrowUp className="h-4 w-4" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                disabled={index === rankingOptions.length - 1}
                                onClick={() => {
                                  if (index < rankingOptions.length - 1) {
                                    const newOptions = [...rankingOptions];
                                    [newOptions[index], newOptions[index + 1]] = [
                                      newOptions[index + 1],
                                      newOptions[index],
                                    ];
                                    setRankingOptions(newOptions);
                                    form.setValue("rankingOptions", newOptions);
                                  }
                                }}
                              >
                                <ArrowDown className="h-4 w-4" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-red-500 hover:text-red-700"
                                disabled={rankingOptions.length <= 2}
                                onClick={() => {
                                  if (rankingOptions.length > 2) {
                                    const newOptions = rankingOptions.filter(
                                      (_, i) => i !== index
                                    );
                                    setRankingOptions(newOptions);
                                    form.setValue("rankingOptions", newOptions);
                                  }
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      disabled={rankingOptions.length >= 10}
                      onClick={() => {
                        if (rankingOptions.length < 10) {
                          const newOptions = [...rankingOptions, ""];
                          setRankingOptions(newOptions);
                          form.setValue("rankingOptions", newOptions);
                        }
                      }}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add option
                    </Button>
                  </div>
                )}

                {form.watch("questionType") === "rating" && (
                  <div className="space-y-4">
                    <label className="text-[#333] text-[14px] font-medium">
                      Rating Scale Labels
                    </label>
                    <div className="space-y-4">
                      {/* Numbers Row - All 11 numbers evenly spaced */}
                      <div className="flex justify-between">
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => (
                          <div
                            key={value}
                            className="w-10 h-10 border border-gray-300 dark:border-border bg-white dark:bg-card rounded flex items-center justify-center text-sm font-medium text-gray-700 dark:text-foreground"
                          >
                            {value}
                          </div>
                        ))}
                      </div>
                      {/* Input Fields Row - Aligned with number groups */}
                      <div className="flex justify-between">
                        {/* First input field - aligned with numbers 0-4 */}
                        <div className="w-40">
                          <Input
                            placeholder="Enter here"
                            value={ratingLabels.min}
                            onChange={(e) => {
                              const newLabels = {
                                ...ratingLabels,
                                min: e.target.value,
                              };
                              setRatingLabels(newLabels);
                              form.setValue("ratingLabels", newLabels);
                            }}
                            className="w-full h-12 text-center text-base"
                          />
                        </div>
                        {/* Second input field - aligned with number 5 */}
                        <div className="w-40">
                          <Input
                            placeholder="Enter here"
                            value={ratingLabels.mid}
                            onChange={(e) => {
                              const newLabels = {
                                ...ratingLabels,
                                mid: e.target.value,
                              };
                              setRatingLabels(newLabels);
                              form.setValue("ratingLabels", newLabels);
                            }}
                            className="w-full h-12 text-center text-base"
                          />
                        </div>
                        {/* Third input field - aligned with numbers 6-10 */}
                        <div className="w-40">
                          <Input
                            placeholder="Enter here"
                            value={ratingLabels.max}
                            onChange={(e) => {
                              const newLabels = {
                                ...ratingLabels,
                                max: e.target.value,
                              };
                              setRatingLabels(newLabels);
                              form.setValue("ratingLabels", newLabels);
                            }}
                            className="w-full h-12 text-center text-base"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* True/False Answer Options */}
                {form.watch("questionType") === "true_false" && (
                  <div className="space-y-4">
                    <label className="block text-[#333] text-[14px] font-medium">
                      Answer Options
                    </label>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3 p-4 border border-[#E4E4E4] dark:border-border rounded-[5.732px] bg-white dark:bg-card">
                        <div className="aspect-square size-5 shrink-0 rounded-full border-2 border-gray-300 dark:border-border bg-white dark:bg-card" />
                        <label className="text-[14px] font-medium text-[#333] flex-1">
                          True
                        </label>
                      </div>
                      <div className="flex items-center space-x-3 p-4 border border-[#E4E4E4] dark:border-border rounded-[5.732px] bg-white dark:bg-card">
                        <div className="aspect-square size-5 shrink-0 rounded-full border-2 border-gray-300 dark:border-border bg-white dark:bg-card" />
                        <label className="text-[14px] font-medium text-[#333] flex-1">
                          False
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {/* Answer Options - Only show for multiple choice and single choice */}
                {(form.watch("questionType") === "multiple_choice" ||
                  form.watch("questionType") === "single_choice") && (
                    <div className="space-y-2">
                      <label className="block text-[#333] text-[14px] font-medium">
                        Answer Options
                      </label>
                      <div className="space-y-3">
                        {/* Choice A */}
                        <FormField
                          control={form.control}
                          name="choiceA"
                          render={({ field }) => (
                            <FormItem>
                              <div className="relative flex-1">
                                <FormControl>
                                  <Input
                                    placeholder="Choice A"
                                    className="w-full h-10 sm:h-[37px] bg-white dark:bg-input border border-[#E4E4E4] dark:border-border rounded-[5.732px] px-4 sm:px-5 py-2 text-[14px] font-medium placeholder:text-[#9F9F9F] dark:placeholder:text-muted-foreground text-foreground focus:ring-0 focus:ring-offset-0"
                                    {...field}
                                  />
                                </FormControl>
                                <Link2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9F9F9F]" />
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* Choice B */}
                        <FormField
                          control={form.control}
                          name="choiceB"
                          render={({ field }) => (
                            <FormItem>
                              <div className="relative flex-1">
                                <FormControl>
                                  <Input
                                    placeholder="Choice B"
                                    className="w-full h-10 sm:h-[37px] bg-white dark:bg-input border border-[#E4E4E4] dark:border-border rounded-[5.732px] px-4 sm:px-5 py-2 text-[14px] font-medium placeholder:text-[#9F9F9F] dark:placeholder:text-muted-foreground text-foreground focus:ring-0 focus:ring-offset-0"
                                    {...field}
                                  />
                                </FormControl>
                                <Link2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9F9F9F]" />
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* Choice C */}
                        <FormField
                          control={form.control}
                          name="choiceC"
                          render={({ field }) => (
                            <FormItem>
                              <div className="relative flex-1">
                                <FormControl>
                                  <Input
                                    placeholder="Choice C"
                                    className="w-full h-10 sm:h-[37px] bg-white dark:bg-input border border-[#E4E4E4] dark:border-border rounded-[5.732px] px-4 sm:px-5 py-2 text-[14px] font-medium placeholder:text-[#9F9F9F] dark:placeholder:text-muted-foreground text-foreground focus:ring-0 focus:ring-offset-0"
                                    {...field}
                                  />
                                </FormControl>
                                <Link2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9F9F9F]" />
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* Choice D */}
                        <FormField
                          control={form.control}
                          name="choiceD"
                          render={({ field }) => (
                            <FormItem>
                              <div className="relative flex-1">
                                <FormControl>
                                  <Input
                                    placeholder="Choice D"
                                    className="w-full h-10 sm:h-[37px] bg-white dark:bg-input border border-[#E4E4E4] dark:border-border rounded-[5.732px] px-4 sm:px-5 py-2 text-[14px] font-medium placeholder:text-[#9F9F9F] dark:placeholder:text-muted-foreground text-foreground focus:ring-0 focus:ring-offset-0"
                                    {...field}
                                  />
                                </FormControl>
                                <Link2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9F9F9F]" />
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  )}

                {/* Correct Answer - Conditional rendering based on question type */}
                {(form.watch("questionType") === "multiple_choice" ||
                  form.watch("questionType") === "true_false" ||
                  form.watch("questionType") === "single_choice") && (
                    <FormField
                      control={form.control}
                      name="correctAnswer"
                      render={({ field }) => (
                        <FormItem className="space-y-2">
                          <FormLabel className="text-[#333] text-[14px] font-medium">
                            {questionType === "multiple_choice"
                              ? "Correct Answers"
                              : "Correct Answer"}
                          </FormLabel>
                          {questionType === "multiple_choice" ? (
                            <div className="space-y-3">
                              {["A", "B", "C", "D"].map((choice) => (
                                <div
                                  key={choice}
                                  className="flex items-center space-x-2"
                                >
                                  <Checkbox
                                    id={`correct-${choice}`}
                                    checked={
                                      Array.isArray(field.value)
                                        ? field.value.includes(choice)
                                        : false
                                    }
                                    onCheckedChange={(checked) => {
                                      const currentValues = Array.isArray(
                                        field.value
                                      )
                                        ? field.value
                                        : [];
                                      if (checked) {
                                        field.onChange([
                                          ...currentValues,
                                          choice,
                                        ]);
                                      } else {
                                        field.onChange(
                                          currentValues.filter(
                                            (v) => v !== choice
                                          )
                                        );
                                      }
                                    }}
                                  />
                                  <label
                                    htmlFor={`correct-${choice}`}
                                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                  >
                                    {choice}
                                  </label>
                                </div>
                              ))}
                            </div>
                          ) : questionType === "true_false" ? (
                            <RadioGroup
                              onValueChange={(value) => {
                                // Map True/False to A/B for backend compatibility
                                field.onChange(value === "True" ? "A" : "B");
                              }}
                              value={
                                field.value === "A" || field.value === "True"
                                  ? "True"
                                  : field.value === "B" || field.value === "False"
                                    ? "False"
                                    : ""
                              }
                              className="space-y-3"
                            >
                              <div className="flex items-center space-x-3 p-4 border border-[#E4E4E4] dark:border-border rounded-[5.732px] bg-white dark:bg-card hover:bg-gray-50 dark:hover:bg-muted transition-colors">
                                <RadioGroupItem value="True" id="correct-true" />
                                <label
                                  htmlFor="correct-true"
                                  className="text-[14px] font-medium text-[#333] cursor-pointer flex-1"
                                >
                                  True
                                </label>
                              </div>
                              <div className="flex items-center space-x-3 p-4 border border-[#E4E4E4] dark:border-border rounded-[5.732px] bg-white dark:bg-card hover:bg-gray-50 dark:hover:bg-muted transition-colors">
                                <RadioGroupItem value="False" id="correct-false" />
                                <label
                                  htmlFor="correct-false"
                                  className="text-[14px] font-medium text-[#333] cursor-pointer flex-1"
                                >
                                  False
                                </label>
                              </div>
                            </RadioGroup>
                          ) : (
                            <Select
                              onValueChange={(value) => field.onChange(value)}
                              value={
                                Array.isArray(field.value)
                                  ? field.value[0] || ""
                                  : field.value
                              }
                            >
                              <FormControl>
                                <SelectTrigger className="w-full">
                                  <SelectValue placeholder="Select Correct Answer" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="A">A</SelectItem>
                                <SelectItem value="B">B</SelectItem>
                                <SelectItem value="C">C</SelectItem>
                                <SelectItem value="D">D</SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
              </form>
            </Form>
          </div>

          {/* Footer Buttons */}
          <div className="flex-shrink-0 flex flex-col sm:flex-row justify-end gap-3 sm:gap-2 px-4 sm:px-[30px] py-4 sm:py-[20px] border-t border-gray-100">
            <Button
              onClick={handleCancel}
              variant="outline"
              type="button"
              className="w-full sm:w-auto order-2 sm:order-1"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={form.handleSubmit(onSubmit)}
              type="submit"
              className="w-full sm:w-auto order-1 sm:order-2"
              disabled={isLoading}
            >
              {isLoading ? "Creating..." : "Submit"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
