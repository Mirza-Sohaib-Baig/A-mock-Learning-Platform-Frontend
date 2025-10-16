"use client";

import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useCreateAssessment } from "@/hooks/use-rq-resilience-assessment";
import { getCoursesList } from "@/services/courses-api";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Plus,
  Shield,
  ToggleLeft,
  ToggleRight,
  Trash2,
} from "lucide-react";
import { useQueryState } from "nuqs";
import { useRef, useState } from "react";
import { toast } from "sonner";

// Define the tabs for RQ Resilience
const resilienceTabs = [
  {
    label: "Resilience Details",
    value: "resilience-details",
  },
  {
    label: "Questions",
    value: "questions",
  },
  {
    label: "Preview & Publish",
    value: "preview-publish",
  },
];

// Question types
const questionTypes = [
  { value: "likert-scale", label: "Likert Scale" },
  { value: "ranking", label: "Ranking" },
];

// Data structures
interface Question {
  id: string;
  type: string;
  text: string;
  options?: string[];
  required: boolean;
}

interface Section {
  id: string;
  title: string;
  questions: Question[];
  required: boolean;
}

interface FormData {
  assessmentTitle: string;
  description: string;
  instructions: string;
  courseId: string;
  sections: Section[];
}

interface CreatedAssessment {
  assessmentId: string;
  title: string;
  courseId: string;
}

