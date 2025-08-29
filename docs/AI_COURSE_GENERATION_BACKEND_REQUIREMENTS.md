# AI Course Generation Backend Requirements

## Overview
This document outlines the backend requirements for implementing an AI-powered course generation feature that allows users to interactively create and modify course content through a chat interface using OpenAI.

## Current Context
- **URL**: `/admin/courses/content-generator?courseId=97c23885-731c-4357-8324-7c6070f77c9b&title=Accusantium%20aliquid&description=Provident%20perferend`
- **Purpose**: Interactive course generation and modification through AI chat
- **Behavior**: Display only, no immediate saving - user saves when satisfied

## Backend API Endpoints Required

### 1. Course Generation API
**Endpoint**: `POST /api/courses/generate-content`

**Purpose**: Generate initial course outline/content based on user prompt

**Request Body**:
```json
{
  "courseId": "string",
  "title": "string", 
  "description": "string",
  "userPrompt": "string",
  "context": "string" // Optional: previous conversation context
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "generatedContent": {
      "outline": [
        {
          "section": "string",
          "topics": ["string"],
          "description": "string"
        }
      ],
      "learningObjectives": ["string"],
      "prerequisites": ["string"],
      "estimatedDuration": "string",
      "difficultyLevel": "beginner|intermediate|advanced"
    },
    "conversationId": "string", // For maintaining chat context
    "message": "string" // AI response message
  }
}
```

### 2. Course Modification API
**Endpoint**: `POST /api/courses/modify-content`

**Purpose**: Modify existing course content based on user feedback/prompts

**Request Body**:
```json
{
  "courseId": "string",
  "conversationId": "string",
  "userPrompt": "string",
  "currentContent": {
    "outline": [...],
    "learningObjectives": [...],
    "prerequisites": [...],
    "estimatedDuration": "string",
    "difficultyLevel": "string"
  },
  "modificationType": "add_section|remove_section|modify_section|change_difficulty|update_objectives"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "modifiedContent": {
      "outline": [...],
      "learningObjectives": [...],
      "prerequisites": [...],
      "estimatedDuration": "string",
      "difficultyLevel": "string"
    },
    "changes": [
      {
        "type": "string",
        "description": "string",
        "section": "string"
      }
    ],
    "message": "string" // AI explanation of changes
  }
}
```

### 3. Conversation Management API
**Endpoint**: `GET /api/courses/conversation/{conversationId}`

**Purpose**: Retrieve conversation history for context

**Response**:
```json
{
  "success": true,
  "data": {
    "conversationId": "string",
    "courseId": "string",
    "messages": [
      {
        "role": "user|assistant",
        "content": "string",
        "timestamp": "string",
        "contentSnapshot": {} // Course content at that point
      }
    ],
    "currentContent": {
      "outline": [...],
      "learningObjectives": [...],
      "prerequisites": [...],
      "estimatedDuration": "string",
      "difficultyLevel": "string"
    }
  }
}
```

### 4. Save Course Content API
**Endpoint**: `POST /api/courses/{courseId}/save-content`

**Purpose**: Save the final generated/modified course content

**Request Body**:
```json
{
  "content": {
    "outline": [...],
    "learningObjectives": [...],
    "prerequisites": [...],
    "estimatedDuration": "string",
    "difficultyLevel": "string"
  },
  "conversationId": "string"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "courseId": "string",
    "message": "Course content saved successfully",
    "savedAt": "string"
  }
}
```

## OpenAI Integration Requirements

### 1. Prompt Engineering
- **Initial Generation Prompt**: Create comprehensive course outline based on title, description, and user requirements
- **Modification Prompt**: Modify existing content based on user feedback while maintaining consistency
- **Context Management**: Maintain conversation history for coherent modifications

### 2. Response Structure
- **Structured Output**: Ensure AI responses follow consistent JSON structure
- **Content Validation**: Validate generated content meets course standards
- **Error Handling**: Handle cases where AI generates invalid or incomplete content

### 3. Rate Limiting & Cost Management
- **Token Usage Tracking**: Monitor OpenAI API usage and costs
- **Rate Limiting**: Implement appropriate rate limits for API calls
- **Caching**: Cache similar requests to reduce API calls

## Database Schema Requirements

### 1. Course Conversations Table
```sql
CREATE TABLE course_conversations (
  id UUID PRIMARY KEY,
  course_id UUID REFERENCES courses(id),
  conversation_id VARCHAR(255) UNIQUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true
);
```

