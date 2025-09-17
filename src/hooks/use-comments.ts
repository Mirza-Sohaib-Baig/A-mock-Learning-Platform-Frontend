import { CommentsApiService } from '@/services/comments-api';
import { CommentQueryParams, CreateCommentRequest } from '@/types/comment';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

/**
 * Hook to fetch comments for a course
 */
export function useComments(courseId: string, params?: CommentQueryParams) {
  return useQuery({
    queryKey: ['comments', courseId, params],
    queryFn: () => CommentsApiService.getComments(courseId, params),
    enabled: !!courseId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook to create a new comment
 */
export function useCreateComment(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentData: CreateCommentRequest) =>
      CommentsApiService.createComment(courseId, commentData),
    onSuccess: () => {
      // Invalidate and refetch comments
      queryClient.invalidateQueries({ queryKey: ['comments', courseId] });
      toast.success('Comment posted successfully!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to post comment');
    },
  });
}

/**
 * Hook to update a comment
 */
export function useUpdateComment(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentId, content, metadata }: { commentId: string; content: string; metadata?: Record<string, any> }) =>
      CommentsApiService.updateComment(commentId, content, metadata),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', courseId] });
      toast.success('Comment updated successfully!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update comment');
    },
  });
}

/**
 * Hook to delete a comment
 */
export function useDeleteComment(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) =>
      CommentsApiService.deleteComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', courseId] });
      toast.success('Comment deleted successfully!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete comment');
    },
  });
}

/**
 * Hook to like a comment
 */
export function useLikeComment(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) =>
      CommentsApiService.likeComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', courseId] });
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to like comment');
    },
  });
}

/**
 * Hook to dislike a comment
 */
export function useDislikeComment(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) =>
      CommentsApiService.dislikeComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', courseId] });
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to dislike comment');
    },
  });
}
