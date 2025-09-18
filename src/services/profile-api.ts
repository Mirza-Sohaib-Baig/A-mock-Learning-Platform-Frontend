import { httpClient } from "@/config/http-client";
import {
    AnswerQuestionRequest,
    CareerObjective,
    Certificate,
    CompleteProfile,
    CreateCareerObjectiveRequest,
    CreateCertificateRequest,
    CreateEmploymentRequest,
    CreateLearningGoalRequest,
    EmploymentHistory,
    LearningGoal,
    ProfileCompletion,
    ProfileQuestion,
    ProfileQuestionAnswer,
    ProfileSectionVisibility,
    PublicUserProfile,
    UpdateProfileRequest,
    UpdateProfileVisibilityRequest,
    UserProfile,
} from "@/types/profile";

const BASE_URL = "/profile";

export class ProfileAPI {
  // Profile Questions & Answers
  static async getProfileQuestions(): Promise<{ data: ProfileQuestion[] }> {
    try {
      const response = await httpClient.get(`${BASE_URL}/questions`);
      return response.data;
    } catch (error) {
      console.error("Error fetching profile questions:", error);
      throw error;
    }
  }

  static async getUserAnswers(): Promise<{ data: ProfileQuestionAnswer[] }> {
    try {
      const response = await httpClient.get(`${BASE_URL}/questions/answers`);
      return response.data;
    } catch (error) {
      console.error("Error fetching user answers:", error);
      throw error;
    }
  }

  static async answerQuestion(data: AnswerQuestionRequest): Promise<{ data: ProfileQuestionAnswer }> {
    try {
      const response = await httpClient.post(`${BASE_URL}/questions/answer`, data);
      return response.data;
    } catch (error) {
      console.error("Error answering question:", error);
      throw error;
    }
  }

  static async updateAnswer(answerId: string, data: AnswerQuestionRequest): Promise<{ data: ProfileQuestionAnswer }> {
    try {
      const response = await httpClient.put(`${BASE_URL}/questions/answer/${answerId}`, data);
      return response.data;
    } catch (error) {
      console.error("Error updating answer:", error);
      throw error;
    }
  }

  // Basic Profile
  static async getProfile(): Promise<{ data: UserProfile }> {
    try {
      const response = await httpClient.get(BASE_URL);
      return response.data;
    } catch (error) {
      console.error("Error fetching profile:", error);
      throw error;
    }
  }

  static async updateProfile(data: UpdateProfileRequest): Promise<{ data: UserProfile }> {
    try {
      const response = await httpClient.put(BASE_URL, data);
      return response.data;
    } catch (error) {
      console.error("Error updating profile:", error);
      throw error;
    }
  }

  // Career Objectives
  static async getCareerObjectives(): Promise<{ data: CareerObjective[] }> {
    try {
      const response = await httpClient.get(`${BASE_URL}/career-objectives`);
      return response.data;
    } catch (error) {
      console.error("Error fetching career objectives:", error);
      throw error;
    }
  }

  static async createCareerObjective(data: CreateCareerObjectiveRequest): Promise<{ data: CareerObjective }> {
    try {
      const response = await httpClient.post(`${BASE_URL}/career-objectives`, data);
      return response.data;
    } catch (error) {
      console.error("Error creating career objective:", error);
      throw error;
    }
  }

  static async updateCareerObjective(objectiveId: string, data: CreateCareerObjectiveRequest): Promise<{ data: CareerObjective }> {
    try {
      const response = await httpClient.put(`${BASE_URL}/career-objectives/${objectiveId}`, data);
      return response.data;
    } catch (error) {
      console.error("Error updating career objective:", error);
      throw error;
    }
  }

  static async deleteCareerObjective(objectiveId: string): Promise<void> {
    try {
      await httpClient.delete(`${BASE_URL}/career-objectives/${objectiveId}`);
    } catch (error) {
      console.error("Error deleting career objective:", error);
      throw error;
    }
  }

  // Learning Goals
  static async getLearningGoals(): Promise<{ data: LearningGoal[] }> {
    try {
      const response = await httpClient.get(`${BASE_URL}/learning-goals`);
      return response.data;
    } catch (error) {
      console.error("Error fetching learning goals:", error);
      throw error;
    }
  }

  static async createLearningGoal(data: CreateLearningGoalRequest): Promise<{ data: LearningGoal }> {
    try {
      const response = await httpClient.post(`${BASE_URL}/learning-goals`, data);
      return response.data;
    } catch (error) {
      console.error("Error creating learning goal:", error);
      throw error;
    }
  }

  static async updateLearningGoal(goalId: string, data: CreateLearningGoalRequest): Promise<{ data: LearningGoal }> {
    try {
      const response = await httpClient.put(`${BASE_URL}/learning-goals/${goalId}`, data);
      return response.data;
    } catch (error) {
      console.error("Error updating learning goal:", error);
      throw error;
    }
  }

  static async deleteLearningGoal(goalId: string): Promise<void> {
    try {
      await httpClient.delete(`${BASE_URL}/learning-goals/${goalId}`);
    } catch (error) {
      console.error("Error deleting learning goal:", error);
      throw error;
    }
  }

  // Employment History
  static async getEmploymentHistory(): Promise<{ data: EmploymentHistory[] }> {
    try {
      const response = await httpClient.get(`${BASE_URL}/employment-history`);
      return response.data;
    } catch (error) {
      console.error("Error fetching employment history:", error);
      throw error;
    }
  }

  static async createEmployment(data: CreateEmploymentRequest): Promise<{ data: EmploymentHistory }> {
    try {
      const response = await httpClient.post(`${BASE_URL}/employment-history`, data);
      return response.data;
    } catch (error) {
      console.error("Error creating employment:", error);
      throw error;
    }
  }

