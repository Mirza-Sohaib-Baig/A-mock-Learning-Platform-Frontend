export interface Comment {
  commentId: string;
  courseId: string;
  content: string;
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
}

export interface CreateCommentRequest {
  content: string;
  metadata?: Record<string, any>;
}

export interface CreateCommentResponse {
  code: number;
  status: string;
  message: string;
  data: Comment;
}

export interface CommentsResponse {
  code: number;
  status: string;
  message: string;
  data: {
    comments: Comment[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CommentQueryParams {
  page?: number;
  limit?: number;
  sortBy?: 'newest' | 'oldest' | 'most_liked' | 'most_recent';
  search?: string;
}

export interface CommentError {
  success: false;
  error: string;
  message?: string;
}
