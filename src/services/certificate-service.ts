import { httpClient } from "@/config/http-client";

// Certificate Types
export interface Certificate {
  id: string;
  learnerId: string;
  courseId: string;
  courseTitle: string;
  learnerName: string;
  completionDate: string;
  issueDate: string;
  score?: number;
  grade?: string;
  certificateNumber: string;
  verificationCode: string;
  status: 'issued' | 'revoked' | 'pending';
  metadata: {
    totalTimeSpent: number;
    lessonsCompleted: number;
    averageScore: number;
    completionRate: number;
    issuedBy: string;
    validUntil?: string;
  };
  downloadUrl?: string;
  verificationUrl: string;
}

export interface CertificateTemplate {
  id: string;
  name: string;
  description: string;
  templateType: 'completion' | 'achievement' | 'participation';
  design: {
    backgroundColor: string;
    textColor: string;
    primaryColor: string;
    secondaryColor: string;
    logoUrl?: string;
    backgroundImageUrl?: string;
    fontFamily: string;
  };
  layout: {
    title: string;
    subtitle?: string;
    learnerName: string;
    courseName: string;
    completionDate: string;
    score?: string;
    certificateNumber: string;
    verificationCode: string;
    issuerName: string;
    issuerSignature?: string;
  };
  requirements: {
    minCompletionRate: number;
    minScore?: number;
    minTimeSpent?: number;
    requiredLessons?: string[];
  };
}

export interface CertificateIssueRequest {
  courseId: string;
  learnerId?: string; // If not provided, uses current user
  templateId?: string; // If not provided, uses default template
  customData?: {
    score?: number;
    grade?: string;
    additionalInfo?: Record<string, any>;
  };
  autoIssue?: boolean; // Automatically issue if requirements are met
}

export interface CertificateVerification {
  isValid: boolean;
  certificate?: Certificate;
  error?: string;
  verificationDate: string;
}

// Certificate Service
export class CertificateService {
  
  // Issue a certificate
  static async issueCertificate(request: CertificateIssueRequest): Promise<Certificate> {
    try {
      const response = await httpClient.post('/certificates/issue', request);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error issuing certificate:', error);
      throw new Error(error.response?.data?.message || 'Failed to issue certificate');
    }
  }

  // Get learner's certificates
  static async getLearnerCertificates(learnerId?: string): Promise<Certificate[]> {
    try {
      const endpoint = learnerId 
        ? `/certificates/learner/${learnerId}`
        : '/certificates/learner/me';
      const response = await httpClient.get(endpoint);
      return response.data.data || response.data || [];
    } catch (error: any) {
      console.error('Error fetching learner certificates:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch certificates');
    }
  }

  // Get certificate by ID
  static async getCertificate(certificateId: string): Promise<Certificate> {
    try {
      const response = await httpClient.get(`/certificates/${certificateId}`);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching certificate:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch certificate');
    }
  }

  // Verify certificate
  static async verifyCertificate(verificationCode: string): Promise<CertificateVerification> {
    try {
      const response = await httpClient.get(`/certificates/verify/${verificationCode}`);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error verifying certificate:', error);
      return {
        isValid: false,
        error: error.response?.data?.message || 'Certificate verification failed',
        verificationDate: new Date().toISOString()
      };
    }
  }

