import { httpClient } from '@/config/http-client';
import {
  CommentQueryParams,
  CommentsResponse,
  CreateCommentRequest,
  CreateCommentResponse
} from '@/types/comment';

export class CommentsApiService {
  /**
   * Create a new comment for a course
   */
  static async createComment(
    courseId: string, 
    commentData: CreateCommentRequest
  ): Promise<CreateCommentResponse> {
    try {
      const response = await httpClient.post<CreateCommentResponse>(
        `/courses/${courseId}/comments`,
        commentData
      );
      return response.data;
    } catch (error: any) {
      console.error('Error creating comment:', error);
      throw new Error(
        error.response?.data?.error || 
        error.message || 
        'Failed to create comment'
      );
    }
  }

  /**
   * Get comments for a course
   */
  static async getComments(
    courseId: string, 
    params?: CommentQueryParams
  ): Promise<CommentsResponse> {
    try {
      const queryParams = new URLSearchParams();
      
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
      if (params?.search) queryParams.append('search', params.search);

      const response = await httpClient.get<CommentsResponse>(
        `/courses/${courseId}/comments?${queryParams.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching comments:', error);
      throw new Error(
        error.response?.data?.error || 
        error.message || 
        'Failed to fetch comments'
      );
    }
  }

  /**
   * Get a specific comment by ID
   */
  static async getComment(commentId: string) {
    try {
      const response = await httpClient.get(`/courses/comments/${commentId}`);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching comment:', error);
      throw new Error(
        error.response?.data?.error || 
        error.message || 
        'Failed to fetch comment'
      );
    }
  }

  /**
   * Update a comment
   */
  static async updateComment(
    commentId: string, 
    content: string,
    metadata?: Record<string, any>
  ) {
    try {
      const response = await httpClient.put(`/courses/comments/${commentId}`, {
        content,
        metadata
      });
      return response.data;
    } catch (error: any) {
      console.error('Error updating comment:', error);
      throw new Error(
        error.response?.data?.error || 
        error.message || 
        'Failed to update comment'
      );
    }
  }

  /**
   * Delete a comment
   */
  static async deleteComment(commentId: string) {
    try {
      const response = await httpClient.delete(`/courses/comments/${commentId}`);
      return response.data;
    } catch (error: any) {
      console.error('Error deleting comment:', error);
      throw new Error(
        error.response?.data?.error || 
        error.message || 
        'Failed to delete comment'
      );
    }
  }

  /**
   * Like a comment
   */
  static async likeComment(commentId: string) {
    try {
      const response = await httpClient.post(`/courses/comments/${commentId}/like`);
      return response.data;
    } catch (error: any) {
      console.error('Error liking comment:', error);
      throw new Error(
        error.response?.data?.error || 
        error.message || 
        'Failed to like comment'
      );
    }
  }

  /**
   * Dislike a comment
   */
  static async dislikeComment(commentId: string) {
    try {
      const response = await httpClient.post(`/courses/comments/${commentId}/dislike`);
      return response.data;
    } catch (error: any) {
      console.error('Error disliking comment:', error);
      throw new Error(
        error.response?.data?.error || 
        error.message || 
        'Failed to dislike comment'
      );
    }
  }
}
