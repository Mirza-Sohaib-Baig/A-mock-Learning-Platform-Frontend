"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { useDislikeResource, useDownloadPackage, useFavoriteResource, useIncrementDownload, useLikeResource } from "@/hooks/use-learner-resources";
import { LearnerResource } from "@/services/learner-resources-api";
import { format } from "date-fns";
import {
    BookOpen,
    Calendar,
    Download,
    ExternalLink,
    Heart,
    ThumbsDown,
    ThumbsUp,
    User,
    X
} from "lucide-react";
import { toast } from "sonner";

interface LearnerResourceDetailProps {
  resource: LearnerResource | null;
  isOpen: boolean;
  onClose: () => void;
}

export function LearnerResourceDetail({
  resource,
  isOpen,
  onClose,
}: LearnerResourceDetailProps) {
  const likeResource = useLikeResource();
  const dislikeResource = useDislikeResource();
  const favoriteResource = useFavoriteResource();
  const incrementDownload = useIncrementDownload();
  const downloadPackage = useDownloadPackage();

  const handleLike = async () => {
    if (!resource) return;
    try {
      await likeResource.mutateAsync(resource.resourceId);
    } catch (error) {
      // Error is handled in the mutation
    }
  };

  const handleDislike = async () => {
    if (!resource) return;
    try {
      await dislikeResource.mutateAsync(resource.resourceId);
    } catch (error) {
      // Error is handled in the mutation
    }
  };

  const handleFavorite = async () => {
    if (!resource) return;
    try {
      await favoriteResource.mutateAsync(resource.resourceId);
    } catch (error) {
      // Error is handled in the mutation
    }
  };

  const handleDownload = async () => {
    if (!resource) return;
    try {
      await incrementDownload.mutateAsync(resource.resourceId);
      toast.success("Download count updated!");
    } catch (error) {
      // Error is handled in the mutation
    }
  };

  const handleDownloadPackage = async () => {
    if (!resource) return;
    try {
      await downloadPackage.mutateAsync(resource.resourceId);
    } catch (error) {
      // Error is handled in the mutation
    }
  };

  const getFormatIcon = (format: string) => {
    switch (format.toLowerCase()) {
      case 'pdf':
        return <BookOpen className="h-4 w-4" />;
      case 'video':
        return <BookOpen className="h-4 w-4" />;
      case 'link':
        return <ExternalLink className="h-4 w-4" />;
      case 'document':
        return <BookOpen className="h-4 w-4" />;
      case 'article':
        return <BookOpen className="h-4 w-4" />;
      default:
        return <BookOpen className="h-4 w-4" />;
    }
  };

  if (!resource) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <DialogTitle className="text-xl font-semibold text-gray-900">
              {resource.title}
            </DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Header Info */}
          <div className="flex items-start gap-4">
                         <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
               {getFormatIcon(resource.format)}
             </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <Badge variant="outline" className="text-xs">
                  {resource.category.name}
                </Badge>
                                 <div className="flex items-center gap-2 text-sm text-gray-600">
                   {getFormatIcon(resource.format)}
                   <span className="capitalize">{resource.format}</span>
                 </div>
              </div>
              
              {/* Course Info */}
              {resource.course && (
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-600">{resource.course.title}</span>
                  {resource.isEnrolledInCourse && (
                    <Badge variant="secondary" className="text-xs">
                      Enrolled
                    </Badge>
                  )}
                </div>
              )}

              {/* Uploader Info */}
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <User className="h-4 w-4" />
                <span>
                  {resource.uploadedBy.firstName} {resource.uploadedBy.lastName}
                </span>
                <span>•</span>
                <Calendar className="h-4 w-4" />
                <span>{format(new Date(resource.createdAt), "MMM dd, yyyy")}</span>
              </div>
            </div>
          </div>

          

          {/* Content */}
          {resource.content && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Content</h3>
              <div 
                className="prose prose-sm max-w-none text-gray-700"
                dangerouslySetInnerHTML={{ __html: resource.content }}
              />
            </div>
          )}

          <Separator />

          {/* Statistics */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Statistics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{resource.viewCount}</div>
                <div className="text-sm text-gray-500">Views</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{resource.downloadCount}</div>
                <div className="text-sm text-gray-500">Downloads</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{resource.statistics.totalLikes}</div>
                <div className="text-sm text-gray-500">Likes</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{resource.statistics.totalFavorites}</div>
                <div className="text-sm text-gray-500">Favorites</div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Like Button */}
              <Button
                variant={resource.userInteractions.isLiked ? "default" : "outline"}
                size="sm"
                onClick={handleLike}
                disabled={likeResource.isPending}
                className="flex items-center gap-2"
              >
                <ThumbsUp className={`h-4 w-4 ${resource.userInteractions.isLiked ? 'fill-current' : ''}`} />
                {resource.statistics.totalLikes}
              </Button>

              {/* Dislike Button */}
              <Button
                variant={resource.userInteractions.isDisliked ? "destructive" : "outline"}
                size="sm"
                onClick={handleDislike}
                disabled={dislikeResource.isPending}
                className="flex items-center gap-2"
              >
                <ThumbsDown className={`h-4 w-4 ${resource.userInteractions.isDisliked ? 'fill-current' : ''}`} />
                {resource.statistics.totalDislikes}
              </Button>

              {/* Favorite Button */}
              <Button
                variant={resource.userInteractions.isFavorited ? "default" : "outline"}
                size="sm"
                onClick={handleFavorite}
                disabled={favoriteResource.isPending}
                className="flex items-center gap-2"
              >
                <Heart className={`h-4 w-4 ${resource.userInteractions.isFavorited ? 'fill-current' : ''}`} />
                {resource.statistics.totalFavorites}
              </Button>
            </div>

            <div className="flex items-center gap-3">
              {/* Track Download Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownload}
                disabled={incrementDownload.isPending}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Track Download
              </Button>

              {/* Download Package Button */}
              <Button
                variant="default"
                size="sm"
                onClick={handleDownloadPackage}
                disabled={downloadPackage.isPending}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                {downloadPackage.isPending ? "Downloading..." : "Download Package"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
} 