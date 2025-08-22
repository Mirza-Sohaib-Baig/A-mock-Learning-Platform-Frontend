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
  UpdateProfileRequest,
  UserProfile,
} from "@/types/profile";

const BASE_URL = "/profile";

export class ProfileAPI {
  // Profile Questions & Answers
  static async getProfileQuestions(): Promise<{ data: ProfileQuestion[] }> {
    const response = await httpClient.get(`${BASE_URL}/questions`);
    return response.data;
  }

  static async getUserAnswers(): Promise<{ data: ProfileQuestionAnswer[] }> {
    const response = await httpClient.get(`${BASE_URL}/questions/answers`);
    return response.data;
  }

  static async answerQuestion(data: AnswerQuestionRequest): Promise<ProfileQuestionAnswer> {
    const response = await httpClient.post(`${BASE_URL}/questions/answer`, data);
    return response.data;
  }

  static async updateAnswer(answerId: string, data: AnswerQuestionRequest): Promise<ProfileQuestionAnswer> {
    const response = await httpClient.put(`${BASE_URL}/questions/answer/${answerId}`, data);
    return response.data;
  }

  // Basic Profile
  static async getProfile(): Promise<UserProfile> {
    const response = await httpClient.get(BASE_URL);
    return response.data;
  }

  static async updateProfile(data: UpdateProfileRequest): Promise<UserProfile> {
    const response = await httpClient.put(BASE_URL, data);
    return response.data;
  }

  // Career Objectives
  static async getCareerObjectives(): Promise<CareerObjective[]> {
    const response = await httpClient.get(`${BASE_URL}/career-objectives`);
    return response.data;
  }

  static async createCareerObjective(data: CreateCareerObjectiveRequest): Promise<CareerObjective> {
    const response = await httpClient.post(`${BASE_URL}/career-objectives`, data);
    return response.data;
  }

  static async updateCareerObjective(objectiveId: string, data: CreateCareerObjectiveRequest): Promise<CareerObjective> {
    const response = await httpClient.put(`${BASE_URL}/career-objectives/${objectiveId}`, data);
    return response.data;
  }

  static async deleteCareerObjective(objectiveId: string): Promise<void> {
    await httpClient.delete(`${BASE_URL}/career-objectives/${objectiveId}`);
  }

  // Learning Goals
  static async getLearningGoals(): Promise<LearningGoal[]> {
    const response = await httpClient.get(`${BASE_URL}/learning-goals`);
    return response.data;
  }

  static async createLearningGoal(data: CreateLearningGoalRequest): Promise<LearningGoal> {
    const response = await httpClient.post(`${BASE_URL}/learning-goals`, data);
    return response.data;
  }

  static async updateLearningGoal(goalId: string, data: CreateLearningGoalRequest): Promise<LearningGoal> {
    const response = await httpClient.put(`${BASE_URL}/learning-goals/${goalId}`, data);
    return response.data;
  }

  static async deleteLearningGoal(goalId: string): Promise<void> {
    await httpClient.delete(`${BASE_URL}/learning-goals/${goalId}`);
  }

  // Employment History
  static async getEmploymentHistory(): Promise<EmploymentHistory[]> {
    const response = await httpClient.get(`${BASE_URL}/employment-history`);
    return response.data;
  }

  static async createEmployment(data: CreateEmploymentRequest): Promise<EmploymentHistory> {
    const response = await httpClient.post(`${BASE_URL}/employment-history`, data);
    return response.data;
  }

  static async updateEmployment(employmentId: string, data: CreateEmploymentRequest): Promise<EmploymentHistory> {
    const response = await httpClient.put(`${BASE_URL}/employment-history/${employmentId}`, data);
    return response.data;
  }

  static async deleteEmployment(employmentId: string): Promise<void> {
    await httpClient.delete(`${BASE_URL}/employment-history/${employmentId}`);
  }

  // Certificates
  static async getCertificates(): Promise<Certificate[]> {
    const response = await httpClient.get(`${BASE_URL}/certificates`);
    return response.data;
  }

  static async createCertificate(data: CreateCertificateRequest): Promise<Certificate> {
    const response = await httpClient.post(`${BASE_URL}/certificates`, data);
    return response.data;
  }

  static async updateCertificate(certificateId: string, data: CreateCertificateRequest): Promise<Certificate> {
    const response = await httpClient.put(`${BASE_URL}/certificates/${certificateId}`, data);
    return response.data;
  }

  static async deleteCertificate(certificateId: string): Promise<void> {
    await httpClient.delete(`${BASE_URL}/certificates/${certificateId}`);
  }

  // Profile Completion
  static async getProfileCompletion(): Promise<ProfileCompletion> {
    const response = await httpClient.get(`${BASE_URL}/completion`);
    return response.data;
  }

  static async getCompleteProfile(): Promise<CompleteProfile> {
    const response = await httpClient.get(`${BASE_URL}/complete`);
    return response.data;
  }
} 