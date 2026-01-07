import { httpClient } from '@/config/http-client';

export interface AssignmentSubmissionRequirement {
  requirementId: string;
  type: 'file' | 'text' | 'link' | 'code';
  fileName?: string;
  url?: string;
  description?: string;
  content?: string;
}

export interface AssignmentSubmissionMetadata {
  submissionNotes?: string;
  timeSpent?: number; // minutes
}

export interface AssignmentSubmissionRequest {
  courseId: string;
  assignmentPath: string;
  requirementSubmissions: AssignmentSubmissionRequirement[];
  metadata?: AssignmentSubmissionMetadata;
  files?: File[];
}

export interface AssignmentSubmissionResponse {
  success: boolean;
  submissionId: string;
  message: string;
}

export interface AssignmentRequirementResult {
  requirementId: string;
  type: 'file' | 'text' | 'link' | 'code';
  details: {
    fileName?: string;
    uploadUrl?: string;
    url?: string;
    description?: string;
    content?: string;
  };
}

export interface AssignmentSubmissionMetadata {
  submissionNotes?: string;
  timeSpent?: number;
}

export interface AssignmentSubmission {
  assignmentInstanceId: string;
  courseId: string;
  assignmentPath: string;
  status: 'submitted' | 'graded' | 'returned';
  submittedAt: string;
  submissionContext: {
    attemptNumber: number;
    maxAttempts: number;
    isLate: boolean;
    timeRemaining: number;
  };
  requirementResults: AssignmentRequirementResult[];
  grading: {
    grade?: number;
    feedback?: string;
    gradedAt?: string;
    gradedBy?: string;
  } | null;
}

export interface AssignmentSubmissionStats {
  totalSubmissions: number;
  submittedCount: number;
  gradedCount: number;
  maxAttempts: number;
  remainingAttempts: number;
  canSubmit: boolean;
  isLate: boolean;
}

export interface AssignmentWithSubmissions {
  assignment: any;
  userSubmissions: AssignmentSubmission[];
  submissionStats: AssignmentSubmissionStats;
}

export const assignmentSubmissionApi = {
  async submitAssignment(request: AssignmentSubmissionRequest): Promise<AssignmentSubmissionResponse> {
    const formData = new FormData();

    // Assignment identification
    formData.append('courseId', request.courseId);
    formData.append('assignmentPath', request.assignmentPath);

    // Requirement submissions as JSON string
    formData.append('requirementSubmissions', JSON.stringify(request.requirementSubmissions));

    // Optional metadata
    if (request.metadata) {
      formData.append('metadata', JSON.stringify(request.metadata));
    }

    // Files (if any)
    if (request.files && request.files.length > 0) {
      request.files.forEach((file, index) => {
        formData.append('files', file);
      });
    }

    try {
      const response = await httpClient.post(
        `/assignments/${request.courseId}/assignments/${encodeURIComponent(request.assignmentPath)}/submit`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error('Assignment submission error:', error);
      throw new Error('Failed to submit assignment. Please try again.');
    }
  },

  async getAssignmentWithSubmissions(courseId: string, assignmentPath: string): Promise<AssignmentWithSubmissions> {
    try {
      console.log('Fetching assignment with submissions:', { courseId, assignmentPath });
      
      const response = await httpClient.get(
        `/assignments/${courseId}/assignments/${encodeURIComponent(assignmentPath)}`
      );

      console.log('Assignment API response:', response.data);
      
      // Handle the nested response structure
      const apiData = response.data;
      if (apiData.code === 200 && apiData.data) {
        return {
          assignment: apiData.data.assignment,
          userSubmissions: apiData.data.userSubmissions || [],
          submissionStats: apiData.data.submissionStats
        };
      } else {
        throw new Error(apiData.message || 'Failed to fetch assignment details');
      }
    } catch (error) {
      console.error('Assignment fetch error:', error);
      throw new Error('Failed to fetch assignment details. Please try again.');
    }
  },

  async getSubmissionsOnly(courseId: string, assignmentPath: string): Promise<AssignmentSubmission[]> {
    try {
      const response = await httpClient.get(
        `/courses/${courseId}/assignments/${encodeURIComponent(assignmentPath)}/submissions`
      );

      return response.data;
    } catch (error) {
      console.error('Submissions fetch error:', error);
      throw new Error('Failed to fetch submissions. Please try again.');
    }
  },
};
