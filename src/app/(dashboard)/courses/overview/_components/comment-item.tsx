"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";
import { useDeleteComment, useUpdateComment } from "@/hooks/use-comments";
import { Comment } from "@/types/comment";
import { formatDistance } from "date-fns";
import { Edit2, Loader2, MoreHorizontal, ThumbsDown, ThumbsUp, Trash2 } from "lucide-react";
import { useState } from "react";
import { DeleteConfirmationDialog } from "./delete-confirmation-dialog";
import { RepliesList } from "./replies-list";

interface CommentItemProps {
  comment: Comment;
  courseId: string;
  onLike: (commentId: string) => void;
  onDislike: (commentId: string) => void;
  isLiking: boolean;
  isDisliking: boolean;
  currentUserId?: string;
}

export function CommentItem({ 
  comment, 
  courseId, 
  onLike, 
  onDislike, 
  isLiking, 
  isDisliking, 
  currentUserId 
}: CommentItemProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  
  const userName = `${comment.userInfo.firstName} ${comment.userInfo.lastName}`;
  const userInitials = `${comment.userInfo.firstName.charAt(0)}${comment.userInfo.lastName.charAt(0)}`;
  
  const isOwner = currentUserId === comment.userId;
  
  // Debug logging
  console.log("Comment validation:", {
    commentId: comment.commentId,
    commentUserId: comment.userId,
    currentUserId,
    isOwner,
    commentOwner: `${comment.userInfo.firstName} ${comment.userInfo.lastName}`
  });
  
  const deleteCommentMutation = useDeleteComment(courseId);
  const updateCommentMutation = useUpdateComment(courseId);
  
  const handleDeleteComment = async () => {
    try {
      await deleteCommentMutation.mutateAsync(comment.commentId);
      setShowDeleteDialog(false);
    } catch (error) {
      // Error is handled by the mutation hook
    }
  };
  
  const handleUpdateComment = async () => {
    if (!editContent.trim() || editContent === comment.content) {
      setIsEditing(false);
      return;
    }
    
    try {
      await updateCommentMutation.mutateAsync({
        commentId: comment.commentId,
        content: editContent.trim(),
        metadata: {}
      });
      setIsEditing(false);
    } catch (error) {
      // Error is handled by the mutation hook
    }
  };
  
  return (
    <div className="px-4 py-2">
      <div className="flex gap-2 items-start">
        <Avatar>
          <AvatarImage src={comment.userInfo.imageUrl || undefined} />
          <AvatarFallback>{userInitials}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col flex-1">
          <div className="flex items-center gap-2">
            <p className="font-medium">{userName}</p>
            <span className="text-xs text-muted-foreground">
              {formatDistance(new Date(comment.createdAt), new Date(), { addSuffix: true })}
            </span>
            {isOwner && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <MoreHorizontal className="size-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setIsEditing(true)}>
                    <Edit2 className="size-3 mr-2" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => setShowDeleteDialog(true)}
                    className="text-red-600"
                  >
                    <Trash2 className="size-3 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
          
          {isEditing ? (
            <div className="mt-2 space-y-2">
              <Textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="min-h-20"
                placeholder="Edit your comment..."
                disabled={updateCommentMutation.isPending}
              />
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  onClick={handleUpdateComment}
                  disabled={updateCommentMutation.isPending || !editContent.trim()}
                >
                  {updateCommentMutation.isPending ? (
                    <Loader2 className="size-3 animate-spin mr-1" />
                  ) : null}
                  Save
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => {
                    setIsEditing(false);
                    setEditContent(comment.content);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-muted-foreground mt-1">{comment.content}</p>
              <div className="flex gap-4 items-center mt-3 text-muted-foreground">
            <button 
              className={`flex items-center gap-1 cursor-pointer hover:text-primary disabled:opacity-50 ${
                comment.isLikedByCurrentUser ? 'text-primary' : ''
              }`}
              onClick={() => onLike(comment.commentId)}
              disabled={isLiking}
            >
              <ThumbsUp className="size-4" />
              <p className="text-sm">{comment.likesCount}</p>
            </button>
            <button 
              className={`flex items-center gap-1 cursor-pointer hover:text-primary disabled:opacity-50 ${
                comment.isDislikedByCurrentUser ? 'text-primary' : ''
              }`}
              onClick={() => onDislike(comment.commentId)}
              disabled={isDisliking}
            >
              <ThumbsDown className="size-4" />
              <p className="text-sm">{comment.dislikesCount}</p>
            </button>
          </div>
            </>
          )}
        </div>
      </div>
      
      {/* Replies Section */}
      <RepliesList 
        commentId={comment.commentId}
        currentUserId={currentUserId}
        onReplyCountChange={(count) => {
          // Update the comment's reply count in the UI
          // This would ideally be handled by the query invalidation
        }}
      />
      
      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDeleteComment}
        title="Delete Comment"
        description="Are you sure you want to delete this comment? This action cannot be undone and will also delete all replies."
        isLoading={deleteCommentMutation.isPending}
      />
    </div>
  );
}