export default function RQResilience() {
  const [activeTab, setActiveTab] = useQueryState("tab", {
    defaultValue: "resilience-details",
  });

  const [formData, setFormData] = useState<FormData>({
    assessmentTitle: "",
    description: "",
    instructions: "",
    courseId: "",
    sections: [],
  });

  // Store the created assessment ID
  const [createdAssessment, setCreatedAssessment] =
    useState<CreatedAssessment | null>(null);

  // Fetch courses for the dropdown
  const { data: courses, isLoading: isLoadingCourses } = useQuery({
    queryKey: ["courses-list"],
    queryFn: getCoursesList,
  });

  // Create assessment mutation
  const createAssessmentMutation = useCreateAssessment();

  // Dialog states
  const [isCreateSectionOpen, setIsCreateSectionOpen] = useState(false);
  const [isCreateQuestionOpen, setIsCreateQuestionOpen] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    null
  );

  // New question form state
  const [newQuestion, setNewQuestion] = useState({
    type: "likert-scale",
    text: "",
    options: [
      "Strongly Disagree",
      "Disagree",
      "Neutral",
      "Agree",
      "Strongly Agree",
    ],
    required: true,
  });

  // Ranking question options state
  const [rankingOptions, setRankingOptions] = useState(["", "", "", ""]);

  const formRef = useRef<{ submit: () => void } | null>(null);

  // Tab navigation logic
  const currentTabIndex = resilienceTabs.findIndex(
    (tab) => tab.value === activeTab
  );
  const isLastTab = currentTabIndex === resilienceTabs.length - 1;

  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

  const handleNext = () => {
    const currentIndex = resilienceTabs.findIndex(
      (tab) => tab.value === activeTab
    );
    if (currentIndex < resilienceTabs.length - 1) {
      setActiveTab(resilienceTabs[currentIndex + 1].value);
    }
  };

  const handleBack = () => {
    const currentIndex = resilienceTabs.findIndex(
      (tab) => tab.value === activeTab
    );
    if (currentIndex > 0) {
      setActiveTab(resilienceTabs[currentIndex - 1].value);
    }
  };

  const handleFormSubmit = async () => {
    // If we're on the first tab (resilience-details), create the assessment
    if (activeTab === "resilience-details") {
      if (!formData.assessmentTitle.trim()) {
        toast.error("Assessment title is required");
        return;
      }

      if (!formData.courseId) {
        toast.error("Please select a course");
        return;
      }

      try {
        const result = await createAssessmentMutation.mutateAsync({
          title: formData.assessmentTitle,
          description: formData.description || undefined,
          instructions: formData.instructions || undefined,
          courseId: formData.courseId,
        });

        // Store the created assessment info
        setCreatedAssessment({
          assessmentId: result.assessmentId,
          title: result.title,
          courseId: result.courseId,
        });

        // Move to next tab
        handleNext();
      } catch (error) {
        // Error is handled in the mutation hook
        console.error("Failed to create assessment:", error);
      }
    } else {
      // For other tabs, just move to next
      handleNext();
    }
  };

  // Section management functions
  const createSection = () => {
    if (!newSectionTitle.trim()) return;

    const newSection: Section = {
      id: Date.now().toString(),
      title: newSectionTitle,
      questions: [],
      required: false,
    };

    setFormData((prev) => ({
      ...prev,
      sections: [...prev.sections, newSection],
    }));

    setNewSectionTitle("");
    setIsCreateSectionOpen(false);
  };

  const deleteSection = (sectionId: string) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.filter((section) => section.id !== sectionId),
    }));
  };

  const moveSectionUp = (sectionId: string) => {
    setFormData((prev) => {
      const index = prev.sections.findIndex((s) => s.id === sectionId);
      if (index <= 0) return prev; // Already at top or not found

      const newSections = [...prev.sections];
      [newSections[index - 1], newSections[index]] = [
        newSections[index],
        newSections[index - 1],
      ];

      return {
        ...prev,
        sections: newSections,
      };
    });
  };

  const moveSectionDown = (sectionId: string) => {
    setFormData((prev) => {
      const index = prev.sections.findIndex((s) => s.id === sectionId);
      if (index === -1 || index >= prev.sections.length - 1) return prev; // Already at bottom or not found

      const newSections = [...prev.sections];
      [newSections[index], newSections[index + 1]] = [
        newSections[index + 1],
        newSections[index],
      ];

      return {
        ...prev,
        sections: newSections,
      };
    });
  };

  const toggleSectionRequired = (sectionId: string) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((section) =>
        section.id === sectionId
          ? { ...section, required: !section.required }
          : section
      ),
    }));
  };

  // Question management functions
  const createQuestion = () => {
    if (!selectedSectionId) return;

    // Validate based on question type
    if (newQuestion.type === "ranking") {
      const filledOptions = rankingOptions.filter((opt) => opt.trim() !== "");
      if (filledOptions.length < 2) {
        alert("Please add at least 2 options for ranking question");
        return;
      }
    } else {
      if (!newQuestion.text.trim()) return;
    }

    const question: Question = {
      id: Date.now().toString(),
      type: newQuestion.type,
      text:
        newQuestion.type === "ranking" ? "Ranking Question" : newQuestion.text,
      options:
        newQuestion.type === "ranking"
          ? rankingOptions.filter((opt) => opt.trim() !== "")
          : newQuestion.options,
      required: newQuestion.required,
    };

    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((section) =>
        section.id === selectedSectionId
          ? { ...section, questions: [...section.questions, question] }
          : section
      ),
    }));

    // Reset form
    setNewQuestion({
      type: "likert-scale",
      text: "",
      options: [
        "Strongly Disagree",
        "Disagree",
        "Neutral",
        "Agree",
        "Strongly Agree",
      ],
      required: true,
    });
    setRankingOptions(["", "", "", ""]);
    setIsCreateQuestionOpen(false);
  };

  const deleteQuestion = (sectionId: string, questionId: string) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              questions: section.questions.filter((q) => q.id !== questionId),
            }
          : section
      ),
    }));
  };

  return (
    <div className="relative h-screen">
      <Header>
        <div>
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-blue-600" />
            <h1 className="font-semibold text-lg">RQ Resilience</h1>
          </div>
        </div>
      </Header>

      <div className="px-6 py-4">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <div className="flex items-center justify-between mb-4">
            <TabsList className="h-10 rounded">
              {resilienceTabs.map((tab, index) => {
                // Determine if tab should be disabled based on validation
                let isDisabled = false;

                if (index > currentTabIndex + 1) {
                  // Can't skip more than one step ahead
                  isDisabled = true;
                }

                return (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className={`text-xs rounded h-8 min-w-30 px-6 ${
                      index <= currentTabIndex ? "text-blue-600" : ""
                    }`}
                    disabled={isDisabled}
                  >
                    {tab.label}
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {/* Add Section Button - only show on Questions tab */}
            {activeTab === "questions" && (
              <Dialog
                open={isCreateSectionOpen}
                onOpenChange={setIsCreateSectionOpen}
              >
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Section
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create Section</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="sectionTitle">Section Title</Label>
                      <Input
                        id="sectionTitle"
                        value={newSectionTitle}
                        onChange={(e) => setNewSectionTitle(e.target.value)}
                        placeholder="Enter section name"
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="outline"
                        onClick={() => setIsCreateSectionOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={createSection}
                        disabled={!newSectionTitle.trim()}
                      >
                        Proceed
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>

          <TabsContent value="resilience-details" className="h-full max-w-5xl">
            <div className="space-y-12">
              {/* Large spacing between tabs and form fields */}
              <div className="pt-8">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="assessmentTitle">
                      Assessment Title <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="assessmentTitle"
                      value={formData.assessmentTitle}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          assessmentTitle: e.target.value,
                        }))
                      }
                      placeholder="Enter assessment title"
                      disabled={!!createdAssessment}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="courseId">
                      Course <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.courseId}
                      onValueChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          courseId: value,
                        }))
                      }
                      disabled={isLoadingCourses || !!createdAssessment}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a course" />
                      </SelectTrigger>
                      <SelectContent>
                        {courses?.map((course) => (
                          <SelectItem
                            key={course.courseId}
                            value={course.courseId}
                          >
                            {course.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {isLoadingCourses && (
                      <p className="text-xs text-gray-500">
                        Loading courses...
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      placeholder="Enter assessment description"
                      rows={3}
                      disabled={!!createdAssessment}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="instructions">Instructions</Label>
                    <Textarea
                      id="instructions"
                      value={formData.instructions}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          instructions: e.target.value,
                        }))
                      }
                      placeholder="Enter assessment instructions"
                      rows={3}
                      disabled={!!createdAssessment}
                    />
                  </div>

                  {createdAssessment && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <p className="text-sm text-green-800">
                        ✓ Assessment created successfully! You can now add
                        sections and questions.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons - positioned much lower with large spacing */}
              <div className="flex justify-between items-center pt-16">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={currentTabIndex === 0}
                >
                  Back
                </Button>

                <Button
                  onClick={
                    isLastTab ? () => console.log("Publish") : handleFormSubmit
                  }
                  disabled={
                    !formData.assessmentTitle.trim() ||
                    !formData.courseId ||
                    createAssessmentMutation.isPending
                  }
                >
                  {createAssessmentMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {isLastTab ? "Publish" : "Next"}
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="questions" className="h-full w-full">
            <div className="space-y-12">
              <div className="pt-8">
                {/* Sections and Questions */}
                {formData.sections.length === 0 ? (
                  <div className="text-center py-12">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No sections created yet
                    </h3>
                    <p className="text-gray-500">
                      Create your first section to start adding questions.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-8">
                    {formData.sections.map((section, sectionIndex) => (
                      <div key={section.id} className="bg-white">
                        {/* Section Header */}
                        <div className="px-6 py-4 flex items-center justify-between border-b">
                          <h3 className="text-base font-semibold text-gray-900">
                            {section.title}
                          </h3>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedSectionId(section.id);
                                setIsCreateQuestionOpen(true);
                              }}
                            >
                              <Plus className="mr-2 h-4 w-4" />
                              Add Question
                            </Button>

                            {/* Section Controls */}
                            <div className="flex items-center gap-1 pl-2 border-l border-gray-300">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => deleteSection(section.id)}
                                className="h-8 w-8"
                              >
                                <Trash2 className="h-4 w-4 text-gray-600" />
                              </Button>
                              <Button
                                variant="default"
                                size="icon"
                                onClick={() => moveSectionUp(section.id)}
                                disabled={sectionIndex === 0}
                                className="h-8 w-8 bg-blue-600 hover:bg-blue-700"
                              >
                                <ArrowUp className="h-4 w-4 text-white" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => moveSectionDown(section.id)}
                                disabled={
                                  sectionIndex === formData.sections.length - 1
                                }
                                className="h-8 w-8 bg-gray-100 hover:bg-gray-200"
                              >
                                <ArrowDown className="h-4 w-4 text-gray-600" />
                              </Button>
                              <div className="border-l border-gray-300 h-6 mx-1"></div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  toggleSectionRequired(section.id)
                                }
                                className="h-8 px-3"
                              >
                                <span className="text-xs text-gray-600 mr-1">
                                  Required
                                </span>
                                {section.required ? (
                                  <ToggleRight className="h-5 w-5 text-blue-600" />
                                ) : (
                                  <ToggleLeft className="h-5 w-5 text-gray-400" />
                                )}
                              </Button>
                            </div>
                          </div>
                        </div>

                        {/* Questions */}
                        <div className="px-6 py-6">
                          {section.questions.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                              No questions in this section yet.
                            </div>
                          ) : (
                            <div className="space-y-4">
                              {section.questions.map((question, index) => (
                                <div key={question.id}>
                                  {/* Question Content - Likert Scale */}
                                  {question.type === "likert-scale" && (
                                    <div className="space-y-2 min-w-[1100px]">
                                      {/* Row 1: Question number/badge aligned with Likert labels, plus delete button */}
                                      <div className="flex items-center gap-6">
                                        <div className="flex items-center gap-2 w-[180px] flex-shrink-0">
                                          <span className="text-sm font-medium text-gray-700">
                                            Question{" "}
                                            {index + 1 < 10
                                              ? `0${index + 1}`
                                              : index + 1}
                                          </span>
                                          <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                                            {
                                              questionTypes.find(
                                                (t) => t.value === question.type
                                              )?.label
                                            }
                                          </span>
                                        </div>
                                        <div className="flex items-center justify-around flex-1">
                                          {question.options?.map(
                                            (option, optIndex) => (
                                              <span
                                                key={optIndex}
                                                className="text-xs font-medium text-gray-600 text-center w-[140px]"
                                              >
                                                {option}
                                              </span>
                                            )
                                          )}
                                        </div>
                                        <div className="flex items-center gap-1 w-[180px] justify-end flex-shrink-0">
                                          <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() =>
                                              deleteQuestion(
                                                section.id,
                                                question.id
                                              )
                                            }
                                            className="h-8 w-8"
                                          >
                                            <Trash2 className="h-4 w-4 text-gray-600" />
                                          </Button>
                                        </div>
                                      </div>

                                      {/* Row 2: Question text aligned with radio buttons */}
                                      <div className="flex items-center gap-6 bg-gray-50 py-3 px-4 rounded-lg">
                                        <div className="w-[180px] flex-shrink-0">
                                          <p className="text-sm text-gray-900">
                                            {question.text}
                                          </p>
                                        </div>
                                        <div className="flex items-center justify-around flex-1">
                                          {question.options?.map(
                                            (_, optIndex) => (
                                              <div
                                                key={optIndex}
                                                className="flex justify-center w-[140px]"
                                              >
                                                <input
                                                  type="radio"
                                                  name={`question-${question.id}`}
                                                  disabled
                                                  className="w-5 h-5"
                                                />
                                              </div>
                                            )
                                          )}
                                        </div>
                                        <div className="w-[180px] flex-shrink-0"></div>
                                      </div>
                                    </div>
                                  )}

                                  {/* Question Content - Ranking */}
                                  {question.type === "ranking" && (
                                    <div className="space-y-3">
                                      {/* Question Header */}
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                          <span className="text-sm font-medium text-gray-700">
                                            Question{" "}
                                            {index + 1 < 10
                                              ? `0${index + 1}`
                                              : index + 1}
                                          </span>
                                          <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                                            {
                                              questionTypes.find(
                                                (t) => t.value === question.type
                                              )?.label
                                            }
                                          </span>
                                        </div>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          onClick={() =>
                                            deleteQuestion(
                                              section.id,
                                              question.id
                                            )
                                          }
                                          className="h-8 w-8"
                                        >
                                          <Trash2 className="h-4 w-4 text-gray-600" />
                                        </Button>
                                      </div>

                                      {/* Ranking Options */}
                                      <div className="space-y-2">
                                        {question.options?.map(
                                          (option, optIndex) => (
                                            <div
                                              key={optIndex}
                                              className="flex items-center gap-3 bg-gray-50 py-2 px-4 rounded"
                                            >
                                              <span className="text-sm font-medium text-gray-700">
                                                {optIndex + 1}.
                                              </span>
                                              <span className="text-sm text-gray-900 flex-1">
                                                {option}
                                              </span>
                                              <div className="flex gap-1">
                                                <Button
                                                  variant="ghost"
                                                  size="icon"
                                                  className="h-6 w-6"
                                                  disabled
                                                >
                                                  <ArrowUp className="h-3 w-3 text-gray-400" />
                                                </Button>
                                                <Button
                                                  variant="ghost"
                                                  size="icon"
                                                  className="h-6 w-6"
                                                  disabled
                                                >
                                                  <ArrowDown className="h-3 w-3 text-gray-400" />
                                                </Button>
                                              </div>
                                            </div>
                                          )
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Create Question Dialog */}
                <Dialog
                  open={isCreateQuestionOpen}
                  onOpenChange={setIsCreateQuestionOpen}
                >
                  <DialogContent
                    className="!max-w-none w-[1200px]"
                    style={{ maxWidth: "1200px" }}
                  >
                    <DialogHeader>
                      <DialogTitle>Create New RQ Resilience</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-6 p-2">
                      <div className="space-y-2">
                        <Label htmlFor="questionType">Question Type</Label>
                        <Select
                          value={newQuestion.type}
                          onValueChange={(value) =>
                            setNewQuestion((prev) => ({ ...prev, type: value }))
                          }
                        >
                          <SelectTrigger className="max-w-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {questionTypes.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {newQuestion.type === "likert-scale" ? (
                        <div className="space-y-2">
                          <div className="grid grid-cols-[300px_1fr] gap-8 items-center">
                            <Label htmlFor="questionText">Question</Label>
                            <div className="flex justify-around items-center">
                              <span className="text-sm font-medium">
                                Strongly Disagree
                              </span>
                              <span className="text-sm font-medium">
                                Disagree
                              </span>
                              <span className="text-sm font-medium">
                                Neutral
                              </span>
                              <span className="text-sm font-medium">Agree</span>
                              <span className="text-sm font-medium">
                                Strongly Agree
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-[300px_1fr] gap-8 items-center bg-gray-50 p-4 rounded-lg">
                            <Input
                              id="questionText"
                              value={newQuestion.text}
                              onChange={(e) =>
                                setNewQuestion((prev) => ({
                                  ...prev,
                                  text: e.target.value,
                                }))
                              }
                              placeholder="Enter Question"
                              className="bg-white"
                            />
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
                      ) : newQuestion.type === "ranking" ? (
                        <div className="space-y-4">
                          <Label>Question</Label>

                          <div className="space-y-3">
                            {rankingOptions.map((option, index) => (
                              <div
                                key={index}
                                className="flex items-center gap-3"
                              >
                                <div className="relative flex-1">
                                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-700">
                                    {index + 1}.
                                  </span>
                                  <Input
                                    value={option}
                                    onChange={(e) => {
                                      const newOptions = [...rankingOptions];
                                      newOptions[index] = e.target.value;
                                      setRankingOptions(newOptions);
                                    }}
                                    placeholder={`Option ${index + 1}`}
                                    className="pl-8"
                                  />
                                </div>
                                <div className="flex gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    disabled={index === 0}
                                    onClick={() => {
                                      if (index > 0) {
                                        const newOptions = [...rankingOptions];
                                        [
                                          newOptions[index - 1],
                                          newOptions[index],
                                        ] = [
                                          newOptions[index],
                                          newOptions[index - 1],
                                        ];
                                        setRankingOptions(newOptions);
                                      }
                                    }}
                                  >
                                    <ArrowUp className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    disabled={
                                      index === rankingOptions.length - 1
                                    }
                                    onClick={() => {
                                      if (index < rankingOptions.length - 1) {
                                        const newOptions = [...rankingOptions];
                                        [
                                          newOptions[index],
                                          newOptions[index + 1],
                                        ] = [
                                          newOptions[index + 1],
                                          newOptions[index],
                                        ];
                                        setRankingOptions(newOptions);
                                      }
                                    }}
                                  >
                                    <ArrowDown className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Label htmlFor="questionText">Question</Label>
                          <Input
                            id="questionText"
                            value={newQuestion.text}
                            onChange={(e) =>
                              setNewQuestion((prev) => ({
                                ...prev,
                                text: e.target.value,
                              }))
                            }
                            placeholder="Enter Question"
                          />
                        </div>
                      )}

                      <div className="flex justify-end space-x-2">
                        <Button
                          variant="outline"
                          onClick={() => setIsCreateQuestionOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={createQuestion}
                          disabled={
                            newQuestion.type === "ranking"
                              ? rankingOptions.filter(
                                  (opt) => opt.trim() !== ""
                                ).length < 2
                              : !newQuestion.text.trim()
                          }
                        >
                          Submit
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center pt-16">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={currentTabIndex === 0}
                >
                  Back
                </Button>

                <Button
                  onClick={
                    isLastTab ? () => console.log("Publish") : handleFormSubmit
                  }
                  disabled={!formData.assessmentTitle.trim()}
                >
                  {isLastTab ? "Publish" : "Next"}
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="preview-publish" className="h-full w-full">
            <div className="space-y-12">
              <div className="pt-8">
                {/* Assessment Info */}
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    {formData.assessmentTitle || "Untitled Assessment"}
                  </h2>
                  {formData.description && (
                    <p className="text-gray-600 mb-2">{formData.description}</p>
                  )}
                  {formData.instructions && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                      <h3 className="text-sm font-semibold text-blue-900 mb-1">
                        Instructions
                      </h3>
                      <p className="text-sm text-blue-800">
                        {formData.instructions}
                      </p>
                    </div>
                  )}
                </div>

                {/* Sections Preview */}
                {formData.sections.length === 0 ? (
                  <div className="text-center py-12">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No sections created yet
                    </h3>
                    <p className="text-gray-500">
                      Go back to the Questions tab to create sections and
                      questions.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-8">
                    {formData.sections.map((section, sectionIndex) => (
                      <div key={section.id} className="bg-white">
                        {/* Section Header */}
                        <div className="px-6 py-4 flex items-center justify-between border-b">
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-semibold text-gray-900">
                              {section.title}
                            </h3>
                            {section.required && (
                              <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded">
                                Required
                              </span>
                            )}
                          </div>
                          <span className="text-sm text-gray-500">
                            {section.questions.length}{" "}
                            {section.questions.length === 1
                              ? "question"
                              : "questions"}
                          </span>
                        </div>

                        {/* Questions */}
                        <div className="px-6 py-6">
                          {section.questions.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                              No questions in this section yet.
                            </div>
                          ) : (
                            <div className="space-y-6">
                              {section.questions.map((question, qIndex) => (
                                <div key={question.id}>
                                  {/* Likert Scale Question */}
                                  {question.type === "likert-scale" && (
                                    <div className="space-y-2">
                                      {/* Question Header */}
                                      <div className="flex items-center gap-6">
                                        <div className="flex items-center gap-2 w-[180px] flex-shrink-0">
                                          <span className="text-sm font-medium text-gray-700">
                                            Question{" "}
                                            {qIndex + 1 < 10
                                              ? `0${qIndex + 1}`
                                              : qIndex + 1}
                                          </span>
                                          <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                                            Likert Scale
                                          </span>
                                        </div>
                                        <div className="flex items-center justify-around flex-1">
                                          {question.options?.map(
                                            (option, optIndex) => (
                                              <span
                                                key={optIndex}
                                                className="text-xs font-medium text-gray-600 text-center w-[140px]"
                                              >
                                                {option}
                                              </span>
                                            )
                                          )}
                                        </div>
                                        <div className="w-[180px] flex-shrink-0"></div>
                                      </div>

                                      {/* Question Text and Radio Buttons */}
                                      <div className="flex items-center gap-6 bg-gray-50 py-3 px-4 rounded-lg">
                                        <div className="w-[180px] flex-shrink-0">
                                          <p className="text-sm text-gray-900">
                                            {question.text}
                                          </p>
                                        </div>
                                        <div className="flex items-center justify-around flex-1">
                                          {question.options?.map(
                                            (_, optIndex) => (
                                              <div
                                                key={optIndex}
                                                className="flex justify-center w-[140px]"
                                              >
                                                <input
                                                  type="radio"
                                                  name={`preview-question-${question.id}`}
                                                  disabled
                                                  className="w-5 h-5"
                                                />
                                              </div>
                                            )
                                          )}
                                        </div>
                                        <div className="w-[180px] flex-shrink-0"></div>
                                      </div>
                                    </div>
                                  )}

                                  {/* Ranking Question */}
                                  {question.type === "ranking" && (
                                    <div className="space-y-3">
                                      <div className="flex items-center gap-2 mb-2">
                                        <span className="text-sm font-medium text-gray-700">
                                          Question{" "}
                                          {qIndex + 1 < 10
                                            ? `0${qIndex + 1}`
                                            : qIndex + 1}
                                        </span>
                                        <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                                          Ranking
                                        </span>
                                      </div>

                                      <div className="space-y-2">
                                        {question.options?.map(
                                          (option, optIndex) => (
                                            <div
                                              key={optIndex}
                                              className="flex items-center gap-3 bg-gray-50 py-2 px-4 rounded"
                                            >
                                              <span className="text-sm font-medium text-gray-700">
                                                {optIndex + 1}.
                                              </span>
                                              <span className="text-sm text-gray-900 flex-1">
                                                {option}
                                              </span>
                                            </div>
                                          )
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center pt-16">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={currentTabIndex === 0}
                >
                  Back
                </Button>

                <Button
                  onClick={
                    isLastTab ? () => console.log("Publish") : handleFormSubmit
                  }
                  disabled={!formData.assessmentTitle.trim()}
                >
                  {isLastTab ? "Publish" : "Next"}
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
