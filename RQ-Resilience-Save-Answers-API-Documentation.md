# RQ Resilience Save Answers API - Complete Documentation

## Overview
This documentation explains how answers are sent to the API endpoint `/rq-resilience/responses/{responseId}/answers`. It covers the complete flow from collecting user answers, preparing the request payload, sending to API, and handling responses. This guide can be adapted for any different API endpoint.

---

## Table of Contents
1. [API Endpoint Details](#api-endpoint-details)
2. [Request Payload Structure](#request-payload-structure)
3. [Answer Collection & Preparation](#answer-collection--preparation)
4. [Complete Implementation Flow](#complete-implementation-flow)
5. [Code Implementation](#code-implementation)
6. [Error Handling](#error-handling)
7. [Adapting for Different APIs](#adapting-for-different-apis)
8. [Best Practices](#best-practices)

---

## API Endpoint Details

### Current API Endpoint
```
POST /rq-resilience/responses/{responseId}/answers
```

### Request Method
- **Method**: `POST`
- **Content-Type**: `application/json`
- **Authentication**: Required (Bearer token or session-based)

### Endpoint Structure
```
Base URL: /rq-resilience/responses/{responseId}/answers
```

**Path Parameters:**
- `responseId` (string, required) - The unique identifier of the assessment response

---

## Request Payload Structure

### Request Body Format
```json
{
  "answers": [
    {
      "questionId": "string",
      "answerValue": number
    }
  ],
  "currentQuestionIndex": number
}
```

### Field Descriptions

#### `answers` (Array, required)
Array of answer objects for the current section.

**Answer Object:**
- `questionId` (string, required) - Unique identifier of the question
- `answerValue` (number, required) - The selected answer value (1-10 for Likert scale)

#### `currentQuestionIndex` (number, required)
The current progress index indicating how many questions have been answered so far. Used for progress tracking.

### Example Request
```json
{
  "answers": [
    {
      "questionId": "q-123-abc",
      "answerValue": 7
    },
    {
      "questionId": "q-124-def",
      "answerValue": 9
    },
    {
      "questionId": "q-125-ghi",
      "answerValue": 5
    }
  ],
  "currentQuestionIndex": 15
}
```

---

## Answer Collection & Preparation

### 1. State Management

Answers are stored in component state as a key-value pair:

```typescript
// State to store all answers
const [answers, setAnswers] = useState<Record<string, number>>({});

// Example structure:
// {
//   "q-123-abc": 7,
//   "q-124-def": 9,
//   "q-125-ghi": 5
// }
```

### 2. Answer Update Handler

When user selects an answer, it's stored in state:

```typescript
const handleAnswerChange = (questionId: string, value: number) => {
  // Don't allow changes to read-only questions (already submitted)
  if (readOnlyQuestions.has(questionId)) {
    return;
  }
  
  setAnswers((prev) => ({
    ...prev,
    [questionId]: value,
  }));
};
```

### 3. Preparing Answers for API

Before sending to API, answers are filtered and transformed:

```typescript
// Get questions from current section
const currentSectionQuestions = (currentSection.questions || []).sort(
  (a: any, b: any) => a.order - b.order
);

// Filter and map answers for current section only
const currentSectionAnswers = currentSectionQuestions
  .filter((q: any) => 
    // Only include questions that have answers
    answers[q.questionId] !== undefined && 
    // Exclude read-only questions (already submitted)
    !readOnlyQuestions.has(q.questionId)
  )
  .map((q: any) => ({
    questionId: q.questionId,
    answerValue: answers[q.questionId],
  }));
```

### 4. Validation Before Sending

```typescript
// Check if all required questions are answered
const requiredQuestions = currentSectionQuestions.filter(
  (q: any) => q.isRequired
);

const answeredRequired = requiredQuestions.filter(
  (q: any) => 
    q.hasAnswered || // Already answered (read-only)
    answers[q.questionId] !== undefined // Newly answered
);

if (requiredQuestions.length > 0 && answeredRequired.length < requiredQuestions.length) {
  toast.error("Please answer all required questions in this section");
  return; // Don't proceed to save
}
```

---

## Complete Implementation Flow

### Step-by-Step Process

```
1. User selects answer (1-10 on Likert scale)
   ↓
2. handleAnswerChange() updates state
   ↓
3. User clicks "Next Section" button
   ↓
4. handleQuestionsNext() is called
   ↓
5. Extract current section questions
   ↓
6. Filter answers for current section only
   ↓
7. Validate required questions
   ↓
8. Prepare request payload
   ↓
9. Call saveAnswersMutation.mutateAsync()
   ↓
10. API Service sends POST request
   ↓
11. Handle success/error response
   ↓
12. Move to next section or submit
```

### Visual Flow Diagram

```
┌─────────────────────────────────────┐
│  User Selects Answer (1-10)      │
└──────────────┬────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  handleAnswerChange()              │
│  Updates answers state             │
│  { questionId: answerValue }       │
└──────────────┬────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  User Clicks "Next Section"         │
└──────────────┬────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  handleQuestionsNext()              │
│  1. Get current section questions  │
│  2. Filter answers for section     │
│  3. Validate required questions    │
└──────────────┬────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Prepare Request Payload            │
│  {                                  │
│    answers: [                       │
│      { questionId, answerValue }    │
│    ],                               │
│    currentQuestionIndex: number     │
│  }                                  │
└──────────────┬────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  POST /responses/{id}/answers      │
│  Send to API                        │
└──────────────┬────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Handle Response                    │
│  Success: Move to next section      │
│  Error: Show error message          │
└─────────────────────────────────────┘
```

---

## Code Implementation

### 1. API Service Layer

```typescript
// File: src/services/rq-resilience-api.ts

export const rqResilienceApi = {
  responses: {
    /**
     * Save answers for a response
     * @param responseId - The response ID
     * @param data - Answer data with answers array and currentQuestionIndex
     * @returns Promise with saved answers
     */
    saveAnswers: async (
      responseId: string,
      data: {
        answers: Array<{ questionId: string; answerValue: number }>;
        currentQuestionIndex: number;
      }
    ): Promise<RQAssessmentAnswer[]> => {
      const response = await httpClient.post(
        `/rq-resilience/responses/${responseId}/answers`,
        data
      );
      return response.data.data || response.data;
    },
  },
};
```

### 2. React Query Hook

```typescript
// File: src/hooks/use-rq-resilience-learner.ts

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useSaveAnswers() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      responseId,
      answers,
      currentQuestionIndex,
    }: {
      responseId: string;
      answers: Array<{ questionId: string; answerValue: number }>;
      currentQuestionIndex: number;
    }) =>
      rqResilienceApi.responses.saveAnswers(responseId, {
        answers,
        currentQuestionIndex,
      }),
    onSuccess: (_, variables) => {
      // Invalidate queries to refetch updated data
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_LEARNER_KEYS.responseQuestions(
          variables.responseId
        ),
      });
      toast.success("Answers saved successfully");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to save answers"
      );
      throw error;
    },
  });
}
```

### 3. Component Implementation

```typescript
// File: src/app/(dashboard)/rq-resilience/[assessmentId]/questions/page.tsx

import { useSaveAnswers } from "@/hooks/use-rq-resilience-learner";

export default function RQResilienceQuestionsPage() {
  // State management
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [readOnlyQuestions, setReadOnlyQuestions] = useState<Set<string>>(new Set());
  
  // API hooks
  const saveAnswersMutation = useSaveAnswers();
  const { data: questionsData } = useResponseQuestions(responseId || undefined);

  // Handle answer selection
  const handleAnswerChange = (questionId: string, value: number) => {
    if (readOnlyQuestions.has(questionId)) {
      return; // Don't allow changes to read-only questions
    }
    
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  // Handle next section - Save answers
  const handleQuestionsNext = async () => {
    if (!responseId || !questionsData) {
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

    // Prepare answers for current section only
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

      // Move to next section or submit
      if (currentSectionIndex < sections.length - 1) {
        setCurrentSectionIndex(currentSectionIndex + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        // Last section - submit assessment
        await submitAssessmentMutation.mutateAsync(responseId);
        router.push(`/rq-resilience/${assessmentId}/results?responseId=${responseId}`);
      }
    } catch (error) {
      console.error("Failed to save/submit:", error);
    }
  };

  return (
    // ... JSX with answer selection UI
  );
}
```

---

## Error Handling

### 1. API Error Response Structure

```typescript
// Expected error response format
{
  response: {
    data: {
      message: "Error message here",
      // ... other error details
    },
    status: 400 | 401 | 403 | 500 // HTTP status code
  }
}
```

### 2. Error Handling in Hook

```typescript
onError: (error: any) => {
  // Extract error message
  const errorMessage = error?.response?.data?.message || "Failed to save answers";
  
  // Show user-friendly error
  toast.error(errorMessage);
  
  // Re-throw for component to handle if needed
  throw error;
}
```

### 3. Component-Level Error Handling

```typescript
try {
  await saveAnswersMutation.mutateAsync({
    responseId,
    answers: currentSectionAnswers,
    currentQuestionIndex,
  });
} catch (error) {
  // Error is already handled in hook (toast shown)
  // Additional handling if needed
  console.error("Failed to save answers:", error);
  
  // Optionally: Retry logic, fallback behavior, etc.
}
```

### 4. Common Error Scenarios

#### Network Error
```typescript
// Handle network failures
if (!navigator.onLine) {
  toast.error("No internet connection. Please check your network.");
  return;
}
```

#### Validation Error
```typescript
// Handle validation errors from API
if (error?.response?.status === 400) {
  const validationErrors = error?.response?.data?.errors;
  // Display field-specific errors
}
```

#### Unauthorized Error
```typescript
// Handle authentication errors
if (error?.response?.status === 401) {
  toast.error("Session expired. Please login again.");
  router.push("/signin");
}
```

---

## Adapting for Different APIs

### Scenario: Different API Endpoint

If your API has a different endpoint structure, follow these steps:

#### 1. Update API Service

```typescript
// Example: Different API endpoint
// OLD: POST /rq-resilience/responses/{responseId}/answers
// NEW: POST /api/assessments/{assessmentId}/responses/{responseId}/save

export const customApi = {
  saveAnswers: async (
    assessmentId: string,
    responseId: string,
    data: {
      questionAnswers: Array<{ questionId: string; value: number }>;
      progress: number;
    }
  ) => {
    const response = await httpClient.post(
      `/api/assessments/${assessmentId}/responses/${responseId}/save`,
      data
    );
    return response.data;
  },
};
```

#### 2. Transform Data Format

```typescript
// Transform from current format to new API format
const transformAnswers = (answers: Array<{ questionId: string; answerValue: number }>) => {
  return answers.map(answer => ({
    questionId: answer.questionId,
    value: answer.answerValue, // API expects 'value' instead of 'answerValue'
  }));
};

// Usage
const transformedData = {
  questionAnswers: transformAnswers(currentSectionAnswers),
  progress: currentQuestionIndex, // API expects 'progress' instead of 'currentQuestionIndex'
};
```

#### 3. Update Hook

```typescript
export function useSaveAnswers() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      assessmentId,
      responseId,
      answers,
      currentQuestionIndex,
    }: {
      assessmentId: string;
      responseId: string;
      answers: Array<{ questionId: string; answerValue: number }>;
      currentQuestionIndex: number;
    }) => {
      // Transform data to match new API format
      const transformedData = {
        questionAnswers: answers.map(a => ({
          questionId: a.questionId,
          value: a.answerValue,
        })),
        progress: currentQuestionIndex,
      };
      
      return customApi.saveAnswers(assessmentId, responseId, transformedData);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["response-questions", variables.responseId],
      });
      toast.success("Answers saved successfully");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to save answers"
      );
      throw error;
    },
  });
}
```

#### 4. Update Component Call

```typescript
// Update the mutation call to include new parameters
await saveAnswersMutation.mutateAsync({
  assessmentId, // Add if required by new API
  responseId,
  answers: currentSectionAnswers,
  currentQuestionIndex,
});
```

### Scenario: Different Request Format

If your API expects a different structure:

```typescript
// Example: API expects flat structure instead of nested
// Current format:
{
  "answers": [...],
  "currentQuestionIndex": 15
}

// New API format:
{
  "responseId": "xxx",
  "sectionIndex": 2,
  "questionAnswers": [
    { "id": "q1", "answer": 7 },
    { "id": "q2", "answer": 9 }
  ],
  "progress": 15
}

// Transformation function
const transformToNewFormat = (
  responseId: string,
  sectionIndex: number,
  answers: Array<{ questionId: string; answerValue: number }>,
  currentQuestionIndex: number
) => {
  return {
    responseId,
    sectionIndex,
    questionAnswers: answers.map(a => ({
      id: a.questionId,
      answer: a.answerValue,
    })),
    progress: currentQuestionIndex,
  };
};
```

---

## Best Practices

### 1. Save Per Section
- **Why**: Reduces data loss if user closes browser
- **How**: Save answers when moving to next section, not on every answer change

```typescript
// ✅ Good: Save on section navigation
const handleNextSection = async () => {
  await saveAnswers(currentSectionAnswers);
  setCurrentSectionIndex(index + 1);
};

// ❌ Bad: Save on every answer change (too many API calls)
const handleAnswerChange = async (questionId, value) => {
  setAnswers({ ...answers, [questionId]: value });
  await saveAnswers([{ questionId, answerValue: value }]); // Too frequent
};
```

### 2. Filter Read-Only Answers
- **Why**: Avoid sending already submitted answers
- **How**: Track read-only questions and exclude from save

```typescript
// Track read-only questions
const [readOnlyQuestions, setReadOnlyQuestions] = useState<Set<string>>(new Set());

// Filter before sending
const answersToSave = answers.filter(
  answer => !readOnlyQuestions.has(answer.questionId)
);
```

### 3. Validate Before Save
- **Why**: Prevent invalid data from being sent
- **How**: Check required questions before API call

```typescript
// Validate required questions
const allRequiredAnswered = requiredQuestions.every(
  q => answers[q.questionId] !== undefined || q.hasAnswered
);

if (!allRequiredAnswered) {
  toast.error("Please answer all required questions");
  return; // Don't save
}
```

### 4. Optimistic Updates
- **Why**: Better user experience
- **How**: Update UI immediately, rollback on error

```typescript
onMutate: async (variables) => {
  // Cancel outgoing refetches
  await queryClient.cancelQueries({ queryKey: ["questions"] });
  
  // Snapshot previous value
  const previous = queryClient.getQueryData(["questions"]);
  
  // Optimistically update
  queryClient.setQueryData(["questions"], (old: any) => ({
    ...old,
    answers: [...old.answers, ...variables.answers],
  }));
  
  return { previous };
},
onError: (err, variables, context) => {
  // Rollback on error
  queryClient.setQueryData(["questions"], context.previous);
},
```

### 5. Progress Tracking
- **Why**: Track user progress accurately
- **How**: Calculate currentQuestionIndex correctly

```typescript
// Calculate total questions answered so far
const calculateProgress = (sections: any[], currentIndex: number, answers: Record<string, number>) => {
  let totalAnswered = 0;
  
  for (let i = 0; i <= currentIndex; i++) {
    const section = sections[i];
    const sectionQuestions = section.questions || [];
    totalAnswered += sectionQuestions.filter(
      q => answers[q.questionId] !== undefined || q.hasAnswered
    ).length;
  }
  
  return totalAnswered;
};
```

### 6. Error Recovery
- **Why**: Handle network failures gracefully
- **How**: Implement retry logic

```typescript
const saveWithRetry = async (data: any, retries = 3) => {
  for (let i = 0; i < retries; i++) {
    try {
      return await saveAnswersMutation.mutateAsync(data);
    } catch (error) {
      if (i === retries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1))); // Exponential backoff
    }
  }
};
```

---

## Complete Reusable Example

### Generic Save Answers Function

```typescript
/**
 * Generic function to save answers to any API
 * @param apiEndpoint - The API endpoint URL
 * @param responseId - The response/assessment ID
 * @param answers - Array of answers to save
 * @param progress - Current progress index
 * @param transformFn - Optional function to transform data format
 */
async function saveAnswersToAPI(
  apiEndpoint: string,
  responseId: string,
  answers: Array<{ questionId: string; answerValue: number }>,
  progress: number,
  transformFn?: (data: any) => any
) {
  // Prepare base payload
  const payload = {
    answers: answers.map(a => ({
      questionId: a.questionId,
      answerValue: a.answerValue,
    })),
    currentQuestionIndex: progress,
  };

  // Transform if function provided
  const finalPayload = transformFn ? transformFn(payload) : payload;

  // Make API call
  const response = await fetch(`${apiEndpoint}/responses/${responseId}/answers`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${getAuthToken()}`, // Your auth method
    },
    body: JSON.stringify(finalPayload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to save answers");
  }

  return response.json();
}

// Usage example
const saveAnswers = async () => {
  try {
    await saveAnswersToAPI(
      "https://api.example.com/rq-resilience",
      responseId,
      currentSectionAnswers,
      currentQuestionIndex
    );
    console.log("Answers saved successfully");
  } catch (error) {
    console.error("Failed to save:", error);
  }
};
```

---

## Summary

### Key Points

1. **Request Format**: 
   ```json
   {
     "answers": [{ "questionId": "string", "answerValue": number }],
     "currentQuestionIndex": number
   }
   ```

2. **Answer Collection**: Store in state as `Record<string, number>`

3. **Preparation**: Filter current section answers, exclude read-only

4. **Validation**: Check required questions before saving

5. **API Call**: POST request with JSON payload

6. **Error Handling**: Show user-friendly messages, handle network errors

7. **Adaptation**: Transform data format for different APIs

### Quick Reference

```typescript
// 1. Collect answers
const answers = { "q1": 7, "q2": 9 };

// 2. Prepare payload
const payload = {
  answers: Object.entries(answers).map(([questionId, answerValue]) => ({
    questionId,
    answerValue,
  })),
  currentQuestionIndex: 2,
};

// 3. Send to API
await fetch("/api/responses/123/answers", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});
```

---

## Conclusion

This documentation provides a complete guide to implementing answer saving functionality. The key is to:

1. **Collect** answers in state as user interacts
2. **Prepare** payload with current section answers
3. **Validate** required questions
4. **Transform** data if API format differs
5. **Send** POST request with proper error handling
6. **Handle** success/error responses appropriately

The implementation can be easily adapted for any API endpoint by modifying the payload structure and transformation logic.

