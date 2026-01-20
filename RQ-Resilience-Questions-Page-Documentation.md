# RQ Resilience Questions Page - Complete Documentation

## Overview
This documentation explains how the `/rq-resilience/[assessmentId]/questions` page displays sections from the API endpoint `/rq-resilience/learner/responses/[responseId]/questions`. It covers the complete implementation including API integration, data structure, UI rendering, and business logic.

---

## Table of Contents
1. [API Endpoint](#api-endpoint)
2. [Data Structure](#data-structure)
3. [Component Architecture](#component-architecture)
4. [State Management](#state-management)
5. [UI Rendering Logic](#ui-rendering-logic)
6. [Complete Code Implementation](#complete-code-implementation)
7. [Styling & UI Components](#styling--ui-components)
8. [Key Features](#key-features)

---

## API Endpoint

### Endpoint Details
```
GET /rq-resilience/learner/responses/{responseId}/questions
```

### API Service Implementation
```typescript
// File: src/services/rq-resilience-api.ts

learner: {
  getResponseQuestions: async (responseId: string): Promise<any> => {
    const response = await httpClient.get(
      `${BASE_URL}/learner/responses/${responseId}/questions`
    );
    return response.data.data || response.data;
  },
}
```

### React Query Hook
```typescript
// File: src/hooks/use-rq-resilience-learner.ts

export function useResponseQuestions(responseId: string | undefined) {
  return useQuery({
    queryKey: RQ_RESILIENCE_LEARNER_KEYS.responseQuestions(responseId || ""),
    queryFn: () => rqResilienceApi.learner.getResponseQuestions(responseId!),
    enabled: !!responseId,
    staleTime: 0, // Always fetch fresh for progress
  });
}
```

---

## Data Structure

### API Response Format
The API returns an object with the following structure:

```typescript
{
  sections: [
    {
      sectionId: string;
      title: string;
      description?: string;
      order: number;
      questions: [
        {
          questionId: string;
          questionText: string;
          order: number;
          isRequired: boolean;
          hasAnswered: boolean;  // Indicates if question was already answered
          answerValue: number | null;  // Current answer value (1-10)
          // ... other question properties
        }
      ];
    }
  ];
  currentQuestionIndex?: number;  // Progress tracking
}
```

### TypeScript Interfaces
```typescript
// File: src/types/rq-resilience.ts

export interface RQAssessmentSection {
  sectionId: string;
  assessmentId: string;
  title: string;
  description?: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
  questions?: RQAssessmentQuestion[];
}

export interface RQAssessmentQuestion {
  questionId: string;
  sectionId: string;
  questionText: string;
  questionType: RQQuestionType;
  order: number;
  isRequired: boolean;
  hasAnswered?: boolean;  // From API response
  answerValue?: number | null;  // From API response
  options?: any;
  settings?: any;
  createdAt: Date;
  updatedAt: Date;
}
```

---

## Component Architecture

### Main Component Structure
```
RQResilienceQuestionsPage
├── Header Component
├── Loading State
├── Career Stage Selection (Initial View)
└── Questions View (Main Content)
    ├── Section Header
    ├── Questions List (Current Section Only)
    │   ├── Question Text
    │   ├── Likert Scale (1-10)
    │   └── Answer Status Badge
    └── Navigation Buttons
        ├── Previous Button
        └── Next/Submit Button
```

---

## State Management

### Key State Variables
```typescript
// Response ID - obtained from starting assessment
const [responseId, setResponseId] = useState<string | null>(null);

// Career stage selection
const [selectedCareerStage, setSelectedCareerStage] = useState<string>("");

// Controls which view to show
const [showQuestions, setShowQuestions] = useState(false);

// Stores all answers (questionId -> answerValue)
const [answers, setAnswers] = useState<Record<string, number>>({});

// Tracks which section is currently displayed
const [currentSectionIndex, setCurrentSectionIndex] = useState(0);

// Tracks read-only questions (already submitted)
const [readOnlyQuestions, setReadOnlyQuestions] = useState<Set<string>>(new Set());
```

### Data Fetching
```typescript
// Fetch questions with sections
const { data: questionsData, isLoading: isLoadingQuestions } =
  useResponseQuestions(responseId || undefined);

// Check if assessment is completed
const { data: assessmentResponse, isLoading: isLoadingResponse } =
  useCheckAssessmentResponse(assessmentId);
```

---

## UI Rendering Logic

### 1. Section Display Logic

The page displays **one section at a time**. Sections are accessed by index:

```typescript
const sections = questionsData?.sections || [];
const currentSection = sections[currentSectionIndex];
```

### 2. Questions Sorting

Questions within each section are sorted by `order`:

```typescript
const questions = (currentSection.questions || []).sort(
  (a: any, b: any) => a.order - b.order
);
```

### 3. Section Header Rendering

```typescript
<div className="mb-6">
  <div className="flex items-center gap-3 mb-2">
    <h1 className="text-2xl font-bold text-gray-900">
      {currentSection.title || "RQ Resilience"}
    </h1>
    {assessmentResponse?.response?.isCompleted && (
      <span className="text-xs font-medium text-green-700 bg-green-100 px-3 py-1 rounded-full">
        Completed
      </span>
    )}
  </div>
  {currentSection.description && (
    <p className="text-base text-gray-600 mt-2">
      {currentSection.description}
    </p>
  )}
  <p className="text-sm text-gray-500 mt-2">
    Section {currentSectionIndex + 1} of {sections.length}
    {assessmentResponse?.response?.isCompleted && (
      <span className="ml-2 text-gray-400">(View Only)</span>
    )}
  </p>
</div>
```

### 4. Questions List Rendering

Each question is rendered with:
- Question text with index number
- Read-only badge (if already answered)
- 1-10 Likert scale buttons
- Scale labels (Strongly Disagree, Neither Agree or Disagree, Strongly Agree)

```typescript
{questions.map((question: any, index: number) => {
  const isReadOnly = readOnlyQuestions.has(question.questionId);
  return (
    <div key={question.questionId || index} className="space-y-4">
      {/* Question Header */}
      <div className="flex items-center gap-2">
        <h3 className="text-base font-medium text-gray-900">
          {index + 1}. {question.questionText}
        </h3>
        {isReadOnly && (
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
            Answered
          </span>
        )}
      </div>

      {/* Likert Scale 1-10 */}
      <div className="space-y-2">
        {/* Scale Numbers */}
        <div className="flex gap-1 relative">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => handleAnswerChange(question.questionId, value)}
              disabled={readOnlyQuestions.has(question.questionId)}
              className={`
                flex-1 h-10 border border-gray-300 rounded transition-all duration-200 
                flex items-center justify-center text-sm font-medium
                ${
                  readOnlyQuestions.has(question.questionId)
                    ? "opacity-60 cursor-not-allowed"
                    : "cursor-pointer"
                }
                ${
                  answers[question.questionId] === value
                    ? "bg-blue-100 border-blue-500 text-blue-700"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }
              `}
            >
              {value}
            </button>
          ))}
        </div>

        {/* Labels */}
        <div className="flex relative text-xs text-gray-600">
          <div className="flex-1 flex flex-col items-start">
            <span className="mt-1">Strongly Disagree</span>
          </div>
          <div className="flex-1 flex flex-col items-center">
            <span className="mt-1">Neither Agree or Disagree</span>
          </div>
          <div className="flex-1 flex flex-col items-end">
            <span className="mt-1">Strongly Agree</span>
          </div>
        </div>
      </div>
    </div>
  );
})}
```

---

## Complete Code Implementation

### Full Component Code

```typescript
"use client";

import { Header, HeaderTitle } from "@/app/(dashboard)/_components/header";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  useCheckAssessmentResponse,
  useResponseQuestions,
  useSaveAnswers,
  useSetCareerStage,
  useStartAssessment,
  useSubmitAssessment,
} from "@/hooks/use-rq-resilience-learner";
import { Loader2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

// Career stages with display labels and API values
const CAREER_STAGES = [
  { label: "New to Workforce", value: "New to Workforce" },
  { label: "Individual Contributors", value: "Individual Contributor" },
  { label: "Managers", value: "Manager" },
  { label: "Executives", value: "Executive" },
];

export default function RQResilienceQuestionsPage() {
  const params = useParams();
  const router = useRouter();
  const assessmentId = params.assessmentId as string;

  // State Management
  const [responseId, setResponseId] = useState<string | null>(null);
  const [selectedCareerStage, setSelectedCareerStage] = useState<string>("");
  const [showQuestions, setShowQuestions] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [readOnlyQuestions, setReadOnlyQuestions] = useState<Set<string>>(new Set());

  // API Hooks
  const startAssessmentMutation = useStartAssessment();
  const setCareerStageMutation = useSetCareerStage();
  const saveAnswersMutation = useSaveAnswers();
  const submitAssessmentMutation = useSubmitAssessment();
  const { data: questionsData, isLoading: isLoadingQuestions } =
    useResponseQuestions(responseId || undefined);
  const { data: assessmentResponse, isLoading: isLoadingResponse } =
    useCheckAssessmentResponse(assessmentId);

  // Initialize answers from API response
  useEffect(() => {
    if (questionsData?.sections) {
      const sections = questionsData.sections || [];
      const questions = sections.flatMap((section: any) => 
        section.questions || []
      );
      
      const initialAnswers: Record<string, number> = {};
      const readOnlySet = new Set<string>();
      
      questions.forEach((q: any) => {
        if (q.hasAnswered && q.answerValue !== null && q.answerValue !== undefined) {
          initialAnswers[q.questionId] = q.answerValue;
          readOnlySet.add(q.questionId);
        }
      });
      
      if (Object.keys(initialAnswers).length > 0) {
        setAnswers((prev) => {
          const merged = { ...prev };
          Object.entries(initialAnswers).forEach(([questionId, value]) => {
            if (!readOnlySet.has(questionId) || !merged[questionId]) {
              merged[questionId] = value;
            }
          });
          return merged;
        });
      }
      
      setReadOnlyQuestions(readOnlySet);
    }
  }, [questionsData]);

  // Handle answer change
  const handleAnswerChange = (questionId: string, value: number) => {
    if (readOnlyQuestions.has(questionId)) {
      return; // Don't allow changes to read-only questions
    }
    
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  // Handle next section
  const handleQuestionsNext = async () => {
    if (!responseId || !questionsData) {
      return;
    }

    // If completed, just navigate (view-only mode)
    if (assessmentResponse?.response?.isCompleted) {
      const sections = questionsData.sections || [];
      if (currentSectionIndex < sections.length - 1) {
        setCurrentSectionIndex(currentSectionIndex + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    const sections = questionsData.sections || [];
    const currentSection = sections[currentSectionIndex];
    
    if (!currentSection) {
      return;
    }

    // Get questions from current section
    const currentSectionQuestions = (currentSection.questions || []).sort(
      (a: any, b: any) => a.order - b.order
    );

    // Get answers for current section only
    const currentSectionAnswers = currentSectionQuestions
      .filter((q: any) => 
        answers[q.questionId] !== undefined && 
        !readOnlyQuestions.has(q.questionId)
      )
      .map((q: any) => ({
        questionId: q.questionId,
        answerValue: answers[q.questionId],
      }));

    // Validate required questions
    const requiredQuestions = currentSectionQuestions.filter(
      (q: any) => q.isRequired
    );
    const answeredRequired = requiredQuestions.filter(
      (q: any) => 
        q.hasAnswered || 
        answers[q.questionId] !== undefined
    );

    if (requiredQuestions.length > 0 && answeredRequired.length < requiredQuestions.length) {
      toast.error("Please answer all required questions in this section");
      return;
    }

    try {
      // Save answers for current section
      if (currentSectionAnswers.length > 0) {
        await saveAnswersMutation.mutateAsync({
          responseId,
          answers: currentSectionAnswers,
          currentQuestionIndex: questionsData.currentQuestionIndex || currentSectionQuestions.length,
        });
      }

      // Check if this is the last section
      if (currentSectionIndex < sections.length - 1) {
        // Move to next section
        setCurrentSectionIndex(currentSectionIndex + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        // Last section - submit the assessment
        await submitAssessmentMutation.mutateAsync(responseId);
        router.push(`/rq-resilience/${assessmentId}/results?responseId=${responseId}`);
      }
    } catch (error) {
      console.error("Failed to save/submit:", error);
    }
  };

  // Handle previous section
  const handleQuestionsPrevious = () => {
    const sections = questionsData?.sections || [];
    
    if (currentSectionIndex > 0) {
      setCurrentSectionIndex(currentSectionIndex - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (!assessmentResponse?.response?.isCompleted) {
      setShowQuestions(false);
    }
  };

  const isLoading = startAssessmentMutation.isPending || isLoadingQuestions;

  return (
    <>
      <Header>
        <HeaderTitle>RQ Resilience</HeaderTitle>
      </Header>

      <div className="px-8 pt-5 pb-3 min-h-[calc(100vh-3.4rem)] flex flex-col">
        {isLoading || isLoadingResponse ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-500">Loading assessment...</p>
            </div>
          </div>
        ) : showQuestions || assessmentResponse?.response?.isCompleted ? (
          // Questions View - One Section Per Page
          <div className="max-w-7xl flex-1 flex flex-col">
            {(() => {
              const sections = questionsData?.sections || [];
              const currentSection = sections[currentSectionIndex];
              
              if (!currentSection) {
                return (
                  <div className="text-center py-12">
                    <p className="text-gray-500">No sections available</p>
                  </div>
                );
              }

              const questions = (currentSection.questions || []).sort(
                (a: any, b: any) => a.order - b.order
              );

              return (
                <>
                  {/* Section Header */}
                  <div className="mb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <h1 className="text-2xl font-bold text-gray-900">
                        {currentSection.title || "RQ Resilience"}
                      </h1>
                      {assessmentResponse?.response?.isCompleted && (
                        <span className="text-xs font-medium text-green-700 bg-green-100 px-3 py-1 rounded-full">
                          Completed
                        </span>
                      )}
                    </div>
                    {currentSection.description && (
                      <p className="text-base text-gray-600 mt-2">
                        {currentSection.description}
                      </p>
                    )}
                    <p className="text-sm text-gray-500 mt-2">
                      Section {currentSectionIndex + 1} of {sections.length}
                      {assessmentResponse?.response?.isCompleted && (
                        <span className="ml-2 text-gray-400">(View Only)</span>
                      )}
                    </p>
                  </div>

                  {/* Questions List - Current Section Only */}
                  {questions.length > 0 ? (
                    <div className="space-y-8 mb-8">
                      {questions.map((question: any, index: number) => {
                        const isReadOnly = readOnlyQuestions.has(question.questionId);
                        return (
                          <div key={question.questionId || index} className="space-y-4">
                            <div className="flex items-center gap-2">
                              <h3 className="text-base font-medium text-gray-900">
                                {index + 1}. {question.questionText}
                              </h3>
                              {isReadOnly && (
                                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                  Answered
                                </span>
                              )}
                            </div>

                            {/* 1-10 Likert Scale */}
                            <div className="space-y-2">
                              <div className="flex gap-1 relative">
                                {Array.from({ length: 10 }, (_, i) => i + 1).map(
                                  (value) => (
                                    <button
                                      key={value}
                                      type="button"
                                      onClick={() =>
                                        handleAnswerChange(question.questionId, value)
                                      }
                                      disabled={readOnlyQuestions.has(question.questionId)}
                                      className={`
                                        flex-1 h-10 border border-gray-300 rounded transition-all duration-200 
                                        flex items-center justify-center text-sm font-medium
                                        ${
                                          readOnlyQuestions.has(question.questionId)
                                            ? "opacity-60 cursor-not-allowed"
                                            : "cursor-pointer"
                                        }
                                        ${
                                          answers[question.questionId] === value
                                            ? "bg-blue-100 border-blue-500 text-blue-700"
                                            : "bg-white text-gray-700 hover:bg-gray-50"
                                        }
                                      `}
                                    >
                                      {value}
                                    </button>
                                  )
                                )}
                              </div>

                              {/* Labels */}
                              <div className="flex relative text-xs text-gray-600">
                                <div className="flex-1 flex flex-col items-start">
                                  <span className="mt-1">Strongly Disagree</span>
                                </div>
                                <div className="flex-1 flex flex-col items-center">
                                  <span className="mt-1">Neither Agree or Disagree</span>
                                </div>
                                <div className="flex-1 flex flex-col items-end">
                                  <span className="mt-1">Strongly Agree</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-gray-500">No questions in this section</p>
                    </div>
                  )}

                  {/* Navigation Buttons */}
                  <div className="mt-auto pt-6 pb-4 flex justify-between items-center border-t border-gray-200">
                    <Button
                      variant="outline"
                      onClick={handleQuestionsPrevious}
                      disabled={assessmentResponse?.response?.isCompleted && currentSectionIndex === 0}
                      className="px-6"
                    >
                      Previous
                    </Button>
                    {assessmentResponse?.response?.isCompleted ? (
                      <Button
                        onClick={() => {
                          if (currentSectionIndex >= sections.length - 1 && responseId) {
                            router.push(`/rq-resilience/${assessmentId}/results?responseId=${responseId}`);
                          } else {
                            handleQuestionsNext();
                          }
                        }}
                        disabled={currentSectionIndex >= sections.length - 1 && !responseId}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6"
                      >
                        {currentSectionIndex < sections.length - 1 ? (
                          "Next Section"
                        ) : (
                          "View Complete"
                        )}
                      </Button>
                    ) : (
                      <Button
                        onClick={handleQuestionsNext}
                        disabled={saveAnswersMutation.isPending || submitAssessmentMutation.isPending}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6"
                      >
                        {saveAnswersMutation.isPending || submitAssessmentMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            {submitAssessmentMutation.isPending ? "Submitting..." : "Saving..."}
                          </>
                        ) : currentSectionIndex < sections.length - 1 ? (
                          "Next Section"
                        ) : (
                          "Submit"
                        )}
                      </Button>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        ) : (
          // Career Stage Selection View (Initial)
          <div className="max-w-7xl flex-1 flex flex-col">
            {/* Career Stage Selection UI */}
            {/* ... (Career stage selection code) ... */}
          </div>
        )}
      </div>
    </>
  );
}
```

---

## Styling & UI Components

### Tailwind CSS Classes Used

#### Section Header
- `text-2xl font-bold text-gray-900` - Section title
- `text-base text-gray-600` - Section description
- `text-sm text-gray-500` - Section counter

#### Question Display
- `text-base font-medium text-gray-900` - Question text
- `text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded` - Answered badge

#### Likert Scale Buttons
- `flex-1 h-10 border border-gray-300 rounded` - Base button style
- `bg-blue-100 border-blue-500 text-blue-700` - Selected state
- `bg-white text-gray-700 hover:bg-gray-50` - Default state
- `opacity-60 cursor-not-allowed` - Disabled/read-only state

#### Navigation
- `bg-blue-600 hover:bg-blue-700 text-white` - Primary button
- `border-t border-gray-200` - Separator line

### Component Library
- **Button**: From `@/components/ui/button`
- **Label**: From `@/components/ui/label`
- **RadioGroup**: From `@/components/ui/radio-group`
- **Loader2**: From `lucide-react` (spinning icon)

---

## Key Features

### 1. One Section Per Page
- Only the current section (based on `currentSectionIndex`) is displayed
- Sections are navigated using Previous/Next buttons
- Section counter shows "Section X of Y"

### 2. Read-Only Questions
- Questions with `hasAnswered: true` are marked as read-only
- Read-only questions cannot be edited
- They display an "Answered" badge
- Their answers are pre-filled from API

### 3. Answer Management
- Answers are stored in state: `Record<string, number>`
- Only answers for the current section are saved when moving to next section
- Read-only answers are excluded from save operations

### 4. Validation
- Required questions must be answered before proceeding
- Validation checks both new answers and already answered questions

### 5. Progress Tracking
- `currentQuestionIndex` tracks progress through all questions
- Section navigation maintains state across sections

### 6. Completion Handling
- Completed assessments show "Completed" badge
- Completed assessments are view-only
- Navigation changes to "View Complete" on last section

### 7. Likert Scale (1-10)
- 10 buttons representing values 1-10
- Selected value highlighted in blue
- Labels: "Strongly Disagree" (left), "Neither Agree or Disagree" (center), "Strongly Agree" (right)

---

## API Integration Flow

### Step-by-Step Process

1. **Start Assessment**
   ```typescript
   startAssessmentMutation.mutate(assessmentId)
   // Returns: { responseId: string }
   ```

2. **Set Career Stage** (if needed)
   ```typescript
   setCareerStageMutation.mutateAsync({
     responseId,
     careerStage: selectedCareerStage,
   })
   ```

3. **Fetch Questions with Sections**
   ```typescript
   useResponseQuestions(responseId)
   // Returns: { sections: [...], currentQuestionIndex: number }
   ```

4. **Save Answers** (per section)
   ```typescript
   saveAnswersMutation.mutateAsync({
     responseId,
     answers: [{ questionId, answerValue }],
     currentQuestionIndex,
   })
   ```

5. **Submit Assessment** (on last section)
   ```typescript
   submitAssessmentMutation.mutateAsync(responseId)
   ```

---

## Data Flow Diagram

```
API: GET /rq-resilience/learner/responses/{responseId}/questions
  ↓
React Query Hook: useResponseQuestions()
  ↓
Component State: questionsData
  ↓
Extract Sections: questionsData.sections
  ↓
Get Current Section: sections[currentSectionIndex]
  ↓
Sort Questions: currentSection.questions.sort(by order)
  ↓
Render UI: Map through questions
  ↓
User Interaction: Select answer (1-10)
  ↓
Update State: setAnswers({ ...answers, [questionId]: value })
  ↓
Next Section: Save answers → Move to next section
  ↓
Last Section: Submit assessment → Navigate to results
```

---

## Important Notes

### 1. Section Navigation
- Sections are accessed by array index (`sections[currentSectionIndex]`)
- Navigation is controlled by `currentSectionIndex` state
- Scroll to top on section change: `window.scrollTo({ top: 0, behavior: "smooth" })`

### 2. Answer Persistence
- Answers are saved per section (not all at once)
- Read-only answers are excluded from save operations
- Answers persist in component state until saved

### 3. Question Ordering
- Questions are sorted by `order` property within each section
- Display index is `index + 1` (1-based, not 0-based)

### 4. Required Questions
- `isRequired` flag determines if question must be answered
- Validation checks both `hasAnswered` (from API) and `answers[questionId]` (from state)

### 5. Completion Status
- `assessmentResponse.response.isCompleted` determines view-only mode
- Completed assessments show different button labels and behavior

---

## Reusable Implementation Guide

To implement this in another project:

1. **Set up API client** with the endpoint
2. **Create React Query hook** for fetching questions
3. **Implement state management** for sections, answers, and navigation
4. **Create UI components** for section header, questions, and Likert scale
5. **Add validation logic** for required questions
6. **Implement save/submit mutations**
7. **Handle read-only state** for completed assessments

### Minimal Example

```typescript
// 1. Fetch data
const { data: questionsData } = useResponseQuestions(responseId);

// 2. Get current section
const sections = questionsData?.sections || [];
const currentSection = sections[currentSectionIndex];

// 3. Sort questions
const questions = (currentSection.questions || []).sort(
  (a, b) => a.order - b.order
);

// 4. Render
{questions.map((question, index) => (
  <div key={question.questionId}>
    <h3>{index + 1}. {question.questionText}</h3>
    {/* Likert scale buttons */}
  </div>
))}
```

---

## Conclusion

This documentation provides a complete guide to implementing the RQ Resilience Questions page with section-based navigation. The key concepts are:

- **One section per page** display
- **API-driven** section and question rendering
- **State management** for answers and navigation
- **Read-only handling** for completed assessments
- **Validation** for required questions
- **Progressive saving** per section

The implementation uses React Query for data fetching, React hooks for state management, and Tailwind CSS for styling, making it highly reusable and maintainable.

