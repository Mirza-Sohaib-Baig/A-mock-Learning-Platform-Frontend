import { httpClient } from "@/config/http-client";
import {
  AssessmentsListResponse,
  AssessmentsQueryParams,
  CreateAssessmentDto,
  CreateQuestionDto,
  CreateSectionDto,
  ReorderQuestionsDto,
  RQAssessmentAnswer,
  RQAssessmentQuestion,
  RQAssessmentResponse,
  RQAssessmentSection,
  RQResilienceAssessment,
  SaveAnswersDto,
  UpdateAssessmentDto,
  UpdateQuestionDto,
  UpdateSectionDto,
} from "@/types/rq-resilience";

const BASE_URL = "/rq-resilience";

// Assessment Management APIs (Admin Only)
export const rqResilienceApi = {
  // Assessment CRUD
  assessments: {
    /**
     * Create a new assessment
     */
    create: async (
      data: CreateAssessmentDto
    ): Promise<RQResilienceAssessment> => {
      const response = await httpClient.post(`${BASE_URL}/assessments`, data);
      return response.data.data || response.data;
    },

    /**
     * Get all assessments with optional filters
     */
    getAll: async (
      params?: AssessmentsQueryParams
    ): Promise<AssessmentsListResponse> => {
      const response = await httpClient.get(`${BASE_URL}/assessments`, {
        params,
      });
      return response.data.data || response.data;
    },

    /**
     * Get assessment by ID
     */
    getById: async (assessmentId: string): Promise<RQResilienceAssessment> => {
      const response = await httpClient.get(
        `${BASE_URL}/assessments/${assessmentId}`
      );
      return response.data.data || response.data;
    },

    /**
     * Update assessment
     */
    update: async (
      assessmentId: string,
      data: UpdateAssessmentDto
    ): Promise<RQResilienceAssessment> => {
      const response = await httpClient.patch(
        `${BASE_URL}/assessments/${assessmentId}`,
        data
      );
      return response.data.data || response.data;
    },

    /**
     * Delete assessment
     */
    delete: async (assessmentId: string): Promise<void> => {
      await httpClient.delete(`${BASE_URL}/assessments/${assessmentId}`);
    },

    /**
     * Publish assessment
     */
    publish: async (assessmentId: string): Promise<RQResilienceAssessment> => {
      const response = await httpClient.post(
        `${BASE_URL}/assessments/${assessmentId}/publish`
      );
      return response.data.data || response.data;
    },

    /**
     * Preview assessment
     */
    preview: async (assessmentId: string): Promise<RQResilienceAssessment> => {
      const response = await httpClient.get(
        `${BASE_URL}/assessments/${assessmentId}/preview`
      );
      return response.data.data || response.data;
    },

    /**
     * Assign assessment to organizations
     */
    assignToOrganizations: async (
      assessmentId: string,
      organizationIds: string[]
    ): Promise<RQResilienceAssessment> => {
      const response = await httpClient.patch(
        `${BASE_URL}/assessments/${assessmentId}`,
        { organizationIds }
      );
      return response.data.data || response.data;
    },
  },

  // Section Management APIs (Admin Only)
  sections: {
    /**
     * Create a new section
     */
    create: async (
      assessmentId: string,
      data: CreateSectionDto
    ): Promise<RQAssessmentSection> => {
      const response = await httpClient.post(
        `${BASE_URL}/assessments/${assessmentId}/sections`,
        data
      );
      return response.data.data || response.data;
    },

    /**
     * Update section
     */
    update: async (
      sectionId: string,
      data: UpdateSectionDto
    ): Promise<RQAssessmentSection> => {
      const response = await httpClient.patch(
        `${BASE_URL}/sections/${sectionId}`,
        data
      );
      return response.data.data || response.data;
    },

    /**
     * Update section
     */
    update: async (
      sectionId: string,
      data: UpdateSectionDto
    ): Promise<RQAssessmentSection> => {
      const response = await httpClient.patch(
        `${BASE_URL}/sections/${sectionId}`,
        data
      );
      return response.data.data || response.data;
    },

    /**
     * Delete section
     */
    delete: async (sectionId: string): Promise<void> => {
      await httpClient.delete(`${BASE_URL}/sections/${sectionId}`);
    },

    /**
     * Reorder sections in an assessment
     */
    reorder: async (
      assessmentId: string,
      sectionOrders: { sectionId: string; order: number }[]
    ): Promise<void> => {
      // Update each section's order
      await Promise.all(
        sectionOrders.map(({ sectionId, order }) =>
          httpClient.patch(`${BASE_URL}/sections/${sectionId}`, { order })
        )
      );
    },
  },

  // Question Management APIs (Admin Only)
  questions: {
    /**
     * Create a new question
     */
    create: async (
      sectionId: string,
      data: CreateQuestionDto
    ): Promise<RQAssessmentQuestion> => {
      const response = await httpClient.post(
        `${BASE_URL}/sections/${sectionId}/questions`,
        data
      );
      return response.data.data || response.data;
    },

    /**
     * Update question
     */
    update: async (
      questionId: string,
      data: UpdateQuestionDto
    ): Promise<RQAssessmentQuestion> => {
      const response = await httpClient.patch(
        `${BASE_URL}/questions/${questionId}`,
        data
      );
      return response.data.data || response.data;
    },

    /**
     * Delete question
     */
    delete: async (questionId: string): Promise<void> => {
      await httpClient.delete(`${BASE_URL}/questions/${questionId}`);
    },

    /**
     * Reorder questions in a section
     */
    reorder: async (
      sectionId: string,
      data: ReorderQuestionsDto
    ): Promise<void> => {
      await httpClient.patch(
        `${BASE_URL}/sections/${sectionId}/questions/reorder`,
        data
      );
    },
  },

  // Learner Response APIs
  responses: {
    /**
     * Start an assessment
     */
    start: async (assessmentId: string): Promise<RQAssessmentResponse> => {
      const response = await httpClient.post(
        `${BASE_URL}/assessments/${assessmentId}/start`
      );
      return response.data.data || response.data;
    },

    /**
     * Set career stage
     */
    setCareerStage: async (
      responseId: string,
      careerStage: string
    ): Promise<RQAssessmentResponse> => {
      const response = await httpClient.post(
        `${BASE_URL}/responses/${responseId}/career-stage`,
        { careerStage }
      );
      return response.data.data || response.data;
    },

    /**
     * Save answers
     */
    saveAnswers: async (
      responseId: string,
      data: {
        answers: Array<{ questionId: string; answerValue: number }>;
        currentQuestionIndex: number;
      }
    ): Promise<RQAssessmentAnswer[]> => {
      const response = await httpClient.post(
        `${BASE_URL}/responses/${responseId}/answers`,
        data
      );
      return response.data.data || response.data;
    },

    /**
     * Submit assessment
     */
    submit: async (responseId: string): Promise<RQAssessmentResponse> => {
      const response = await httpClient.post(
        `${BASE_URL}/responses/${responseId}/submit`
      );
      return response.data.data || response.data;
    },

    /**
     * Get response by ID (with full details including answers and scores)
     */
    getById: async (responseId: string): Promise<RQAssessmentResponse> => {
      const response = await httpClient.get(
        `${BASE_URL}/responses/${responseId}`
      );
      return response.data.data || response.data;
    },
  },

  // Learner-specific APIs
  learner: {
    /**
     * Get available assessments for learner
     */
    getAvailableAssessments: async (): Promise<RQResilienceAssessment[]> => {
      const response = await httpClient.get(
        `${BASE_URL}/learner/assessments`
      );
      return response.data.data || response.data;
    },

    /**
     * Check if user has a response for an assessment
     */
    checkAssessmentResponse: async (
      assessmentId: string
    ): Promise<{
      hasResponse: boolean;
      response?: {
        responseId: string;
        status: string;
        startedAt: string;
        submittedAt?: string;
        careerStage?: string;
        hasAnswers: boolean;
        answerCount: number;
        isCompleted: boolean;
      };
    }> => {
      const response = await httpClient.get(
        `${BASE_URL}/learner/assessments/${assessmentId}/response`
      );
      return response.data.data || response.data;
    },

    /**
     * Get assessment overview for learner
     */
    getAssessmentOverview: async (
      assessmentId: string
    ): Promise<RQResilienceAssessment> => {
      const response = await httpClient.get(
        `${BASE_URL}/learner/assessments/${assessmentId}/overview`
      );
      return response.data.data || response.data;
    },

    /**
     * Get questions with progress for a response
     */
    getResponseQuestions: async (
      responseId: string
    ): Promise<any> => {
      const response = await httpClient.get(
        `${BASE_URL}/learner/responses/${responseId}/questions`
      );
      return response.data.data || response.data;
    },

    /**
     * Get results for a response
     */
    getResponseResults: async (
      responseId: string
    ): Promise<any> => {
      const response = await httpClient.get(
        `${BASE_URL}/learner/responses/${responseId}/results`
      );
      return response.data.data || response.data;
    },

    /**
     * Get scores for a response
     */
    getResponseScores: async (
      responseId: string
    ): Promise<any> => {
      const response = await httpClient.get(
        `${BASE_URL}/learner/responses/${responseId}/scores`
      );
      return response.data.data || response.data;
    },

    /**
     * Get questions with answers for a response (for report)
     */
    getQuestionsWithAnswers: async (
      responseId: string
    ): Promise<{
      overallResilienceIndex: number;
      sections: Array<{
        sectionName: string;
        score: number;
        questions: Array<{
          questionText: string;
          response: number;
        }>;
      }>;
    }> => {
      const response = await httpClient.get(
        `${BASE_URL}/learner/responses/${responseId}/questions-with-answers`
      );
      return response.data.data || response.data;
    },
  },
};
