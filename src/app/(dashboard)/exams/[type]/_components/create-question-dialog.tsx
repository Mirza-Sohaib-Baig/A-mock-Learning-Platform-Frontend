"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { VisuallyHidden } from "@/components/ui/visually-hidden";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Link2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const createQuestionSchema = z.object({
  questionType: z.string().min(1, "Question type is required"),
  difficulty: z.string().min(1, "Difficulty is required"),
  category: z.string().min(1, "Category is required"),
  question: z.string().min(10, "Question must be at least 10 characters long"),
  choiceA: z.string().min(1, "Choice A is required"),
  choiceB: z.string().min(1, "Choice B is required"),
  choiceC: z.string().min(1, "Choice C is required"),
  choiceD: z.string().min(1, "Choice D is required"),
  correctAnswers: z.array(z.string()).min(1, "At least one correct answer is required"),
});

type CreateQuestionForm = z.infer<typeof createQuestionSchema>;

interface CreateQuestionDialogProps {
  children: React.ReactNode;
}

export function CreateQuestionDialog({ children }: CreateQuestionDialogProps) {
  const [open, setOpen] = useState(false);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [categories, setCategories] = useState([
    { label: "Science", value: "science" },
    { label: "Math", value: "math" },
    { label: "History", value: "history" },
    { label: "Programming", value: "programming" },
  ]);

  const form = useForm<CreateQuestionForm>({
    resolver: zodResolver(createQuestionSchema),
    defaultValues: {
      questionType: "",
      difficulty: "",
      category: "",
      question: "",
      choiceA: "",
      choiceB: "",
      choiceC: "",
      choiceD: "",
      correctAnswers: [],
    },
  });

  const handleCorrectAnswerChange = (choice: string, checked: boolean) => {
    const currentAnswers = form.getValues("correctAnswers") || [];
    if (checked) {
      form.setValue("correctAnswers", [...currentAnswers, choice]);
    } else {
      form.setValue("correctAnswers", currentAnswers.filter(answer => answer !== choice));
    }
  };

  const handleShowNewCategory = () => {
    setShowNewCategory(true);
  };

  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      const newCategory = {
        label: newCategoryName,
        value: newCategoryName.toLowerCase().replace(/\s+/g, '-')
      };
      setCategories(prev => [...prev, newCategory]);
      form.setValue("category", newCategory.value);
      console.log("Adding new category:", newCategory);
    }
    setNewCategoryName("");
    setShowNewCategory(false);
  };

  const onSubmit = (data: CreateQuestionForm) => {
    // Handle form submission logic here
    console.log("Form submitted:", data);
    setOpen(false);
    form.reset();
  };

  const handleCancel = () => {
    setOpen(false);
    form.reset();
    setShowNewCategory(false);
    setNewCategoryName("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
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
            <h2 className="text-black text-[16px] font-bold leading-[21px]">
              Create New Question
            </h2>
          </div>

          {/* Scrollable Form Content */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-[30px] pb-5">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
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
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select Question Type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="multiple-choice">Multiple Choice</SelectItem>
                        <SelectItem value="true-false">True/False</SelectItem>
                        <SelectItem value="short-answer">Short Answer</SelectItem>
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
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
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

            {/* Category */}
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-[#333] text-[14px] font-medium">
                    Category
                  </FormLabel>
                  <div className="flex items-center gap-2">
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.value} value={category.value}>
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={handleShowNewCategory}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  {showNewCategory && (
                    <div className="flex items-center gap-2">
                      <Input
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        placeholder="Enter new category name"
                        className="w-full"
                      />
                      <Button
                        type="button"
                        onClick={handleAddCategory}
                        variant="secondary"
                      >
                        Add
                      </Button>
                    </div>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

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
                      <div className="flex items-center gap-3">
                        <Checkbox
                          checked={form.watch("correctAnswers")?.includes("A") || false}
                          onCheckedChange={(checked) => handleCorrectAnswerChange("A", !!checked)}
                          className="mt-1"
                        />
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
                      <div className="flex items-center gap-3">
                        <Checkbox
                          checked={form.watch("correctAnswers")?.includes("B") || false}
                          onCheckedChange={(checked) => handleCorrectAnswerChange("B", !!checked)}
                          className="mt-1"
                        />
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
                      <div className="flex items-center gap-3">
                        <Checkbox
                          checked={form.watch("correctAnswers")?.includes("C") || false}
                          onCheckedChange={(checked) => handleCorrectAnswerChange("C", !!checked)}
                          className="mt-1"
                        />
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
                      <div className="flex items-center gap-3">
                        <Checkbox
                          checked={form.watch("correctAnswers")?.includes("D") || false}
                          onCheckedChange={(checked) => handleCorrectAnswerChange("D", !!checked)}
                          className="mt-1"
                        />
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
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              {/* Hidden field for correctAnswers validation */}
              <FormField
                control={form.control}
                name="correctAnswers"
                render={() => (
                  <FormItem>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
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
            >
              Cancel
            </Button>
            <Button
              onClick={form.handleSubmit(onSubmit)}
              type="submit"
              className="w-full sm:w-auto order-1 sm:order-2"
            >
              Submit
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
