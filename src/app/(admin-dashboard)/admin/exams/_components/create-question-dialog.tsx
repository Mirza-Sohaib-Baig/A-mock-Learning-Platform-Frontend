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
import { Bot, Link2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import { AIHelpDialog } from "./ai-help-dialog";

const createQuestionSchema = z.object({
  questionType: z.string().min(1, "Question type is required"),
  difficulty: z.string().min(1, "Difficulty is required"),
  // category: z.string().min(1, "Category is required"),
  question: z.string().min(10, "Question must be at least 10 characters long"),
  choiceA: z.string().min(1, "Choice A is required"),
  choiceB: z.string().min(1, "Choice B is required"),
  choiceC: z.string().min(1, "Choice C is required"),
  choiceD: z.string().min(1, "Choice D is required"),
  correctAnswer: z.union([
    z.string().min(1, "Correct answer is required"),
    z.array(z.string()).min(1, "At least one correct answer is required")
  ]),
});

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
      questionType: "",
      difficulty: "",
      // category: "",
      question: "",
      choiceA: "",
      choiceB: "",
      choiceC: "",
      choiceD: "",
      correctAnswer: [],
    },
  });

  // Watch for loading state changes to close dialog when API succeeds
  useEffect(() => {
    if (isSubmitting && !isLoading) {
      // API call completed successfully
      setOpen(false);
      setIsSubmitting(false);
      form.reset(); // Reset form when API succeeds
      if (onSuccess) {
        onSuccess();
      }
    }
  }, [isLoading, isSubmitting, onSuccess, form]);

  const questionType = form.watch("questionType");

  const onSubmit = (data: CreateQuestionForm) => {
    if (!examId) {
      toast.error(
        "Please complete the exam details first before creating questions"
      );
      return;
    }

    // Transform form data to API format with static values
    const questionData = {
      questionText: data.question,
      questionType: data.questionType.toLowerCase(), // Send in small letters
      difficultyLevel: data.difficulty,
      // category: "general", // Commented out - no category needed
      order: 1, // Static value
      options: {
        A: data.choiceA,
        B: data.choiceB,
        C: data.choiceC,
        D: data.choiceD,
      },
      correctAnswer: {
        answer: data.questionType === "multiple_choice" 
          ? (Array.isArray(data.correctAnswer) ? data.correctAnswer : [data.correctAnswer])
          : (Array.isArray(data.correctAnswer) ? data.correctAnswer[0] : data.correctAnswer),
        explanation: "", // Static empty value
      },
      explanation: "", // Static empty value
      isRequired: true, // Static value
    };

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
        const correctAnswer = detectedType === "multiple_choice" 
          ? (Array.isArray(question.correctAnswer) ? question.correctAnswer : [question.correctAnswer])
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
          const correctAnswer = detectedType === "multiple_choice" 
            ? (Array.isArray(question.correctAnswer) ? question.correctAnswer : [question.correctAnswer])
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
        className="w-full max-w-[510px] h-[90vh] sm:h-[586px] mx-4 p-0 bg-white rounded-[10px] overflow-hidden flex flex-col"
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
                            <SelectItem value="essay">Essay</SelectItem>
                            {examCategory !== "quiz" && (
                              <SelectItem value="short_answer">
                                Short Answer
                              </SelectItem>
                            )}
                            <SelectItem value="matching">Matching</SelectItem>
                            <SelectItem value="fill_in_the_blank">
                              Fill in the Blank
                            </SelectItem>
                            <SelectItem value="numerical">Numerical</SelectItem>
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

                {/* Answer Options */}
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
                                className="w-full h-10 sm:h-[37px] bg-white border border-[#E4E4E4] rounded-[5.732px] px-4 sm:px-5 py-2 text-[14px] font-medium placeholder:text-[#9F9F9F] focus:ring-0 focus:ring-offset-0"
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
                                className="w-full h-10 sm:h-[37px] bg-white border border-[#E4E4E4] rounded-[5.732px] px-4 sm:px-5 py-2 text-[14px] font-medium placeholder:text-[#9F9F9F] focus:ring-0 focus:ring-offset-0"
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
                                className="w-full h-10 sm:h-[37px] bg-white border border-[#E4E4E4] rounded-[5.732px] px-4 sm:px-5 py-2 text-[14px] font-medium placeholder:text-[#9F9F9F] focus:ring-0 focus:ring-offset-0"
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
                                className="w-full h-10 sm:h-[37px] bg-white border border-[#E4E4E4] rounded-[5.732px] px-4 sm:px-5 py-2 text-[14px] font-medium placeholder:text-[#9F9F9F] focus:ring-0 focus:ring-offset-0"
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

                {/* Correct Answer - Conditional rendering based on question type */}
                <FormField
                  control={form.control}
                  name="correctAnswer"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-[#333] text-[14px] font-medium">
                        {questionType === "multiple_choice" ? "Correct Answers" : "Correct Answer"}
                      </FormLabel>
                      {questionType === "multiple_choice" ? (
                        <div className="space-y-3">
                          {["A", "B", "C", "D"].map((choice) => (
                            <div key={choice} className="flex items-center space-x-2">
                              <Checkbox
                                id={`correct-${choice}`}
                                checked={Array.isArray(field.value) ? field.value.includes(choice) : false}
                                onCheckedChange={(checked) => {
                                  const currentValues = Array.isArray(field.value) ? field.value : [];
                                  if (checked) {
                                    field.onChange([...currentValues, choice]);
                                  } else {
                                    field.onChange(currentValues.filter((v) => v !== choice));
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
                      ) : (
                        <Select
                          onValueChange={(value) => field.onChange(value)}
                          value={Array.isArray(field.value) ? field.value[0] || "" : field.value}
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
