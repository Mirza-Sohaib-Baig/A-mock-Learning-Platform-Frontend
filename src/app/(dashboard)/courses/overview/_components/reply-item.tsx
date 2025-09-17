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
import { useDeleteReply, useUpdateReply } from "@/hooks/use-replies";
import { Reply } from "@/types/reply";
import { formatDistance } from "date-fns";
import { Edit2, Loader2, MoreHorizontal, ThumbsDown, ThumbsUp, Trash2 } from "lucide-react";
import { useState } from "react";
import { DeleteConfirmationDialog } from "./delete-confirmation-dialog";

interface ReplyItemProps {
  reply: Reply;
  commentId: string;
  onLike: (replyId: string) => void;
  onDislike: (replyId: string) => void;
  isLiking: boolean;
  isDisliking: boolean;
  currentUserId?: string;
}

export function ReplyItem({ 
  reply, 
  commentId, 
  onLike, 
  onDislike, 
  isLiking, 
  isDisliking,
  currentUserId 
}: ReplyItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(reply.content);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  
  const userName = `${reply.userInfo.firstName} ${reply.userInfo.lastName}`;
  const userInitials = `${reply.userInfo.firstName.charAt(0)}${reply.userInfo.lastName.charAt(0)}`;
  
  const isOwner = currentUserId === reply.userId;
  
  const updateReplyMutation = useUpdateReply(commentId);
  const deleteReplyMutation = useDeleteReply(commentId);
  
  const handleUpdateReply = async () => {
    if (!editContent.trim() || editContent === reply.content) {
      setIsEditing(false);
      return;
    }
    
    try {
      await updateReplyMutation.mutateAsync({
        replyId: reply.replyId,
        content: editContent.trim(),
        metadata: {}
      });
      setIsEditing(false);
    } catch (error) {
      // Error is handled by the mutation hook
    }
  };
  
  const handleDeleteReply = async () => {
    try {
      await deleteReplyMutation.mutateAsync(reply.replyId);
      setShowDeleteDialog(false);
    } catch (error) {
      // Error is handled by the mutation hook
    }
  };
  
  return (
    <div className="px-4 py-2 flex gap-2 items-start">
      <Avatar className="size-8">
        <AvatarImage src={reply.userInfo.imageUrl || undefined} />
        <AvatarFallback className="text-xs">{userInitials}</AvatarFallback>
      </Avatar>
      <div className="flex flex-col flex-1">
        <div className="flex items-center gap-2">
          <p className="font-medium text-sm">{userName}</p>
          {reply.replyToUserInfo && (
            <span className="text-xs text-muted-foreground">
              replying to {reply.replyToUserInfo.firstName} {reply.replyToUserInfo.lastName}
            </span>
          )}
          <span className="text-xs text-muted-foreground">
            {formatDistance(new Date(reply.createdAt), new Date(), { addSuffix: true })}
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
              placeholder="Edit your reply..."
            />
            <div className="flex gap-2">
              <Button 
                size="sm" 
                onClick={handleUpdateReply}
                disabled={updateReplyMutation.isPending || !editContent.trim()}
              >
                {updateReplyMutation.isPending ? (
                  <Loader2 className="size-3 animate-spin mr-1" />
                ) : null}
                Save
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                onClick={() => {
                  setIsEditing(false);
                  setEditContent(reply.content);
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-muted-foreground mt-1 text-sm">{reply.content}</p>
            <div className="flex gap-4 items-center mt-2 text-muted-foreground">
              <button 
                className={`flex items-center gap-1 cursor-pointer hover:text-primary disabled:opacity-50 text-xs ${
                  reply.isLikedByCurrentUser ? 'text-primary' : ''
                }`}
                onClick={() => onLike(reply.replyId)}
                disabled={isLiking}
              >
                <ThumbsUp className="size-3" />
                <p className="text-xs">{reply.likesCount}</p>
              </button>
              <button 
                className={`flex items-center gap-1 cursor-pointer hover:text-primary disabled:opacity-50 text-xs ${
                  reply.isDislikedByCurrentUser ? 'text-primary' : ''
                }`}
                onClick={() => onDislike(reply.replyId)}
                disabled={isDisliking}
              >
                <ThumbsDown className="size-3" />
                <p className="text-xs">{reply.dislikesCount}</p>
              </button>
            </div>
          </>
        )}
      </div>
      
      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDeleteReply}
        title="Delete Reply"
        description="Are you sure you want to delete this reply? This action cannot be undone."
        isLoading={deleteReplyMutation.isPending}
      />
    </div>
  );
}