### 2. Conversation Messages Table
```sql
CREATE TABLE conversation_messages (
  id UUID PRIMARY KEY,
  conversation_id VARCHAR(255) REFERENCES course_conversations(conversation_id),
  role VARCHAR(10) CHECK (role IN ('user', 'assistant')),
  content TEXT,
  content_snapshot JSONB,
  timestamp TIMESTAMP DEFAULT NOW()
);
```

### 3. Course Content Snapshots Table
```sql
CREATE TABLE course_content_snapshots (
  id UUID PRIMARY KEY,
  course_id UUID REFERENCES courses(id),
  conversation_id VARCHAR(255),
  content JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  is_final BOOLEAN DEFAULT false
);
```

## Error Handling Requirements

### 1. API Error Responses
```json
{
  "success": false,
  "error": {
    "code": "string",
    "message": "string",
    "details": {}
  }
}
```

### 2. Common Error Scenarios
- **OpenAI API Errors**: Handle rate limits, token limits, API failures
- **Invalid Course ID**: Return appropriate error for non-existent courses
- **Invalid Content Structure**: Validate AI responses before returning
- **Conversation Not Found**: Handle missing conversation contexts

## Security Requirements

### 1. Authentication & Authorization
- **User Authentication**: Ensure only authorized users can access course generation
- **Course Ownership**: Verify user owns the course being modified
- **API Key Security**: Secure OpenAI API key storage and usage

### 2. Input Validation
- **Prompt Sanitization**: Sanitize user inputs to prevent injection attacks
- **Content Validation**: Validate generated content before display
- **Rate Limiting**: Prevent abuse of AI generation endpoints

## Performance Requirements

### 1. Response Times
- **Initial Generation**: < 30 seconds
- **Modifications**: < 15 seconds
- **Conversation Retrieval**: < 2 seconds

### 2. Caching Strategy
- **Conversation Caching**: Cache active conversations in memory/Redis
- **Content Caching**: Cache generated content to avoid regeneration
- **API Response Caching**: Cache OpenAI responses for similar prompts

## Monitoring & Analytics

### 1. Usage Tracking
- **API Call Metrics**: Track number of generations/modifications per course
- **Token Usage**: Monitor OpenAI token consumption
- **User Behavior**: Track user interaction patterns

### 2. Quality Metrics
- **Content Quality**: Track user satisfaction with generated content
- **Modification Frequency**: Monitor how often users modify generated content
- **Save Rate**: Track percentage of generated content that gets saved

## Integration Points

### 1. Existing Course System
- **Course Model**: Integrate with existing course creation/editing flow
- **Content Storage**: Store final content in existing course structure
- **User Interface**: Integrate with existing course management UI

### 2. Notification System
- **Progress Updates**: Notify users of generation progress
- **Completion Alerts**: Alert users when content is ready
- **Error Notifications**: Notify users of generation failures

## Testing Requirements

### 1. Unit Tests
- **API Endpoint Tests**: Test all endpoints with various inputs
- **OpenAI Integration Tests**: Mock OpenAI responses for testing
- **Error Handling Tests**: Test all error scenarios

### 2. Integration Tests
- **End-to-End Flow**: Test complete course generation workflow
- **Conversation Persistence**: Test conversation history management
- **Content Validation**: Test content structure validation

### 3. Performance Tests
- **Load Testing**: Test API performance under load
- **Concurrent Users**: Test multiple users generating content simultaneously
- **Memory Usage**: Monitor memory usage during content generation

## Deployment Considerations

### 1. Environment Configuration
- **OpenAI API Keys**: Secure configuration for different environments
- **Database Connections**: Configure database connections for conversation storage
- **Caching Configuration**: Set up Redis/memory caching for conversations

### 2. Scaling Strategy
- **Horizontal Scaling**: Plan for scaling API endpoints
- **Database Scaling**: Plan for conversation data growth
- **OpenAI Cost Management**: Implement cost controls and monitoring

## Success Criteria

### 1. Functional Requirements
- ✅ Users can generate initial course content through chat
- ✅ Users can modify generated content through follow-up prompts
- ✅ Conversation context is maintained throughout the session
- ✅ Generated content is displayed but not automatically saved
- ✅ Users can save content when satisfied

### 2. Performance Requirements
- ✅ API response times meet specified targets
- ✅ System handles concurrent users without degradation
- ✅ OpenAI costs are within acceptable limits

### 3. Quality Requirements
- ✅ Generated content is relevant and well-structured
- ✅ Modifications maintain content consistency
- ✅ Error handling provides clear user feedback
- ✅ Security measures prevent unauthorized access 