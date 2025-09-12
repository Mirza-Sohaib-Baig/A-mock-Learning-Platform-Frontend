import { httpClient } from '@/config/http-client';
import {
    CreateReplyRequest,
    CreateReplyResponse,
    RepliesResponse,
    ReplyQueryParams,
    UpdateReplyRequest
} from '@/types/reply';

export class RepliesApiService {
  /**
   * Get replies for a comment
   */
  static async getReplies(
    commentId: string, 
    params?: ReplyQueryParams
  ): Promise<RepliesResponse> {
    try {
      const queryParams = new URLSearchParams();
      
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());

      const response = await httpClient.get<RepliesResponse>(
        `/courses/comments/${commentId}/replies?${queryParams.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching replies:', error);
      throw new Error(
        error.response?.data?.message || 
        error.message || 
        'Failed to fetch replies'
      );
    }
  }

  /**
   * Create a new reply
   */
  static async createReply(
    commentId: string, 
    replyData: CreateReplyRequest
  ): Promise<CreateReplyResponse> {
    try {
      const response = await httpClient.post<CreateReplyResponse>(
        `/courses/comments/${commentId}/replies`,
        replyData
      );
      return response.data;
    } catch (error: any) {
      console.error('Error creating reply:', error);
      throw new Error(
        error.response?.data?.message || 
        error.message || 
        'Failed to create reply'
      );
    }
  }

  /**
   * Update a reply
   */
  static async updateReply(
    replyId: string, 
    replyData: UpdateReplyRequest
  ) {
    try {
      const response = await httpClient.put(`/courses/replies/${replyId}`, replyData);
      return response.data;
    } catch (error: any) {
      console.error('Error updating reply:', error);
      throw new Error(
        error.response?.data?.message || 
        error.message || 
        'Failed to update reply'
      );
    }
  }

  /**
   * Delete a reply
   */
  static async deleteReply(replyId: string) {
    try {
      const response = await httpClient.delete(`/courses/replies/${replyId}`);
      return response.data;
    } catch (error: any) {
      console.error('Error deleting reply:', error);
      throw new Error(
        error.response?.data?.message || 
        error.message || 
        'Failed to delete reply'
      );
    }
  }

  /**
   * Like a reply
   */
  static async likeReply(replyId: string) {
    try {
      const response = await httpClient.post(`/courses/replies/${replyId}/like`);
      return response.data;
    } catch (error: any) {
      console.error('Error liking reply:', error);
      throw new Error(
        error.response?.data?.message || 
        error.message || 
        'Failed to like reply'
      );
    }
  }

  /**
   * Dislike a reply
   */
  static async dislikeReply(replyId: string) {
    try {
      const response = await httpClient.post(`/courses/replies/${replyId}/dislike`);
      return response.data;
    } catch (error: any) {
      console.error('Error disliking reply:', error);
      throw new Error(
        error.response?.data?.message || 
        error.message || 
        'Failed to dislike reply'
      );
    }
  }
}