  static async updateEmployment(employmentId: string, data: CreateEmploymentRequest): Promise<{ data: EmploymentHistory }> {
    try {
      const response = await httpClient.put(`${BASE_URL}/employment-history/${employmentId}`, data);
      return response.data;
    } catch (error) {
      console.error("Error updating employment:", error);
      throw error;
    }
  }

  static async deleteEmployment(employmentId: string): Promise<void> {
    try {
      await httpClient.delete(`${BASE_URL}/employment-history/${employmentId}`);
    } catch (error) {
      console.error("Error deleting employment:", error);
      throw error;
    }
  }

  // Certificates - Temporarily disabled until backend endpoint is ready
  static async getCertificates(): Promise<{ data: Certificate[] }> {
    // Return empty array until backend endpoint is implemented
    return { data: [] };
  }

  static async createCertificate(data: CreateCertificateRequest): Promise<{ data: Certificate }> {
    // Temporarily disabled
    throw new Error("Certificates functionality is temporarily disabled");
  }

  static async updateCertificate(certificateId: string, data: CreateCertificateRequest): Promise<{ data: Certificate }> {
    // Temporarily disabled
    throw new Error("Certificates functionality is temporarily disabled");
  }

  static async deleteCertificate(certificateId: string): Promise<{ data: boolean }> {
    try {
      const response = await httpClient.delete(`${BASE_URL}/certificates/${certificateId}`);
      return response.data;
    } catch (error) {
      console.error("Error deleting certificate:", error);
      throw error;
    }
  }

  // Resume Management
  static async uploadResume(file: File, title: string, description?: string): Promise<{ data: any }> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', title);
      if (description) {
        formData.append('description', description);
      }

      const response = await httpClient.post(`${BASE_URL}/resume/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error("Error uploading resume:", error);
      throw error;
    }
  }

  static async getResume(): Promise<{ data: any }> {
    try {
      const response = await httpClient.get(`${BASE_URL}/resume`);
      return response.data;
    } catch (error) {
      console.error("Error fetching resume:", error);
      throw error;
    }
  }

  static async deleteResume(): Promise<{ data: boolean }> {
    try {
      const response = await httpClient.delete(`${BASE_URL}/resume`);
      return response.data;
    } catch (error) {
      console.error("Error deleting resume:", error);
      throw error;
    }
  }

  // Profile & Banner Image Management
  static async uploadProfileImage(file: File): Promise<{ data: any }> {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await httpClient.post(`${BASE_URL}/image/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error("Error uploading profile image:", error);
      throw error;
    }
  }

  static async uploadBannerImage(file: File): Promise<{ data: any }> {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await httpClient.post(`${BASE_URL}/banner/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error("Error uploading banner image:", error);
      throw error;
    }
  }

  static async getProfileImage(): Promise<{ data: any }> {
    try {
      const response = await httpClient.get(`${BASE_URL}/image`);
      return response.data;
    } catch (error) {
      console.error("Error fetching profile image:", error);
      throw error;
    }
  }

  static async getBannerImage(): Promise<{ data: any }> {
    try {
      const response = await httpClient.get(`${BASE_URL}/banner`);
      return response.data;
    } catch (error) {
      console.error("Error fetching banner image:", error);
      throw error;
    }
  }

  static async deleteProfileImage(): Promise<{ data: boolean }> {
    try {
      const response = await httpClient.delete(`${BASE_URL}/image`);
      return response.data;
    } catch (error) {
      console.error("Error deleting profile image:", error);
      throw error;
    }
  }

  static async deleteBannerImage(): Promise<{ data: boolean }> {
    try {
      const response = await httpClient.delete(`${BASE_URL}/banner`);
      return response.data;
    } catch (error) {
      console.error("Error deleting banner image:", error);
      throw error;
    }
  }

  // Profile Completion
  static async getProfileCompletion(): Promise<{ data: ProfileCompletion }> {
    try {
      const response = await httpClient.get(`${BASE_URL}/completion`);
      return response.data;
    } catch (error) {
      console.error("Error fetching profile completion:", error);
      throw error;
    }
  }

  static async getCompleteProfile(): Promise<{ data: CompleteProfile }> {
    try {
      const response = await httpClient.get(`${BASE_URL}/complete`);
      return response.data;
    } catch (error) {
      console.error("Error fetching complete profile:", error);
      throw error;
    }
  }

  // Data Management
  static async downloadUserData(): Promise<Blob> {
    try {
      const response = await httpClient.get(`${BASE_URL}/download-data`, {
        responseType: 'blob',
        headers: {
          'Accept': 'application/pdf',
        },
      });
      return response.data;
    } catch (error) {
      console.error("Error downloading user data:", error);
      throw error;
    }
  }

  // Profile Visibility Management
  static async updateProfileVisibility(data: UpdateProfileVisibilityRequest): Promise<{ data: UserProfile }> {
    try {
      const response = await httpClient.put(`${BASE_URL}/visibility`, data);
      return response.data;
    } catch (error) {
      console.error("Error updating profile visibility:", error);
      throw error;
    }
  }

  static async getPublicUserProfile(userId: string): Promise<{ data: PublicUserProfile }> {
    try {
      const response = await httpClient.get(`${BASE_URL}/user/${userId}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching public user profile:", error);
      throw error;
    }
  }

  static async checkProfileSectionVisibility(userId: string, section: string): Promise<{ data: ProfileSectionVisibility }> {
    try {
      const response = await httpClient.get(`${BASE_URL}/visibility/${userId}/${section}`);
      return response.data;
    } catch (error) {
      console.error("Error checking profile section visibility:", error);
      throw error;
    }
  }
} 