export interface Reply {
  replyId: string;
  commentId: string;
  content: string;
  parentReplyId?: string | null;
  replyToUserId?: string | null;
  userId: string;
  isActive: boolean;
  isEdited: boolean;
  editedAt: string | null;
  likesCount: number;
  dislikesCount: number;
  repliesCount: number;
  isLikedByCurrentUser: boolean;
  isDislikedByCurrentUser: boolean;
  createdAt: string;
  updatedAt: string;
  userInfo: {
    firstName: string;
    lastName: string;
    imageUrl: string | null;
  };
  replyToUserInfo?: {
    firstName: string;
    lastName: string;
    imageUrl: string | null;
  };
}

export interface CreateReplyRequest {
  content: string;
  parentReplyId?: string | null;
  replyToUserId?: string | null;
  metadata?: Record<string, any>;
}

export interface UpdateReplyRequest {
  content: string;
  metadata?: Record<string, any>;
}

export interface CreateReplyResponse {
  code: number;
  status: string;
  message: string;
  data: Reply;
}

export interface RepliesResponse {
  code: number;
  status: string;
  message: string;
  data: {
    replies: Reply[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ReplyQueryParams {
  page?: number;
  limit?: number;
}

export interface ReplyError {
  code: number;
  status: string;
  message: string;
}
