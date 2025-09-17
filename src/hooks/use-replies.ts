import { RepliesApiService } from '@/services/replies-api';
import { CreateReplyRequest, ReplyQueryParams } from '@/types/reply';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

/**
 * Hook to fetch replies for a comment
 */
export function useReplies(commentId: string, params?: ReplyQueryParams) {
  return useQuery({
    queryKey: ['replies', commentId, params],
    queryFn: () => RepliesApiService.getReplies(commentId, params),
    enabled: !!commentId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook to create a new reply
 */
export function useCreateReply(commentId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (replyData: CreateReplyRequest) =>
      RepliesApiService.createReply(commentId, replyData),
    onSuccess: () => {
      // Invalidate and refetch replies for this comment
      queryClient.invalidateQueries({ queryKey: ['replies', commentId] });
      // Also invalidate comments to update reply counts
      queryClient.invalidateQueries({ queryKey: ['comments'] });
      toast.success('Reply posted successfully!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to post reply');
    },
  });
}

/**
 * Hook to update a reply
 */
export function useUpdateReply(commentId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ replyId, content, metadata }: { replyId: string; content: string; metadata?: Record<string, any> }) =>
      RepliesApiService.updateReply(replyId, { content, metadata }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['replies', commentId] });
      toast.success('Reply updated successfully!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update reply');
    },
  });
}

/**
 * Hook to delete a reply
 */
export function useDeleteReply(commentId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (replyId: string) =>
      RepliesApiService.deleteReply(replyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['replies', commentId] });
      queryClient.invalidateQueries({ queryKey: ['comments'] });
      toast.success('Reply deleted successfully!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete reply');
    },
  });
}

/**
 * Hook to like a reply
 */
export function useLikeReply(commentId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (replyId: string) =>
      RepliesApiService.likeReply(replyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['replies', commentId] });
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to like reply');
    },
  });
}

/**
 * Hook to dislike a reply
 */
export function useDislikeReply(commentId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (replyId: string) =>
      RepliesApiService.dislikeReply(replyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['replies', commentId] });
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to dislike reply');
    },
  });
}
