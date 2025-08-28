# AI-Powered Question Suggestion Feature

## Overview

This feature enhances the exam creation process by providing AI-powered question suggestions based on the selected course. When creating questions for exams, users can now click an "AI Help" button to generate relevant questions using OpenAI.

## Features

### 1. AI Help Button
- Located in the "Create New Question" dialog header
- Only appears when course information is available
- Opens a dedicated AI suggestions dialog

### 2. AI Suggestions Dialog
- **Filters**: Question type, difficulty, category, number of questions
- **Generate Button**: Triggers AI question generation
- **Question Display**: Shows generated questions with:
  - Question text
  - Multiple choice options (A, B, C, D)
  - Correct answer
  - Explanation
  - Difficulty and category badges

### 3. Question Actions
- **Copy to Clipboard**: Copies question in formatted text
- **Use This Question**: Automatically adds the question to the exam and closes Create Question dialog
- **Bulk Selection**: Select multiple questions and add them all at once
- **Select All/Clear Selection**: Quick actions for managing selections
- **Auto-close**: Create Question dialog automatically closes after adding questions

## Implementation Details

### Files Created/Modified

#### New Files:
- `src/services/ai-service.ts` - AI service for OpenAI integration
- `src/app/(admin-dashboard)/admin/exams/_components/ai-help-dialog.tsx` - AI suggestions dialog
- `src/lib/course-utils.ts` - Course information utilities

#### Modified Files:
- `src/app/(admin-dashboard)/admin/exams/_components/create-question-dialog.tsx` - Added AI Help button
- `src/app/(admin-dashboard)/admin/exams/_components/questions-header.tsx` - Added course info props
- Exam pages (proctored, practice-assignment) - Added course info passing

### API Integration

The feature now uses the real backend AI API:

```typescript
// Real API call to backend OpenAI integration
const response = await AIService.generateQuestionSuggestions(request);

// Health check to verify AI service availability
const isAvailable = await AIService.checkAIHealth();
```

### Course Information Flow

1. User selects course in exam details tab
2. Course information is stored in component state
3. Course info is passed to QuestionsHeader component
4. QuestionsHeader passes course info to CreateQuestionDialog
5. CreateQuestionDialog shows AI Help button with course context
6. AI Help dialog uses course info to generate relevant questions

## Usage

### For Users:
1. Create a new exam (Proctored or Practice Assignment)
2. Fill in exam details including course selection
3. Navigate to the "Questions" tab
4. Click "Create Question"
5. Click "AI Help" button in the dialog header
6. Configure filters and click "Generate Questions"
7. Review suggestions and:
   - **Single Question**: Click "Use This Question" to add one question
   - **Multiple Questions**: Select questions using checkboxes, then click "Add Selected"
   - **All Questions**: Use "Select All" then "Add Selected"
   - **Copy**: Use "Copy" button to copy question text to clipboard

### For Developers:
1. The AI service integrates with the backend OpenAI API
2. Authentication is handled via JWT tokens
3. Rate limiting is managed by the backend
4. Health checks ensure service availability

## Configuration

### Backend Requirements
The backend must have the AI module configured with:
```
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4
OPENAI_MAX_TOKENS=2000
OPENAI_TEMPERATURE=0.7
AI_REQUEST_TIMEOUT_MS=30000
```

### Backend Integration
The feature integrates with the backend AI module:
- Real OpenAI API integration via backend
- JWT authentication required
- Rate limiting (10 requests per minute)
- Health check endpoint for service status
- Comprehensive error handling
- **Consistent Payload**: Uses same payload structure as Create Question dialog
- **Category Sync**: Uses same categories as Create Question dialog

## Future Enhancements

1. **Real OpenAI Integration**: Replace mock data with actual OpenAI API calls
2. **Question Templates**: Pre-defined question templates for different subjects
3. **Bulk Generation**: Generate multiple questions at once
4. **Question Quality Scoring**: AI-powered question quality assessment
5. **Subject-Specific Prompts**: Tailored prompts for different academic subjects

## Technical Notes

- The feature gracefully degrades when course information is not available
- All AI interactions include proper error handling
- The UI is responsive and works on mobile devices
- Question form population preserves existing form validation
- Copy functionality uses the browser's clipboard API with fallback 