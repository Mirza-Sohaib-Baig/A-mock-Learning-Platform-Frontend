"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useCreateReply, useDislikeReply, useLikeReply, useReplies } from "@/hooks/use-replies";
import { Loader2, MessageCircle } from "lucide-react";
import { useState } from "react";
import { ReplyItem } from "./reply-item";

interface RepliesListProps {
  commentId: string;
  currentUserId?: string;
  onReplyCountChange?: (count: number) => void;
}

export function RepliesList({ commentId, currentUserId, onReplyCountChange }: RepliesListProps) {
  const [showReplies, setShowReplies] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [showReplyForm, setShowReplyForm] = useState(false);
  
  // Fetch replies
  const { data: repliesData, isLoading, error } = useReplies(commentId, {
    page: 1,
    limit: 10
  });
  
  // Mutations
  const createReplyMutation = useCreateReply(commentId);
  const likeReplyMutation = useLikeReply(commentId);
  const dislikeReplyMutation = useDislikeReply(commentId);
  
  const replies = repliesData?.data?.replies || [];
  const totalReplies = repliesData?.data?.total || 0;
  
  const handleSubmitReply = async () => {
    if (!replyContent.trim()) return;
    
    try {
      await createReplyMutation.mutateAsync({
        content: replyContent.trim(),
        metadata: {}
      });
      setReplyContent("");
      setShowReplyForm(false);
      onReplyCountChange?.(totalReplies + 1);
    } catch (error) {
      // Error is handled by the mutation hook
    }
  };
  
  const handleLike = (replyId: string) => {
    likeReplyMutation.mutate(replyId);
  };
  
  const handleDislike = (replyId: string) => {
    dislikeReplyMutation.mutate(replyId);
  };
  
  if (error) {
    return (
      <div className="text-center py-4">
        <p className="text-red-600 text-sm">Failed to load replies</p>
      </div>
    );
  }
  
  return (
    <div className="ml-8 mt-2 space-y-2">
      {/* Show/Hide Replies Button */}
      {totalReplies > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowReplies(!showReplies)}
          className="text-muted-foreground hover:text-primary"
        >
          <MessageCircle className="size-3 mr-1" />
          {showReplies ? 'Hide' : 'Show'} {totalReplies} {totalReplies === 1 ? 'reply' : 'replies'}
        </Button>
      )}
      
      {/* Reply Form */}
      {showReplyForm ? (
        <div className="bg-muted rounded-lg p-3 space-y-2">
          <Textarea
            placeholder="Write a reply..."
            className="min-h-20 text-sm"
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            disabled={createReplyMutation.isPending}
          />
          <div className="flex gap-2 justify-end">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setShowReplyForm(false);
                setReplyContent("");
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSubmitReply}
              disabled={!replyContent.trim() || createReplyMutation.isPending}
            >
              {createReplyMutation.isPending ? (
                <Loader2 className="size-3 animate-spin mr-1" />
              ) : null}
              Reply
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowReplyForm(true)}
          className="text-muted-foreground hover:text-primary"
        >
          <MessageCircle className="size-3 mr-1" />
          Reply
        </Button>
      )}
      
      {/* Replies List */}
      {showReplies && (
        <div className="space-y-1">
          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="size-4 animate-spin" />
              <span className="ml-2 text-sm text-muted-foreground">Loading replies...</span>
            </div>
          ) : replies.length > 0 ? (
            replies.map((reply) => (
              <ReplyItem
                key={reply.replyId}
                reply={reply}
                commentId={commentId}
                onLike={handleLike}
                onDislike={handleDislike}
                isLiking={likeReplyMutation.isPending}
                isDisliking={dislikeReplyMutation.isPending}
                currentUserId={currentUserId}
              />
            ))
          ) : null}
        </div>
      )}
    </div>
  );
}
