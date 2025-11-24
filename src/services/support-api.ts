import { httpClient } from "@/config/http-client";

// Types
export interface SupportTicket {
  supportTicketId: string;
  userId: string | null;
  subject: string;
  description: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  priority: "low" | "normal" | "high" | "urgent";
  assignedTo: string | null;
  resolvedAt: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
  attachmentsCount?: number;
}

export interface SupportTicketListResponse {
  tickets: SupportTicket[];
  total: number;
}

export interface Attachment {
  attachmentId: string;
  originalName: string;
  fileName: string;
  filePath: string;
  mimeType: string;
  fileSize: number;
  type: string;
  attachableType: string;
  attachableId: string;
  field: string;
  uploadedById: string;
  downloadCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Feedback {
  feedbackId: string;
  userId: string | null;
  rating: number;
  feedbackText: string;
  createdAt: string;
}

export interface FeedbackListResponse {
  feedback: Feedback[];
  total: number;
}

export interface NewIdea {
  ideaId: string;
  userId: string | null;
  email: string | null;
  whatToDo: string;
  howItHelps: string;
  importanceLevel: "not_important" | "somewhat_important" | "important" | "critical";
  status: "submitted" | "under_review" | "approved" | "rejected" | "implemented";
  createdAt: string;
  updatedAt: string;
}

export interface NewIdeaListResponse {
  ideas: NewIdea[];
  total: number;
}

// Support Tickets API
export const supportApi = {
  // Create support ticket
  createTicket: async (data: {
    subject: string;
    description: string;
    priority?: string;
    files?: File[];
  }): Promise<SupportTicket> => {
    const formData = new FormData();
    formData.append("subject", data.subject);
    formData.append("description", data.description);
    if (data.priority) {
      formData.append("priority", data.priority);
    }
    if (data.files && data.files.length > 0) {
      data.files.forEach((file) => {
        formData.append("files", file);
      });
    }

    const response = await httpClient.post("/support/tickets", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // List support tickets
  getTickets: async (params?: {
    status?: string;
    priority?: string;
    search?: string;
    limit?: number;
    offset?: number;
    all?: boolean; // If true, get all tickets (superadmin only)
  }): Promise<SupportTicketListResponse> => {
    const response = await httpClient.get("/support/tickets", { params });
    return response.data;
  },

  // Get single ticket
  getTicket: async (id: string): Promise<SupportTicket> => {
    const response = await httpClient.get(`/support/tickets/${id}`);
    return response.data;
  },

  // Update ticket
  updateTicket: async (
    id: string,
    data: {
      subject?: string;
      description?: string;
      status?: string;
      priority?: string;
      assignedTo?: string;
    }
  ): Promise<SupportTicket> => {
    const response = await httpClient.put(`/support/tickets/${id}`, data);
    return response.data;
  },

  // Delete ticket
  deleteTicket: async (id: string): Promise<void> => {
    await httpClient.delete(`/support/tickets/${id}`);
  },

  // Get attachments for a ticket
  getAttachments: async (ticketId: string): Promise<{ attachments: Attachment[] }> => {
    const response = await httpClient.get(`/support/tickets/${ticketId}/attachments`);
    // Handle nested response structure: response.data.data.attachments
    if (response.data?.data?.attachments) {
      return { attachments: response.data.data.attachments };
    }
    // Fallback for direct attachments array
    if (response.data?.attachments) {
      return { attachments: response.data.attachments };
    }
    // Fallback for array response
    if (Array.isArray(response.data)) {
      return { attachments: response.data };
    }
    return { attachments: [] };
  },

  // Upload attachments to ticket
  uploadAttachments: async (
    ticketId: string,
    files: File[]
  ): Promise<{ attachments: Attachment[] }> => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file);
    });

    const response = await httpClient.post(
      `/support/tickets/${ticketId}/attachments`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  },

  // Submit feedback
  submitFeedback: async (data: {
    rating: number;
    feedbackText: string;
  }): Promise<Feedback> => {
    const response = await httpClient.post("/support/feedback", data);
    return response.data;
  },

  // List feedback
  getFeedback: async (params?: {
    rating?: number;
    limit?: number;
    offset?: number;
  }): Promise<FeedbackListResponse> => {
    const response = await httpClient.get("/support/feedback", { params });
    return response.data;
  },

  // Submit new idea
  submitIdea: async (data: {
    whatToDo: string;
    howItHelps: string;
    importanceLevel: string;
    email?: string;
  }): Promise<NewIdea> => {
    const response = await httpClient.post("/support/ideas", data);
    return response.data;
  },

  // List ideas
  getIdeas: async (params?: {
    importance_level?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<NewIdeaListResponse> => {
    const response = await httpClient.get("/support/ideas", { params });
    return response.data;
  },
};