  // Download certificate PDF
  static async downloadCertificate(certificateId: string): Promise<Blob> {
    try {
      const response = await httpClient.get(`/certificates/${certificateId}/download`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error: any) {
      console.error('Error downloading certificate:', error);
      throw new Error(error.response?.data?.message || 'Failed to download certificate');
    }
  }

  // Check if learner is eligible for certificate
  static async checkEligibility(courseId: string, learnerId?: string): Promise<{
    eligible: boolean;
    requirements: {
      completionRate: number;
      requiredCompletionRate: number;
      score?: number;
      requiredScore?: number;
      timeSpent: number;
      requiredTimeSpent?: number;
    };
    missingRequirements: string[];
  }> {
    try {
      const endpoint = learnerId 
        ? `/certificates/courses/${courseId}/eligibility/${learnerId}`
        : `/certificates/courses/${courseId}/eligibility`;
      const response = await httpClient.get(endpoint);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error checking certificate eligibility:', error);
      throw new Error(error.response?.data?.message || 'Failed to check eligibility');
    }
  }

  // Get certificate templates
  static async getCertificateTemplates(): Promise<CertificateTemplate[]> {
    try {
      const response = await httpClient.get('/certificates/templates');
      return response.data.data || response.data || [];
    } catch (error: any) {
      console.error('Error fetching certificate templates:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch certificate templates');
    }
  }

  // Create certificate template
  static async createCertificateTemplate(template: Omit<CertificateTemplate, 'id'>): Promise<CertificateTemplate> {
    try {
      const response = await httpClient.post('/certificates/templates', template);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error creating certificate template:', error);
      throw new Error(error.response?.data?.message || 'Failed to create certificate template');
    }
  }

  // Update certificate template
  static async updateCertificateTemplate(templateId: string, updates: Partial<CertificateTemplate>): Promise<CertificateTemplate> {
    try {
      const response = await httpClient.put(`/certificates/templates/${templateId}`, updates);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error updating certificate template:', error);
      throw new Error(error.response?.data?.message || 'Failed to update certificate template');
    }
  }

  // Revoke certificate
  static async revokeCertificate(certificateId: string, reason: string): Promise<void> {
    try {
      await httpClient.post(`/certificates/${certificateId}/revoke`, { reason });
    } catch (error: any) {
      console.error('Error revoking certificate:', error);
      throw new Error(error.response?.data?.message || 'Failed to revoke certificate');
    }
  }

  // Get certificate analytics
  static async getCertificateAnalytics(courseId?: string): Promise<{
    totalIssued: number;
    totalRevoked: number;
    averageScore: number;
    completionRate: number;
    monthlyIssued: Array<{ month: string; count: number }>;
    topPerformers: Array<{
      learnerId: string;
      learnerName: string;
      score: number;
      completionDate: string;
    }>;
  }> {
    try {
      const endpoint = courseId 
        ? `/certificates/analytics/courses/${courseId}`
        : '/certificates/analytics';
      const response = await httpClient.get(endpoint);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching certificate analytics:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch certificate analytics');
    }
  }

  // Auto-issue certificates for completed courses
  static async autoIssueCertificates(courseId: string): Promise<{
    issued: number;
    failed: number;
    errors: string[];
  }> {
    try {
      const response = await httpClient.post(`/certificates/courses/${courseId}/auto-issue`);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error auto-issuing certificates:', error);
      throw new Error(error.response?.data?.message || 'Failed to auto-issue certificates');
    }
  }

  // Share certificate on social media
  static async shareCertificate(certificateId: string, platform: 'linkedin' | 'twitter' | 'facebook'): Promise<{
    shareUrl: string;
    message: string;
  }> {
    try {
      const response = await httpClient.post(`/certificates/${certificateId}/share`, { platform });
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error sharing certificate:', error);
      throw new Error(error.response?.data?.message || 'Failed to share certificate');
    }
  }
}

// Certificate Utilities
export const CertificateUtils = {
  
  // Generate certificate number
  generateCertificateNumber: (courseId: string, learnerId: string, issueDate: Date): string => {
    const year = issueDate.getFullYear();
    const month = (issueDate.getMonth() + 1).toString().padStart(2, '0');
    const day = issueDate.getDate().toString().padStart(2, '0');
    const courseCode = courseId.substring(0, 4).toUpperCase();
    const learnerCode = learnerId.substring(0, 4).toUpperCase();
    const random = Math.random().toString(36).substr(2, 4).toUpperCase();
    
    return `${courseCode}-${year}${month}${day}-${learnerCode}-${random}`;
  },

  // Generate verification code
  generateVerificationCode: (): string => {
    return Math.random().toString(36).substr(2, 12).toUpperCase();
  },

  // Calculate grade based on score
  calculateGrade: (score: number): string => {
    if (score >= 90) return 'A+';
    if (score >= 85) return 'A';
    if (score >= 80) return 'A-';
    if (score >= 75) return 'B+';
    if (score >= 70) return 'B';
    if (score >= 65) return 'B-';
    if (score >= 60) return 'C+';
    if (score >= 55) return 'C';
    if (score >= 50) return 'C-';
    return 'F';
  },

  // Format certificate data for display
  formatCertificateData: (certificate: Certificate): {
    displayName: string;
    displayDate: string;
    displayScore: string;
    displayGrade: string;
    displayTime: string;
  } => {
    return {
      displayName: certificate.learnerName,
      displayDate: new Date(certificate.completionDate).toLocaleDateString(),
      displayScore: certificate.score ? `${certificate.score}%` : 'N/A',
      displayGrade: certificate.grade || 'N/A',
      displayTime: this.formatDuration(certificate.metadata.totalTimeSpent)
    };
  },

  // Format duration for display
  formatDuration: (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  },

  // Validate certificate requirements
  validateRequirements: (progress: {
    completionRate: number;
    score?: number;
    timeSpent: number;
  }, requirements: CertificateTemplate['requirements']): {
    valid: boolean;
    missingRequirements: string[];
  } => {
    const missingRequirements: string[] = [];

    if (progress.completionRate < requirements.minCompletionRate) {
      missingRequirements.push(`Completion rate must be at least ${requirements.minCompletionRate}%`);
    }

    if (requirements.minScore && (!progress.score || progress.score < requirements.minScore)) {
      missingRequirements.push(`Score must be at least ${requirements.minScore}%`);
    }

    if (requirements.minTimeSpent && progress.timeSpent < requirements.minTimeSpent) {
      missingRequirements.push(`Time spent must be at least ${this.formatDuration(requirements.minTimeSpent)}`);
    }

    return {
      valid: missingRequirements.length === 0,
      missingRequirements
    };
  },

  // Create certificate share message
  createShareMessage: (certificate: Certificate, platform: string): string => {
    const baseMessage = `I just completed "${certificate.courseTitle}" and earned a certificate!`;
    
    switch (platform) {
      case 'linkedin':
        return `${baseMessage} #Learning #ProfessionalDevelopment #Certificate`;
      case 'twitter':
        return `${baseMessage} 🎓 #Learning #Achievement`;
      case 'facebook':
        return `${baseMessage} Excited to continue my learning journey!`;
      default:
        return baseMessage;
    }
  }
};
