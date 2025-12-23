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
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  useAssessment,
  useCreateAssessment,
  useCreateQuestion,
  useCreateSection,
  useDeleteQuestion,
  useDeleteSection,
  usePublishAssessment,
  useReorderSections,
  useUpdateAssessment,
  useUpdateSection,
} from "@/hooks/use-rq-resilience-assessment";
import { RQQuestionType } from "@/types/rq-resilience";
import {
  ArrowDown,
  ArrowUp,
  CircleChevronLeft,
  Loader2,
  Plus,
  Shield,
  Trash2,
} from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useQueryState } from "nuqs";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { isSuperadminFromWhoami } from "@/lib/whoami-permissions";
import { useAllOrganizations } from "@/hooks/use-organizations";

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
  { value: "rating", label: "Rating" },
  { value: "text", label: "Text" },
  { value: "single-choice", label: "Single Choice" },
  { value: "multiple-choice", label: "Multiple Choice" },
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
  sections: Section[];
}

interface CreatedAssessment {
  assessmentId: string;
  title: string;
}

export default function RQResilience() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  // Check for assessmentId in both URL params and query params
  const assessmentIdFromParams = params.assessmentId as string;
  const assessmentIdFromQuery = searchParams.get("assessmentId");
  const assessmentId = assessmentIdFromParams || assessmentIdFromQuery;

  const isEditMode = !!assessmentId;

  const [activeTab, setActiveTab] = useQueryState("tab", {
    defaultValue: "resilience-details",
  });

  const [formData, setFormData] = useState<FormData>({
    assessmentTitle: "",
    description: "",
    instructions: "",
    sections: [],
  });
  
  // Super admin detection
  const { whoamiUser } = useAuth();
  const isSuperAdmin = isSuperadminFromWhoami(whoamiUser);
  
  // Fetch organizations only if super admin
  const { data: organizationsList, isLoading: organizationsLoading } = useAllOrganizations(isSuperAdmin);
  
  // State for selected organization
  const [selectedOrganizationId, setSelectedOrganizationId] = useState<string>("");

  // Store the created assessment ID
  const [createdAssessment, setCreatedAssessment] =
    useState<CreatedAssessment | null>(null);

  // On mount, handle both create and edit modes
  useEffect(() => {
    if (isEditMode) {
      // Edit mode: use the assessmentId from URL
      setCreatedAssessment({
        assessmentId,
        title: "", // Will be populated from API
      });
    } else {
      // Create mode: check localStorage for existing assessment
      const storedAssessmentId = localStorage.getItem(
        "rq_current_assessment_id"
      );
      const storedTitle = localStorage.getItem("rq_current_assessment_title");
      // Only restore if all values exist and are not "undefined" string
      if (
        storedAssessmentId &&
        storedAssessmentId !== "undefined" &&
        storedTitle &&
        storedTitle !== "undefined"
      ) {
        setCreatedAssessment({
          assessmentId: storedAssessmentId,
          title: storedTitle,
        });
        setFormData((prev) => ({
          ...prev,
          assessmentTitle: storedTitle,
        }));
      } else {
        // Clean up any invalid data
        localStorage.removeItem("rq_current_assessment_id");
        localStorage.removeItem("rq_current_assessment_title");
      }
    }
  }, [isEditMode, assessmentId]);

  // Create/Update assessment mutations
  const createAssessmentMutation = useCreateAssessment();
  const updateAssessmentMutation = useUpdateAssessment();

  // Fetch full assessment data (with sections and questions) when assessmentId is available
  const { data: assessmentData, isLoading: isLoadingAssessment } =
    useAssessment(createdAssessment?.assessmentId);

  // When assessment data is loaded, update form data with description and instructions
  useEffect(() => {
    if (assessmentData) {
      setFormData((prev) => {
        // Only update if we don't have values yet or if they're empty
        const needsUpdate = !prev.description || !prev.instructions;
        if (needsUpdate) {
          return {
            ...prev,
            assessmentTitle: prev.assessmentTitle || assessmentData.title || "",
            description: prev.description || assessmentData.description || "",
            instructions:
              prev.instructions || assessmentData.instructions || "",
          };
        }
        return prev;
      });
    }
  }, [assessmentData]);

  // Section and Question mutations
  const createSectionMutation = useCreateSection();
  const deleteSectionMutation = useDeleteSection();
  const reorderSectionsMutation = useReorderSections();
  const updateSectionMutation = useUpdateSection();
  const createQuestionMutation = useCreateQuestion();
  const deleteQuestionMutation = useDeleteQuestion();
  const publishAssessmentMutation = usePublishAssessment();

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

  // Rating question labels state
  const [ratingLabels, setRatingLabels] = useState({
    min: "",
    mid: "",
    max: "",
  });

  // Single choice question options state
  const [singleChoiceOptions, setSingleChoiceOptions] = useState([
    "",
    "",
    "",
    "",
  ]);

  // Multiple choice question options state
  const [multipleChoiceOptions, setMultipleChoiceOptions] = useState([
    "",
    "",
    "",
    "",
  ]);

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
    // If we're on the first tab (resilience-details), create or update the assessment
    if (activeTab === "resilience-details") {
      if (!formData.assessmentTitle.trim()) {
        toast.error("Assessment title is required");
        return;
      }

      try {
        if (isEditMode) {
          // Update existing assessment
          await updateAssessmentMutation.mutateAsync({
            assessmentId,
            data: {
              title: formData.assessmentTitle,
              description: formData.description || undefined,
              instructions: formData.instructions || undefined,
            },
          });
        } else {
          // Create new assessment
          const result = await createAssessmentMutation.mutateAsync({
            title: formData.assessmentTitle,
            description: formData.description || undefined,
            instructions: formData.instructions || undefined,
            // Only include organizationId for super admin
            ...(isSuperAdmin && selectedOrganizationId && { organizationId: selectedOrganizationId }),
          });

          // Store the created assessment info in state
          const assessmentInfo = {
            assessmentId: result.assessmentId,
            title: result.title,
          };
          setCreatedAssessment(assessmentInfo);

          // Persist to localStorage
          localStorage.setItem("rq_current_assessment_id", result.assessmentId);
          localStorage.setItem("rq_current_assessment_title", result.title);
        }

        // Move to next tab
        handleNext();
      } catch (error) {
        // Error is handled in the mutation hook
        console.error(
          `Failed to ${isEditMode ? "update" : "create"} assessment:`,
          error
        );
      }
    } else {
      // For other tabs, just move to next
      handleNext();
    }
  };

  // Section management functions
  const createSection = async () => {
    if (!newSectionTitle.trim()) {
      toast.error("Section title is required");
      return;
    }

    if (!createdAssessment?.assessmentId) {
      toast.error("Please create an assessment first");
      return;
    }

    try {
      // Calculate the order based on existing sections
      const order = (assessmentData?.sections?.length || 0) + 1;

      await createSectionMutation.mutateAsync({
        assessmentId: createdAssessment.assessmentId,
        data: {
          title: newSectionTitle,
          order,
        },
      });

      setNewSectionTitle("");
      setIsCreateSectionOpen(false);
    } catch (error) {
      console.error("Failed to create section:", error);
    }
  };

  const deleteSection = async (sectionId: string) => {
    if (!createdAssessment?.assessmentId) {
      toast.error("No assessment found");
      return;
    }

    try {
      await deleteSectionMutation.mutateAsync({
        sectionId,
        assessmentId: createdAssessment.assessmentId,
      });
    } catch (error) {
      console.error("Failed to delete section:", error);
    }
  };

  // Section reordering functions
  const moveSectionUp = async (sectionId: string) => {
    if (!assessmentData?.sections || !createdAssessment?.assessmentId) {
      toast.error("No assessment or sections found");
      return;
    }

    const sections = [...assessmentData.sections].sort(
      (a, b) => a.order - b.order
    );
    const currentIndex = sections.findIndex((s) => s.sectionId === sectionId);

    if (currentIndex <= 0) {
      toast.info("Section is already at the top");
      return;
    }

    // Swap with the section above
    const newSections = [...sections];
    [newSections[currentIndex - 1], newSections[currentIndex]] = [
      newSections[currentIndex],
      newSections[currentIndex - 1],
    ];

    // Update orders
    const sectionOrders = newSections.map((section, index) => ({
      sectionId: section.sectionId,
      order: index + 1,
    }));

    try {
      await reorderSectionsMutation.mutateAsync({
        assessmentId: createdAssessment.assessmentId,
        sectionOrders,
      });
    } catch (error) {
      console.error("Failed to reorder sections:", error);
    }
  };

  const moveSectionDown = async (sectionId: string) => {
    if (!assessmentData?.sections || !createdAssessment?.assessmentId) {
      toast.error("No assessment or sections found");
      return;
    }

    const sections = [...assessmentData.sections].sort(
      (a, b) => a.order - b.order
    );
    const currentIndex = sections.findIndex((s) => s.sectionId === sectionId);

    if (currentIndex >= sections.length - 1) {
      toast.info("Section is already at the bottom");
      return;
    }

    // Swap with the section below
    const newSections = [...sections];
    [newSections[currentIndex], newSections[currentIndex + 1]] = [
      newSections[currentIndex + 1],
      newSections[currentIndex],
    ];

    // Update orders
    const sectionOrders = newSections.map((section, index) => ({
      sectionId: section.sectionId,
      order: index + 1,
    }));

    try {
      await reorderSectionsMutation.mutateAsync({
        assessmentId: createdAssessment.assessmentId,
        sectionOrders,
      });
    } catch (error) {
      console.error("Failed to reorder sections:", error);
    }
  };

  const toggleSectionRequired = async (sectionId: string) => {
    if (!createdAssessment?.assessmentId) {
      toast.error("No assessment found");
      return;
    }

    // Find the current section to get its current isRequired state
    const currentSection = assessmentData?.sections?.find(
      (s) => s.sectionId === sectionId
    );

    if (!currentSection) {
      toast.error("Section not found");
      return;
    }

    // Toggle the isRequired state
    const newIsRequired = !currentSection.isRequired;

    try {
      await updateSectionMutation.mutateAsync({
        sectionId,
        assessmentId: createdAssessment.assessmentId,
        data: {
          isRequired: newIsRequired,
        },
      });
    } catch (error) {
      console.error("Failed to toggle section required status:", error);
    }
  };

  // Question management functions
  const createQuestion = async () => {
    if (!selectedSectionId) {
      toast.error("No section selected");
      return;
    }

    if (!createdAssessment?.assessmentId) {
      toast.error("No assessment found");
      return;
    }

    // Validate based on question type
    if (newQuestion.type === "ranking") {
      const filledOptions = rankingOptions.filter((opt) => opt.trim() !== "");
      if (filledOptions.length < 2) {
        toast.error("Please add at least 2 options for ranking question");
        return;
      }
    } else if (
      newQuestion.type === "likert-scale" ||
      newQuestion.type === "likert_scale"
    ) {
      if (!newQuestion.text.trim()) {
        toast.error("Question text is required");
        return;
      }
    } else if (newQuestion.type === "text") {
      if (!newQuestion.text.trim()) {
        toast.error("Question text is required");
        return;
      }
    } else if (newQuestion.type === "single-choice") {
      if (!newQuestion.text.trim()) {
        toast.error("Question text is required");
        return;
      }
      const filledOptions = singleChoiceOptions.filter(
        (opt) => opt.trim() !== ""
      );
      if (filledOptions.length < 2) {
        toast.error("Please add at least 2 options for single choice question");
        return;
      }
    } else if (newQuestion.type === "multiple-choice") {
      if (!newQuestion.text.trim()) {
        toast.error("Question text is required");
        return;
      }
      const filledOptions = multipleChoiceOptions.filter(
        (opt) => opt.trim() !== ""
      );
      if (filledOptions.length < 2) {
        toast.error(
          "Please add at least 2 options for multiple choice question"
        );
        return;
      }
    }

    try {
      // Find the section to get the question count for ordering
      const section = assessmentData?.sections?.find(
        (s) => s.sectionId === selectedSectionId
      );
      const order = (section?.questions?.length || 0) + 1;

      // Map the question type to API format
      let questionType: RQQuestionType;
      if (newQuestion.type === "likert-scale") {
        questionType = "likert_scale";
      } else if (newQuestion.type === "ranking") {
        questionType = "ranking";
      } else if (newQuestion.type === "rating") {
        questionType = "rating";
      } else if (newQuestion.type === "text") {
        questionType = "short_text";
      } else if (newQuestion.type === "single-choice") {
        questionType = "single_choice";
      } else if (newQuestion.type === "multiple-choice") {
        questionType = "multiple_choice";
      } else {
        questionType = newQuestion.type as RQQuestionType;
      }

      // Prepare question data based on type
      let questionText = newQuestion.text;
      let options: any = undefined;

      if (questionType === "ranking") {
        questionText = "Rank these items by importance:";
        const filledOptions = rankingOptions.filter((opt) => opt.trim() !== "");
        options = {
          items: filledOptions.map((text, index) => ({
            id: `item${index + 1}`,
            text,
          })),
        };
      } else if (questionType === "likert_scale") {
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
      } else if (questionType === "rating") {
        // For rating questions, settings go at the top level, not in options
        options = undefined;
      } else if (questionType === "single_choice") {
        const filledOptions = singleChoiceOptions.filter(
          (opt) => opt.trim() !== ""
        );
        options = {
          choices: filledOptions.map((text, index) => ({
            id: `choice${index + 1}`,
            text,
          })),
        };
      } else if (questionType === "multiple_choice") {
        const filledOptions = multipleChoiceOptions.filter(
          (opt) => opt.trim() !== ""
        );
        options = {
          choices: filledOptions.map((text, index) => ({
            id: `choice${index + 1}`,
            text,
          })),
        };
      }

      // Prepare the data object
      const questionData: any = {
        questionText,
        questionType,
        order,
        isRequired: newQuestion.required,
      };

      // Add options for non-rating questions
      if (questionType !== "rating" && options) {
        questionData.options = options;
      }

      // Add settings for rating questions
      if (questionType === "rating") {
        questionData.settings = {
          min: 1,
          max: 10,
          step: 1,
          labels: {
            min: ratingLabels.min || "Strongly Disagree",
            middle: ratingLabels.mid || "Neither Agree or Disagree",
            max: ratingLabels.max || "Strongly Agree",
          },
          showNumbers: true,
          allowDecimals: false,
        };
      }

      await createQuestionMutation.mutateAsync({
        sectionId: selectedSectionId,
        assessmentId: createdAssessment.assessmentId,
        data: questionData,
      });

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
      setRatingLabels({ min: "", mid: "", max: "" });
      setSingleChoiceOptions(["", "", "", ""]);
      setMultipleChoiceOptions(["", "", "", ""]);
      setIsCreateQuestionOpen(false);
    } catch (error) {
      console.error("Failed to create question:", error);
    }
  };

  const deleteQuestion = async (questionId: string) => {
    if (!createdAssessment?.assessmentId) {
      toast.error("No assessment found");
      return;
    }

    try {
      await deleteQuestionMutation.mutateAsync({
        questionId,
        assessmentId: createdAssessment.assessmentId,
      });
    } catch (error) {
      console.error("Failed to delete question:", error);
    }
  };

  const handlePublish = async () => {
    if (!createdAssessment?.assessmentId) {
      toast.error("No assessment found to publish");
      return;
    }

    // Validate that there are sections and questions
    if (!assessmentData?.sections || assessmentData.sections.length === 0) {
      toast.error("Please add at least one section before publishing");
      return;
    }

    const hasQuestions = assessmentData.sections.some(
      (section) => section.questions && section.questions.length > 0
    );

    if (!hasQuestions) {
      toast.error("Please add at least one question before publishing");
      return;
    }

    try {
      await publishAssessmentMutation.mutateAsync(
        createdAssessment.assessmentId
      );

      // Clear localStorage after successful publish (only for create mode)
      if (!isEditMode) {
        localStorage.removeItem("rq_current_assessment_id");
        localStorage.removeItem("rq_current_assessment_title");
      }

      // Redirect to assessment list
      toast.success("Assessment published successfully!");
      router.push("/admin/rq-resilience");
    } catch (error) {
      console.error("Failed to publish assessment:", error);
    }
  };

  const handleStartNewAssessment = () => {
    // Clear localStorage
    localStorage.removeItem("rq_current_assessment_id");
    localStorage.removeItem("rq_current_assessment_title");
    localStorage.removeItem("rq_current_assessment_course");

    // Reset state
    setCreatedAssessment(null);
    setFormData({
      assessmentTitle: "",
      description: "",
      instructions: "",
      sections: [],
    });

    // Go back to first tab
    setActiveTab("resilience-details");

    toast.success("Ready to create a new assessment");
  };

  return (
    <div className="relative h-screen">
      <Header>
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/admin/rq-resilience")}
              className="text-gray-600 hover:text-gray-900"
            >
              <CircleChevronLeft className="h-4 w-4" />
            </Button>
            <h1 className="font-semibold text-lg">
              {isEditMode
                ? `Edit: ${assessmentData?.title || "Assessment"}`
                : "Resilience Readiness Index™"}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {!isEditMode &&
              createdAssessment &&
              activeTab === "resilience-details" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleStartNewAssessment}
                >
                  Start New Assessment
                </Button>
              )}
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
                  <Button disabled={!createdAssessment}>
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
                        disabled={
                          !newSectionTitle.trim() ||
                          createSectionMutation.isPending
                        }
                      >
                        {createSectionMutation.isPending && (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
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
                      disabled={!isEditMode && !!createdAssessment}
                    />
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
                      disabled={!isEditMode && !!createdAssessment}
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
                      disabled={!isEditMode && !!createdAssessment}
                    />
                  </div>
                  
                  {/* Organization Selection - Only for Super Admin */}
                  {isSuperAdmin && (
                    <div className="space-y-2">
                      <Label htmlFor="organizationId">Organization</Label>
                      <Select
                        value={selectedOrganizationId}
                        onValueChange={setSelectedOrganizationId}
                        disabled={organizationsLoading || (!isEditMode && !!createdAssessment)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder={organizationsLoading ? "Loading organizations..." : "Select Organization"} />
                        </SelectTrigger>
                        <SelectContent>
                          {organizationsLoading ? (
                            <SelectItem value="loading" disabled>
                              Loading organizations...
                            </SelectItem>
                          ) : !organizationsList || organizationsList.length === 0 ? (
                            <SelectItem value="no-orgs" disabled>
                              No organizations available
                            </SelectItem>
                          ) : (
                            organizationsList.map((org) => (
                              <SelectItem key={org.organizationId} value={org.organizationId}>
                                {org.name}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-gray-500">
                        Select the organization this assessment will be associated with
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
                    (isEditMode
                      ? updateAssessmentMutation.isPending
                      : createAssessmentMutation.isPending)
                  }
                >
                  {(isEditMode
                    ? updateAssessmentMutation.isPending
                    : createAssessmentMutation.isPending) && (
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
                {/* Warning if no assessment */}
                {!createdAssessment && !isLoadingAssessment && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                    <p className="text-sm text-yellow-800">
                      ⚠️ Please go back to <strong>Resilience Details</strong>{" "}
                      tab and create an assessment first.
                    </p>
                  </div>
                )}

                {/* Loading state */}
                {isLoadingAssessment && (
                  <div className="text-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600" />
                    <p className="text-gray-500 mt-4">Loading sections...</p>
                  </div>
                )}

                {/* Sections and Questions */}
                {!isLoadingAssessment &&
                  (!assessmentData?.sections ||
                    assessmentData.sections.length === 0) && (
                    <div className="text-center py-12">
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        No sections created yet
                      </h3>
                      <p className="text-gray-500">
                        Create your first section to start adding questions.
                      </p>
                    </div>
                  )}

                {!isLoadingAssessment &&
                  assessmentData?.sections &&
                  assessmentData.sections.length > 0 && (
                    <div className="space-y-8">
                      {assessmentData.sections
                        .sort((a, b) => a.order - b.order)
                        .map((section, sectionIndex) => (
                          <div key={section.sectionId} className="bg-white">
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
                                    setSelectedSectionId(section.sectionId);
                                    setIsCreateQuestionOpen(true);
                                  }}
                                  disabled={
                                    createQuestionMutation.isPending ||
                                    createSectionMutation.isPending
                                  }
                                >
                                  <Plus className="mr-2 h-4 w-4" />
                                  Add Question
                                </Button>

                                {/* Section Controls */}
                                <div className="flex items-center gap-1 pl-2 border-l border-gray-300">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() =>
                                      deleteSection(section.sectionId)
                                    }
                                    className="h-8 w-8"
                                    disabled={deleteSectionMutation.isPending}
                                  >
                                    <Trash2 className="h-4 w-4 text-gray-600" />
                                  </Button>
                                  <Button
                                    variant="default"
                                    size="icon"
                                    onClick={() =>
                                      moveSectionUp(section.sectionId)
                                    }
                                    disabled={
                                      sectionIndex === 0 ||
                                      reorderSectionsMutation.isPending
                                    }
                                    className="h-8 w-8 bg-blue-600 hover:bg-blue-700"
                                  >
                                    <ArrowUp className="h-4 w-4 text-white" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() =>
                                      moveSectionDown(section.sectionId)
                                    }
                                    disabled={
                                      sectionIndex ===
                                        assessmentData.sections!.length - 1 ||
                                      reorderSectionsMutation.isPending
                                    }
                                    className="h-8 w-8 bg-gray-100 hover:bg-gray-200"
                                  >
                                    <ArrowDown className="h-4 w-4 text-gray-600" />
                                  </Button>
                                  <div className="border-l border-gray-300 h-6 mx-1"></div>
                                  <div className="flex items-center gap-2 px-3">
                                    <span className="text-xs text-gray-600">
                                      {section.isRequired
                                        ? "Required"
                                        : "Optional"}
                                    </span>
                                    <Switch
                                      checked={section.isRequired}
                                      onCheckedChange={() =>
                                        toggleSectionRequired(section.sectionId)
                                      }
                                      disabled={updateSectionMutation.isPending}
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Questions */}
                            <div className="px-6 py-6">
                              {!section.questions ||
                              section.questions.length === 0 ? (
                                <div className="text-center py-8 text-gray-500">
                                  No questions in this section yet.
                                </div>
                              ) : (
                                <div className="space-y-4">
                                  {section.questions.map((question, index) => (
                                    <div key={question.questionId}>
                                      {/* Question Content - Likert Scale */}
                                      {question.questionType ===
                                        "likert_scale" && (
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
                                                Likert Scale
                                              </span>
                                            </div>
                                            <div className="flex items-center justify-around flex-1">
                                              {[
                                                "Strongly Disagree",
                                                "Disagree",
                                                "Neutral",
                                                "Agree",
                                                "Strongly Agree",
                                              ].map((label, optIndex) => (
                                                <span
                                                  key={optIndex}
                                                  className="text-xs font-medium text-gray-600 text-center w-[140px]"
                                                >
                                                  {label}
                                                </span>
                                              ))}
                                            </div>
                                            <div className="flex items-center gap-1 w-[180px] justify-end flex-shrink-0">
                                              <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() =>
                                                  deleteQuestion(
                                                    question.questionId
                                                  )
                                                }
                                                className="h-8 w-8"
                                                disabled={
                                                  deleteQuestionMutation.isPending
                                                }
                                              >
                                                <Trash2 className="h-4 w-4 text-gray-600" />
                                              </Button>
                                            </div>
                                          </div>

                                          {/* Row 2: Question text aligned with radio buttons */}
                                          <div className="flex items-center gap-6 bg-gray-50 py-3 px-4 rounded-lg">
                                            <div className="w-[180px] flex-shrink-0">
                                              <p className="text-sm text-gray-900">
                                                {question.questionText}
                                              </p>
                                            </div>
                                            <div className="flex items-center justify-around flex-1">
                                              {[1, 2, 3, 4, 5].map(
                                                (_, optIndex) => (
                                                  <div
                                                    key={optIndex}
                                                    className="flex justify-center w-[140px]"
                                                  >
                                                    <input
                                                      type="radio"
                                                      name={`question-${question.questionId}`}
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
                                      {question.questionType === "ranking" && (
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
                                                Ranking
                                              </span>
                                            </div>
                                            <Button
                                              variant="ghost"
                                              size="icon"
                                              onClick={() =>
                                                deleteQuestion(
                                                  question.questionId
                                                )
                                              }
                                              className="h-8 w-8"
                                              disabled={
                                                deleteQuestionMutation.isPending
                                              }
                                            >
                                              <Trash2 className="h-4 w-4 text-gray-600" />
                                            </Button>
                                          </div>

                                          {/* Ranking Options */}
                                          <div className="space-y-2">
                                            {question.options?.items?.map(
                                              (item: any, optIndex: number) => (
                                                <div
                                                  key={item.id}
                                                  className="flex items-center gap-3 bg-gray-50 py-2 px-4 rounded"
                                                >
                                                  <span className="text-sm font-medium text-gray-700">
                                                    {optIndex + 1}.
                                                  </span>
                                                  <span className="text-sm text-gray-900 flex-1">
                                                    {item.text}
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

                                      {/* Question Content - Rating */}
                                      {question.questionType === "rating" && (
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
                                                Rating
                                              </span>
                                            </div>
                                            <Button
                                              variant="ghost"
                                              size="icon"
                                              onClick={() =>
                                                deleteQuestion(
                                                  question.questionId
                                                )
                                              }
                                              className="h-8 w-8"
                                              disabled={
                                                deleteQuestionMutation.isPending
                                              }
                                            >
                                              <Trash2 className="h-4 w-4 text-gray-600" />
                                            </Button>
                                          </div>

                                          {/* Rating Question Display */}
                                          <div className="space-y-3">
                                            <div className="bg-gray-50 py-3 px-4 rounded-lg">
                                              <p className="text-sm text-gray-900 mb-3">
                                                {question.questionText}
                                              </p>

                                              {/* Rating Scale */}
                                              <div className="space-y-4">
                                                {/* Numbers Row - Segmented Control */}
                                                <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                                                  {Array.from(
                                                    { length: 10 },
                                                    (_, i) => (
                                                      <div
                                                        key={i + 1}
                                                        className="flex-1 h-10 border-r border-gray-300 last:border-r-0 bg-white flex items-center justify-center text-sm font-medium text-gray-700 hover:bg-gray-50"
                                                      >
                                                        {i + 1}
                                                      </div>
                                                    )
                                                  )}
                                                </div>

                                                {/* Labels Row - Aligned with 1, 5, 10 */}
                                                <div className="flex justify-between">
                                                  <span className="text-xs text-gray-600 w-8 text-center">
                                                    {question.settings?.labels
                                                      ?.min ||
                                                      "Strongly Disagree"}
                                                  </span>
                                                  <div className="w-8"></div>
                                                  <div className="w-8"></div>
                                                  <div className="w-8"></div>
                                                  <span className="text-xs text-gray-600 w-8 text-center">
                                                    {question.settings?.labels
                                                      ?.middle ||
                                                      "Neither Agree or Disagree"}
                                                  </span>
                                                  <div className="w-8"></div>
                                                  <div className="w-8"></div>
                                                  <div className="w-8"></div>
                                                  <div className="w-8"></div>
                                                  <span className="text-xs text-gray-600 w-8 text-center">
                                                    {question.settings?.labels
                                                      ?.max || "Strongly Agree"}
                                                  </span>
                                                </div>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      )}

                                      {/* Question Content - Text */}
                                      {question.questionType ===
                                        "short_text" && (
                                        <div className="space-y-3">
                                          <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                              <span className="text-sm font-medium text-gray-700">
                                                Question{" "}
                                                {index + 1 < 10
                                                  ? `0${index + 1}`
                                                  : index + 1}
                                              </span>
                                              <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                                                Text
                                              </span>
                                            </div>
                                            <Button
                                              variant="ghost"
                                              size="icon"
                                              onClick={() =>
                                                deleteQuestion(
                                                  question.questionId
                                                )
                                              }
                                              className="h-8 w-8"
                                              disabled={
                                                deleteQuestionMutation.isPending
                                              }
                                            >
                                              <Trash2 className="h-4 w-4 text-gray-600" />
                                            </Button>
                                          </div>
                                          <div className="bg-gray-50 py-3 px-4 rounded-lg">
                                            <p className="text-sm text-gray-900">
                                              {question.questionText}
                                            </p>
                                          </div>
                                        </div>
                                      )}

                                      {/* Question Content - Single Choice */}
                                      {question.questionType ===
                                        "single_choice" && (
                                        <div className="space-y-3">
                                          <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                              <span className="text-sm font-medium text-gray-700">
                                                Question{" "}
                                                {index + 1 < 10
                                                  ? `0${index + 1}`
                                                  : index + 1}
                                              </span>
                                              <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                                                Single Choice
                                              </span>
                                            </div>
                                            <Button
                                              variant="ghost"
                                              size="icon"
                                              onClick={() =>
                                                deleteQuestion(
                                                  question.questionId
                                                )
                                              }
                                              className="h-8 w-8"
                                              disabled={
                                                deleteQuestionMutation.isPending
                                              }
                                            >
                                              <Trash2 className="h-4 w-4 text-gray-600" />
                                            </Button>
                                          </div>
                                          <div className="bg-gray-50 py-3 px-4 rounded-lg space-y-3">
                                            <p className="text-sm text-gray-900">
                                              {question.questionText}
                                            </p>
                                            <div className="space-y-2">
                                              {question.options?.choices?.map(
                                                (
                                                  choice: any,
                                                  choiceIndex: number
                                                ) => (
                                                  <div
                                                    key={choice.id}
                                                    className="flex items-center gap-3"
                                                  >
                                                    <input
                                                      type="radio"
                                                      name={`question-${question.questionId}`}
                                                      disabled
                                                      className="w-4 h-4"
                                                    />
                                                    <span className="text-sm text-gray-700">
                                                      {String.fromCharCode(
                                                        65 + choiceIndex
                                                      )}
                                                      . {choice.text}
                                                    </span>
                                                  </div>
                                                )
                                              )}
                                            </div>
                                          </div>
                                        </div>
                                      )}

                                      {/* Question Content - Multiple Choice */}
                                      {question.questionType ===
                                        "multiple_choice" && (
                                        <div className="space-y-3">
                                          <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                              <span className="text-sm font-medium text-gray-700">
                                                Question{" "}
                                                {index + 1 < 10
                                                  ? `0${index + 1}`
                                                  : index + 1}
                                              </span>
                                              <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                                                Multiple Choice
                                              </span>
                                            </div>
                                            <Button
                                              variant="ghost"
                                              size="icon"
                                              onClick={() =>
                                                deleteQuestion(
                                                  question.questionId
                                                )
                                              }
                                              className="h-8 w-8"
                                              disabled={
                                                deleteQuestionMutation.isPending
                                              }
                                            >
                                              <Trash2 className="h-4 w-4 text-gray-600" />
                                            </Button>
                                          </div>
                                          <div className="bg-gray-50 py-3 px-4 rounded-lg space-y-3">
                                            <p className="text-sm text-gray-900">
                                              {question.questionText}
                                            </p>
                                            <div className="space-y-2">
                                              {question.options?.choices?.map(
                                                (
                                                  choice: any,
                                                  choiceIndex: number
                                                ) => (
                                                  <div
                                                    key={choice.id}
                                                    className="flex items-center gap-3"
                                                  >
                                                    <input
                                                      type="checkbox"
                                                      name={`question-${question.questionId}`}
                                                      disabled
                                                      className="w-4 h-4"
                                                    />
                                                    <span className="text-sm text-gray-700">
                                                      {String.fromCharCode(
                                                        65 + choiceIndex
                                                      )}
                                                      . {choice.text}
                                                    </span>
                                                  </div>
                                                )
                                              )}
                                            </div>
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
                      ) : newQuestion.type === "rating" ? (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="ratingQuestionText">Question</Label>
                            <Input
                              id="ratingQuestionText"
                              value={newQuestion.text}
                              onChange={(e) =>
                                setNewQuestion((prev) => ({
                                  ...prev,
                                  text: e.target.value,
                                }))
                              }
                              placeholder="Enter your rating question"
                            />
                          </div>

                          {/* Rating Scale with Perfect Alignment */}
                          <div className="space-y-4">
                            {/* Numbers Row - All 11 numbers evenly spaced */}
                            <div className="flex justify-between">
                              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(
                                (value) => (
                                  <div
                                    key={value}
                                    className="w-10 h-10 border border-gray-300 bg-white rounded flex items-center justify-center text-sm font-medium text-gray-700"
                                  >
                                    {value}
                                  </div>
                                )
                              )}
                            </div>

                            {/* Input Fields Row - Aligned with number groups */}
                            <div className="flex justify-between">
                              {/* First input field - aligned with numbers 0-4 */}
                              <div className="w-40">
                                <Input
                                  placeholder="Enter here"
                                  value={ratingLabels.min}
                                  onChange={(e) =>
                                    setRatingLabels((prev) => ({
                                      ...prev,
                                      min: e.target.value,
                                    }))
                                  }
                                  className="w-full h-12 text-center text-base"
                                />
                              </div>

                              {/* Second input field - aligned with number 5 */}
                              <div className="w-40">
                                <Input
                                  placeholder="Enter here"
                                  value={ratingLabels.mid}
                                  onChange={(e) =>
                                    setRatingLabels((prev) => ({
                                      ...prev,
                                      mid: e.target.value,
                                    }))
                                  }
                                  className="w-full h-12 text-center text-base"
                                />
                              </div>

                              {/* Third input field - aligned with numbers 6-10 */}
                              <div className="w-40">
                                <Input
                                  placeholder="Enter here"
                                  value={ratingLabels.max}
                                  onChange={(e) =>
                                    setRatingLabels((prev) => ({
                                      ...prev,
                                      max: e.target.value,
                                    }))
                                  }
                                  className="w-full h-12 text-center text-base"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : newQuestion.type === "text" ? (
                        <div className="space-y-2">
                          <Label htmlFor="textQuestionText">Question</Label>
                          <Input
                            id="textQuestionText"
                            value={newQuestion.text}
                            onChange={(e) =>
                              setNewQuestion((prev) => ({
                                ...prev,
                                text: e.target.value,
                              }))
                            }
                            placeholder="Enter your question"
                          />
                        </div>
                      ) : newQuestion.type === "single-choice" ? (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="singleChoiceQuestionText">
                              Question
                            </Label>
                            <Input
                              id="singleChoiceQuestionText"
                              value={newQuestion.text}
                              onChange={(e) =>
                                setNewQuestion((prev) => ({
                                  ...prev,
                                  text: e.target.value,
                                }))
                              }
                              placeholder="Enter your question"
                            />
                          </div>
                          <div className="space-y-3">
                            <Label>Choices</Label>
                            {singleChoiceOptions.map((option, index) => (
                              <div
                                key={index}
                                className="flex items-center gap-3"
                              >
                                <div className="relative flex-1">
                                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-700">
                                    {String.fromCharCode(65 + index)}.
                                  </span>
                                  <Input
                                    value={option}
                                    onChange={(e) => {
                                      const newOptions = [
                                        ...singleChoiceOptions,
                                      ];
                                      newOptions[index] = e.target.value;
                                      setSingleChoiceOptions(newOptions);
                                    }}
                                    placeholder={`Option ${String.fromCharCode(
                                      65 + index
                                    )}`}
                                    className="pl-8"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : newQuestion.type === "multiple-choice" ? (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="multipleChoiceQuestionText">
                              Question
                            </Label>
                            <Input
                              id="multipleChoiceQuestionText"
                              value={newQuestion.text}
                              onChange={(e) =>
                                setNewQuestion((prev) => ({
                                  ...prev,
                                  text: e.target.value,
                                }))
                              }
                              placeholder="Enter your question"
                            />
                          </div>
                          <div className="space-y-3">
                            <Label>Choices</Label>
                            {multipleChoiceOptions.map((option, index) => (
                              <div
                                key={index}
                                className="flex items-center gap-3"
                              >
                                <div className="relative flex-1">
                                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-700">
                                    {String.fromCharCode(65 + index)}.
                                  </span>
                                  <Input
                                    value={option}
                                    onChange={(e) => {
                                      const newOptions = [
                                        ...multipleChoiceOptions,
                                      ];
                                      newOptions[index] = e.target.value;
                                      setMultipleChoiceOptions(newOptions);
                                    }}
                                    placeholder={`Option ${String.fromCharCode(
                                      65 + index
                                    )}`}
                                    className="pl-8"
                                  />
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
                            createQuestionMutation.isPending ||
                            (newQuestion.type === "ranking"
                              ? rankingOptions.filter(
                                  (opt) => opt.trim() !== ""
                                ).length < 2
                              : newQuestion.type === "single-choice"
                              ? singleChoiceOptions.filter(
                                  (opt) => opt.trim() !== ""
                                ).length < 2
                              : newQuestion.type === "multiple-choice"
                              ? multipleChoiceOptions.filter(
                                  (opt) => opt.trim() !== ""
                                ).length < 2
                              : !newQuestion.text.trim())
                          }
                        >
                          {createQuestionMutation.isPending && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          )}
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
                {/* Warning if no assessment */}
                {!createdAssessment && !isLoadingAssessment && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                    <p className="text-sm text-yellow-800">
                      ⚠️ Please go back to <strong>Resilience Details</strong>{" "}
                      tab and create an assessment first.
                    </p>
                  </div>
                )}

                {/* Loading state */}
                {isLoadingAssessment && (
                  <div className="text-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600" />
                    <p className="text-gray-500 mt-4">
                      Loading assessment preview...
                    </p>
                  </div>
                )}

                {!isLoadingAssessment && (
                  <>
                    {/* Assessment Info */}
                    <div className="mb-8">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        {assessmentData?.title || "Untitled Assessment"}
                      </h2>
                      {assessmentData?.description && (
                        <p className="text-gray-600 mb-2">
                          {assessmentData.description}
                        </p>
                      )}
                      {assessmentData?.instructions && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                          <h3 className="text-sm font-semibold text-blue-900 mb-1">
                            Instructions
                          </h3>
                          <p className="text-sm text-blue-800">
                            {assessmentData.instructions}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Sections Preview */}
                    {!assessmentData?.sections ||
                    assessmentData.sections.length === 0 ? (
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
                        {assessmentData.sections.map(
                          (section, sectionIndex) => (
                            <div key={section.sectionId} className="bg-white">
                              {/* Section Header */}
                              <div className="px-6 py-4 flex items-center justify-between border-b">
                                <div className="flex items-center gap-2">
                                  <h3 className="text-base font-semibold text-gray-900">
                                    {section.title}
                                  </h3>
                                </div>
                                <span className="text-sm text-gray-500">
                                  {section.questions?.length || 0}{" "}
                                  {(section.questions?.length || 0) === 1
                                    ? "question"
                                    : "questions"}
                                </span>
                              </div>

                              {/* Questions */}
                              <div className="px-6 py-6">
                                {!section.questions ||
                                section.questions.length === 0 ? (
                                  <div className="text-center py-8 text-gray-500">
                                    No questions in this section yet.
                                  </div>
                                ) : (
                                  <div className="space-y-6">
                                    {section.questions.map(
                                      (question, qIndex) => (
                                        <div key={question.questionId}>
                                          {/* Likert Scale Question */}
                                          {question.questionType ===
                                            "likert_scale" && (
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
                                                  {[
                                                    "Strongly Disagree",
                                                    "Disagree",
                                                    "Neutral",
                                                    "Agree",
                                                    "Strongly Agree",
                                                  ].map((label, optIndex) => (
                                                    <span
                                                      key={optIndex}
                                                      className="text-xs font-medium text-gray-600 text-center w-[140px]"
                                                    >
                                                      {label}
                                                    </span>
                                                  ))}
                                                </div>
                                                <div className="w-[180px] flex-shrink-0"></div>
                                              </div>

                                              {/* Question Text and Radio Buttons */}
                                              <div className="flex items-center gap-6 bg-gray-50 py-3 px-4 rounded-lg">
                                                <div className="w-[180px] flex-shrink-0">
                                                  <p className="text-sm text-gray-900">
                                                    {question.questionText}
                                                  </p>
                                                </div>
                                                <div className="flex items-center justify-around flex-1">
                                                  {[1, 2, 3, 4, 5].map(
                                                    (_, optIndex) => (
                                                      <div
                                                        key={optIndex}
                                                        className="flex justify-center w-[140px]"
                                                      >
                                                        <input
                                                          type="radio"
                                                          name={`preview-question-${question.questionId}`}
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
                                          {question.questionType ===
                                            "ranking" && (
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
                                                {question.options?.items?.map(
                                                  (
                                                    item: any,
                                                    optIndex: number
                                                  ) => (
                                                    <div
                                                      key={item.id}
                                                      className="flex items-center gap-3 bg-gray-50 py-2 px-4 rounded"
                                                    >
                                                      <span className="text-sm font-medium text-gray-700">
                                                        {optIndex + 1}.
                                                      </span>
                                                      <span className="text-sm text-gray-900 flex-1">
                                                        {item.text}
                                                      </span>
                                                    </div>
                                                  )
                                                )}
                                              </div>
                                            </div>
                                          )}

                                          {/* Rating Question */}
                                          {question.questionType ===
                                            "rating" && (
                                            <div className="space-y-3">
                                              <div className="flex items-center gap-2 mb-2">
                                                <span className="text-sm font-medium text-gray-700">
                                                  Question{" "}
                                                  {qIndex + 1 < 10
                                                    ? `0${qIndex + 1}`
                                                    : qIndex + 1}
                                                </span>
                                                <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                                                  Rating
                                                </span>
                                              </div>

                                              <div className="bg-gray-50 py-3 px-4 rounded-lg">
                                                <p className="text-sm text-gray-900 mb-3">
                                                  {question.questionText}
                                                </p>

                                                {/* Rating Scale */}
                                                <div className="space-y-4">
                                                  {/* Numbers Row - Segmented Control */}
                                                  <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                                                    {Array.from(
                                                      { length: 10 },
                                                      (_, i) => (
                                                        <div
                                                          key={i + 1}
                                                          className="flex-1 h-10 border-r border-gray-300 last:border-r-0 bg-white flex items-center justify-center text-sm font-medium text-gray-700 hover:bg-gray-50"
                                                        >
                                                          {i + 1}
                                                        </div>
                                                      )
                                                    )}
                                                  </div>

                                                  {/* Labels Row - Aligned with 1, 5, 10 */}
                                                  <div className="flex justify-between">
                                                    <span className="text-xs text-gray-600 w-8 text-center">
                                                      {question.settings?.labels
                                                        ?.min ||
                                                        "Strongly Disagree"}
                                                    </span>
                                                    <div className="w-8"></div>
                                                    <div className="w-8"></div>
                                                    <div className="w-8"></div>
                                                    <span className="text-xs text-gray-600 w-8 text-center">
                                                      {question.settings?.labels
                                                        ?.middle ||
                                                        "Neither Agree or Disagree"}
                                                    </span>
                                                    <div className="w-8"></div>
                                                    <div className="w-8"></div>
                                                    <div className="w-8"></div>
                                                    <div className="w-8"></div>
                                                    <span className="text-xs text-gray-600 w-8 text-center">
                                                      {question.settings?.labels
                                                        ?.max ||
                                                        "Strongly Agree"}
                                                    </span>
                                                  </div>
                                                </div>
                                              </div>
                                            </div>
                                          )}

                                          {/* Text Question */}
                                          {question.questionType ===
                                            "short_text" && (
                                            <div className="space-y-2">
                                              <div className="flex items-center gap-6">
                                                <div className="flex items-center gap-2 w-[180px] flex-shrink-0">
                                                  <span className="text-sm font-medium text-gray-700">
                                                    Question{" "}
                                                    {qIndex + 1 < 10
                                                      ? `0${qIndex + 1}`
                                                      : qIndex + 1}
                                                  </span>
                                                  <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                                                    Text
                                                  </span>
                                                </div>
                                                <div className="flex-1" />
                                                <div className="w-[180px] flex-shrink-0"></div>
                                              </div>

                                              <div className="bg-gray-50 py-3 px-4 rounded-lg">
                                                <p className="text-sm text-gray-900 mb-2">
                                                  {question.questionText}
                                                </p>
                                              </div>
                                            </div>
                                          )}

                                          {/* Single Choice Question */}
                                          {question.questionType ===
                                            "single_choice" && (
                                            <div className="space-y-2">
                                              <div className="flex items-center gap-6">
                                                <div className="flex items-center gap-2 w-[180px] flex-shrink-0">
                                                  <span className="text-sm font-medium text-gray-700">
                                                    Question{" "}
                                                    {qIndex + 1 < 10
                                                      ? `0${qIndex + 1}`
                                                      : qIndex + 1}
                                                  </span>
                                                  <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                                                    Single Choice
                                                  </span>
                                                </div>
                                                <div className="flex-1" />
                                                <div className="w-[180px] flex-shrink-0"></div>
                                              </div>

                                              <div className="bg-gray-50 py-3 px-4 rounded-lg space-y-3">
                                                <p className="text-sm text-gray-900 mb-2">
                                                  {question.questionText}
                                                </p>
                                                <div className="space-y-2">
                                                  {question.options?.choices?.map(
                                                    (
                                                      choice: any,
                                                      choiceIndex: number
                                                    ) => (
                                                      <div
                                                        key={choice.id}
                                                        className="flex items-center gap-3"
                                                      >
                                                        <input
                                                          type="radio"
                                                          name={`preview-question-${question.questionId}`}
                                                          disabled
                                                          className="w-4 h-4"
                                                        />
                                                        <span className="text-sm text-gray-700">
                                                          {String.fromCharCode(
                                                            65 + choiceIndex
                                                          )}
                                                          . {choice.text}
                                                        </span>
                                                      </div>
                                                    )
                                                  )}
                                                </div>
                                              </div>
                                            </div>
                                          )}

                                          {/* Multiple Choice Question */}
                                          {question.questionType ===
                                            "multiple_choice" && (
                                            <div className="space-y-2">
                                              <div className="flex items-center gap-6">
                                                <div className="flex items-center gap-2 w-[180px] flex-shrink-0">
                                                  <span className="text-sm font-medium text-gray-700">
                                                    Question{" "}
                                                    {qIndex + 1 < 10
                                                      ? `0${qIndex + 1}`
                                                      : qIndex + 1}
                                                  </span>
                                                  <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                                                    Multiple Choice
                                                  </span>
                                                </div>
                                                <div className="flex-1" />
                                                <div className="w-[180px] flex-shrink-0"></div>
                                              </div>

                                              <div className="bg-gray-50 py-3 px-4 rounded-lg space-y-3">
                                                <p className="text-sm text-gray-900 mb-2">
                                                  {question.questionText}
                                                </p>
                                                <div className="space-y-2">
                                                  {question.options?.choices?.map(
                                                    (
                                                      choice: any,
                                                      choiceIndex: number
                                                    ) => (
                                                      <div
                                                        key={choice.id}
                                                        className="flex items-center gap-3"
                                                      >
                                                        <input
                                                          type="checkbox"
                                                          name={`preview-question-${question.questionId}`}
                                                          disabled
                                                          className="w-4 h-4"
                                                        />
                                                        <span className="text-sm text-gray-700">
                                                          {String.fromCharCode(
                                                            65 + choiceIndex
                                                          )}
                                                          . {choice.text}
                                                        </span>
                                                      </div>
                                                    )
                                                  )}
                                                </div>
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      )
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    )}
                  </>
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
                  onClick={isLastTab ? handlePublish : handleFormSubmit}
                  disabled={
                    isLastTab
                      ? publishAssessmentMutation.isPending ||
                        !createdAssessment
                      : !formData.assessmentTitle.trim()
                  }
                >
                  {isLastTab && publishAssessmentMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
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
