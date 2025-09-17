"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useComments, useCreateComment, useDislikeComment, useLikeComment } from "@/hooks/use-comments";
import { useCurrentUser } from "@/hooks/use-current-user";
import { ArrowUpDown, Loader2 } from "lucide-react";
import { useState } from "react";
import { CommentItem } from "./comment-item";


interface CommentsTabContentProps {
  courseId: string;
}

export function CommentsTabContent({ courseId }: CommentsTabContentProps) {
  const [commentContent, setCommentContent] = useState("");
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'most_liked' | 'most_recent'>('most_recent');
  
  // Get current user
  const { data: currentUser, isLoading: isLoadingUser } = useCurrentUser();
  
  // Debug logging
  console.log("Current user data:", currentUser);
  console.log("Is loading user:", isLoadingUser);
  
  // Fetch comments
  const { data: commentsData, isLoading, error } = useComments(courseId, {
    sortBy,
    limit: 20
  });
  
  // Mutations
  const createCommentMutation = useCreateComment(courseId);
  const likeCommentMutation = useLikeComment(courseId);
  const dislikeCommentMutation = useDislikeComment(courseId);
  
  const handleSubmitComment = async () => {
    if (!commentContent.trim()) return;
    
    try {
      await createCommentMutation.mutateAsync({
        content: commentContent.trim(),
        metadata: {}
      });
      setCommentContent("");
    } catch (error) {
      // Error is handled by the mutation hook
    }
  };
  
  const handleLike = (commentId: string) => {
    likeCommentMutation.mutate(commentId);
  };
  
  const handleDislike = (commentId: string) => {
    dislikeCommentMutation.mutate(commentId);
  };
  
  const toggleSortOrder = () => {
    setSortBy(prev => {
      switch (prev) {
        case 'most_recent':
          return 'newest';
        case 'newest':
          return 'oldest';
        case 'oldest':
          return 'most_liked';
        case 'most_liked':
          return 'most_recent';
        default:
          return 'most_recent';
      }
    });
  };
  
  const comments = commentsData?.data?.comments || [];
  const totalComments = commentsData?.data?.total || 0;
  
  if (error) {
  return (
      <div className="mt-3 space-y-4">
        <div className="text-center py-8">
          <p className="text-red-600">Failed to load comments. Please try again.</p>
      </div>
    </div>
  );
  }

  return (
    <div className="mt-3 space-y-4">
      {/* Comment Form */}
      <div className="bg-muted rounded-lg p-4 flex flex-col gap-2 items-end">
        <Textarea
          placeholder="Add comment..."
          className="min-h-24 border-none shadow-none w-full resize-none dark:bg-transparent"
          value={commentContent}
          onChange={(e) => setCommentContent(e.target.value)}
          disabled={createCommentMutation.isPending}
        />
        <Button 
          className="w-25" 
          onClick={handleSubmitComment}
          disabled={!commentContent.trim() || createCommentMutation.isPending}
        >
          {createCommentMutation.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin mr-2" />
              Posting...
            </>
          ) : (
            'Submit'
          )}
        </Button>
      </div>
      
      {/* Comments Header */}
      <div className="flex justify-between items-center">
        <p className="font-medium">
          Comments <Badge className="rounded-full bg-primary">{totalComments}</Badge>
        </p>
        <Button 
          variant="ghost" 
          className="text-muted-foreground"
          onClick={toggleSortOrder}
        >
          <ArrowUpDown className="size-4" />
          {sortBy === 'most_recent' && 'Most Recent'}
          {sortBy === 'newest' && 'Newest First'}
          {sortBy === 'oldest' && 'Oldest First'}
          {sortBy === 'most_liked' && 'Most Liked'}
        </Button>
      </div>
      
      {/* Comments List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="size-6 animate-spin" />
          <span className="ml-2">Loading comments...</span>
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No comments yet. Be the first to comment!
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {comments.map((comment) => (
            <CommentItem 
              key={comment.commentId} 
              comment={comment} 
              courseId={courseId}
              onLike={handleLike}
              onDislike={handleDislike}
              isLiking={likeCommentMutation.isPending}
              isDisliking={dislikeCommentMutation.isPending}
              currentUserId={currentUser?.userId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
