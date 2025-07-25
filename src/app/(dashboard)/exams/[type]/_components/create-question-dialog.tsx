"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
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

interface CreateQuestionDialogProps {
  children: React.ReactNode;
}

export function CreateQuestionDialog({ children }: CreateQuestionDialogProps) {
  const [open, setOpen] = useState(false);
  const [questionType, setQuestionType] = useState<string>("");
  const [difficulty, setDifficulty] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [question, setQuestion] = useState("");
  const [choiceA, setChoiceA] = useState("");
  const [choiceB, setChoiceB] = useState("");
  const [choiceC, setChoiceC] = useState("");
  const [choiceD, setChoiceD] = useState("");
  const [correctAnswers, setCorrectAnswers] = useState<string[]>([]);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const handleCorrectAnswerChange = (choice: string, checked: boolean) => {
    if (checked) {
      setCorrectAnswers(prev => [...prev, choice]);
    } else {
      setCorrectAnswers(prev => prev.filter(answer => answer !== choice));
    }
  };

  const handleShowNewCategory = () => {
    setShowNewCategory(true);
  };

  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      // Here you would typically add the category to your data source
      console.log("Adding new category:", newCategoryName);
      setCategory(newCategoryName);
    }
    setNewCategoryName("");
    setShowNewCategory(false);
  };

  const handleSubmit = () => {
    // Handle form submission logic here
    console.log({
      questionType,
      difficulty,
      category,
      question,
      choiceA,
      choiceB,
      choiceC,
      choiceD,
      correctAnswers,
    });
    setOpen(false);
  };

  const handleCancel = () => {
    setOpen(false);
    // Reset form fields
    setQuestionType("");
    setDifficulty("");
    setCategory("");
    setQuestion("");
    setChoiceA("");
    setChoiceB("");
    setChoiceC("");
    setChoiceD("");
    setCorrectAnswers([]);
    setShowNewCategory(false);
    setNewCategoryName("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent
        className="w-[510px] max-w-[510px] h-[586px] p-0 bg-white rounded-[10px] overflow-hidden flex flex-col"
        showCloseButton={false}
      >
        <div className="w-full h-full font-poppins flex flex-col">
          {/* Header */}
          <div className="px-[30px] pt-[27px] pb-[20px] flex-shrink-0">
            <h2 className="text-black text-[16px] font-bold leading-[21px]">
              Create New Question
            </h2>
          </div>

          {/* Scrollable Form Content */}
          <div className="flex-1 overflow-y-auto px-[30px] pb-5">
            <div className="space-y-6">
            {/* Question Type and Difficulty Row */}
            <div className="grid grid-cols-2 gap-[20px]">
              {/* Question Type */}
              <div className="space-y-[8px]">
                <label className="block text-[#333] text-[14px] font-medium">
                  Question Type
                </label>
                <Select value={questionType} onValueChange={setQuestionType}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select Question Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="multiple-choice">Multiple Choice</SelectItem>
                    <SelectItem value="true-false">True/False</SelectItem>
                    <SelectItem value="short-answer">Short Answer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Difficulty */}
              <div className="space-y-[8px]">
                <label className="block text-[#333] text-[14px] font-medium">
                  Difficulty
                </label>
                <Select value={difficulty} onValueChange={setDifficulty}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select Difficulty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Category */}
            <div className="space-y-[8px]">
              <label className="block text-[#333] text-[14px] font-medium">
                Category
              </label>
              <div className="flex items-center gap-2">
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="science">Science</SelectItem>
                    <SelectItem value="math">Math</SelectItem>
                    <SelectItem value="history">History</SelectItem>
                    <SelectItem value="programming">Programming</SelectItem>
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
            </div>

            {/* Question Input */}
            <div className="space-y-[8px]">
              <label className="block text-[#333] text-[14px] font-medium">
                Question
              </label>
              <div className="relative">
                <Textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Enter Link"
                  className="w-full"
                />
                <Link2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9F9F9F]" />
              </div>
            </div>

            {/* Answer Options */}
            <div className="space-y-[8px]">
              <label className="block text-[#333] text-[14px] font-medium">
                Answer Options
              </label>
              <div className="space-y-[7px]">
                {/* Choice A */}
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={correctAnswers.includes("A")}
                    onCheckedChange={(checked) => handleCorrectAnswerChange("A", !!checked)}
                    className="mt-1"
                  />
                  <div className="relative flex-1">
                    <Input
                      value={choiceA}
                      onChange={(e) => setChoiceA(e.target.value)}
                      placeholder="Choice A"
                      className="w-full h-[37px] bg-white border border-[#E4E4E4] rounded-[5.732px] px-5 py-2 text-[14px] font-medium placeholder:text-[#9F9F9F] focus:ring-0 focus:ring-offset-0"
                    />
                    <Link2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9F9F9F]" />
                  </div>
                </div>

                {/* Choice B */}
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={correctAnswers.includes("B")}
                    onCheckedChange={(checked) => handleCorrectAnswerChange("B", !!checked)}
                    className="mt-1"
                  />
                  <div className="relative flex-1">
                    <Input
                      value={choiceB}
                      onChange={(e) => setChoiceB(e.target.value)}
                      placeholder="Choice B"
                      className="w-full h-[37px] bg-white border border-[#E4E4E4] rounded-[5.732px] px-5 py-2 text-[14px] font-medium placeholder:text-[#9F9F9F] focus:ring-0 focus:ring-offset-0"
                    />
                    <Link2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9F9F9F]" />
                  </div>
                </div>

                {/* Choice C */}
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={correctAnswers.includes("C")}
                    onCheckedChange={(checked) => handleCorrectAnswerChange("C", !!checked)}
                    className="mt-1"
                  />
                  <div className="relative flex-1">
                    <Input
                      value={choiceC}
                      onChange={(e) => setChoiceC(e.target.value)}
                      placeholder="Choice C"
                      className="w-full h-[37px] bg-white border border-[#E4E4E4] rounded-[5.732px] px-5 py-2 text-[14px] font-medium placeholder:text-[#9F9F9F] focus:ring-0 focus:ring-offset-0"
                    />
                    <Link2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9F9F9F]" />
                  </div>
                </div>

                {/* Choice D */}
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={correctAnswers.includes("D")}
                    onCheckedChange={(checked) => handleCorrectAnswerChange("D", !!checked)}
                    className="mt-1"
                  />
                  <div className="relative flex-1">
                    <Input
                      value={choiceD}
                      onChange={(e) => setChoiceD(e.target.value)}
                      placeholder="Choice D"
                      className="w-full h-[37px] bg-white border border-[#E4E4E4] rounded-[5.732px] px-5 py-2 text-[14px] font-medium placeholder:text-[#9F9F9F] focus:ring-0 focus:ring-offset-0"
                    />
                    <Link2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9F9F9F]" />
                  </div>
                </div>
              </div>
            </div>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex-shrink-0 flex justify-end gap-2 px-[30px] py-[20px] border-t border-gray-100">
            <Button
              onClick={handleCancel}
              variant="outline"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
            >
              Submit
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
