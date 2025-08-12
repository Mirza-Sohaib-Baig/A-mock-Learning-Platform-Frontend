"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useDislikeResource, useDownloadPackage, useFavoriteResource, useLearnerResource, useLikeResource } from "@/hooks/use-learner-resources";
import { format } from "date-fns";
import { ArrowLeft, BookOpen, Calendar, Download, Eye, File, FileText, Heart, Image, ThumbsDown, ThumbsUp, User, Video } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

export default function ResourceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const resourceId = params.id as string;

  const { data: resource, isLoading, error } = useLearnerResource(resourceId);
  const likeResource = useLikeResource();
  const dislikeResource = useDislikeResource();
  const favoriteResource = useFavoriteResource();
  const downloadPackage = useDownloadPackage();

  const getFormatIcon = (format: string) => {
    switch (format.toLowerCase()) {
      case 'article':
      case 'document':
        return <FileText className="h-6 w-6 text-blue-600" />;
      case 'video':
        return <Video className="h-6 w-6 text-red-600" />;
      case 'image':
        return <Image className="h-6 w-6 text-green-600" />;
      default:
        return <File className="h-6 w-6 text-gray-600" />;
    }
  };

  const handleLike = async () => {
    if (!resource) return;
    try {
      await likeResource.mutateAsync(resource.resourceId);
    } catch (error) {
      console.error('Error liking resource:', error);
    }
  };

  const handleDislike = async () => {
    if (!resource) return;
    try {
      await dislikeResource.mutateAsync(resource.resourceId);
    } catch (error) {
      console.error('Error disliking resource:', error);
    }
  };

  const handleFavorite = async () => {
    if (!resource) return;
    try {
      await favoriteResource.mutateAsync(resource.resourceId);
    } catch (error) {
      console.error('Error favoriting resource:', error);
    }
  };



  const handleDownload = async () => {
    if (!resource) return;
    try {
      await downloadPackage.mutateAsync(resource.resourceId);
    } catch (error) {
      console.error('Error downloading resource:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="h-64 bg-gray-200 rounded mb-6"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
            <div>
              <div className="h-48 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !resource) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Resource Not Found</h1>
          <p className="text-gray-600 mb-6">The resource you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <Button 
        variant="ghost" 
        onClick={() => router.back()}
        className="mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Resources
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                {getFormatIcon(resource.format)}
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {resource.title}
                </h1>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    {getFormatIcon(resource.format)}
                    <span className="capitalize">{resource.format}</span>
                  </div>
                  {resource.category && (
                    <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                      {resource.category.name}
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Course Info */}
            {resource.course && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <div className="flex items-center gap-2 text-blue-800">
                  <BookOpen className="h-4 w-4" />
                  <span className="font-medium">Part of Course:</span>
                  <span>{resource.course.title}</span>
                </div>
              </div>
            )}

            {/* Uploader Info */}
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>
                  {resource.uploadedBy.firstName} {resource.uploadedBy.lastName}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>
                  {format(new Date(resource.createdAt), 'MMM dd, yyyy')}
                </span>
              </div>
            </div>
          </div>

          <Separator className="my-6" />

                     {/* Content */}
           {resource.content && (
             <div className="mb-8">
               <h2 className="text-xl font-semibold text-gray-900 mb-4">Content</h2>
               <div 
                 className="prose prose-lg max-w-none text-gray-700"
                 dangerouslySetInnerHTML={{ __html: resource.content }}
               />
             </div>
           )}

           {/* Attachments */}
           {resource.attachments && resource.attachments.length > 0 && (
             <div className="mb-8">
               <h2 className="text-xl font-semibold text-gray-900 mb-4">Attachments</h2>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {resource.attachments.map((attachment) => (
                   <div key={attachment.attachmentId} className="border border-gray-200 rounded-lg p-4">
                     <div className="flex items-center gap-3">
                       {attachment.type === 'image' && (
                         <img 
                           src={attachment.directUrl || attachment.staticUrl || ''}
                           alt={attachment.originalName}
                           className="w-16 h-16 object-cover rounded"
                           onError={(e) => {
                             e.currentTarget.style.display = 'none';
                           }}
                         />
                       )}
                       <div className="flex-1">
                         <h4 className="font-medium text-gray-900 text-sm">
                           {attachment.originalName}
                         </h4>
                         <p className="text-xs text-gray-500 mt-1">
                           {attachment.fileSize} • {attachment.mimeType}
                         </p>
                         <p className="text-xs text-gray-500">
                           Downloads: {attachment.downloadCount}
                         </p>
                       </div>
                       <Button
                         variant="outline"
                         size="sm"
                         onClick={() => {
                           const link = document.createElement('a');
                           link.href = attachment.downloadUrl;
                           link.download = attachment.originalName;
                           link.click();
                         }}
                       >
                         Download
                       </Button>
                     </div>
                   </div>
                 ))}
               </div>
             </div>
           )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Resource Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Statistics */}
              <div className="space-y-3">
                <h3 className="font-medium text-gray-900">Statistics</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 text-gray-600">
                      <Eye className="h-4 w-4" />
                      <span className="text-sm">{resource.viewCount}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Views</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 text-gray-600">
                      <Download className="h-4 w-4" />
                      <span className="text-sm">{resource.downloadCount}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Downloads</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 text-gray-600">
                      <ThumbsUp className="h-4 w-4" />
                      <span className="text-sm">{resource.statistics.totalLikes}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Likes</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 text-gray-600">
                      <Heart className="h-4 w-4" />
                      <span className="text-sm">{resource.statistics.totalFavorites}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Favorites</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Actions */}
              <div className="space-y-3">
                <h3 className="font-medium text-gray-900">Actions</h3>
                <div className="space-y-2">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={handleLike}
                    disabled={likeResource.isPending}
                  >
                    <ThumbsUp className={`h-4 w-4 mr-2 ${resource.userInteractions.isLiked ? 'text-blue-600 fill-current' : ''}`} />
                    {resource.userInteractions.isLiked ? 'Liked' : 'Like'}
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={handleDislike}
                    disabled={dislikeResource.isPending}
                  >
                    <ThumbsDown className={`h-4 w-4 mr-2 ${resource.userInteractions.isDisliked ? 'text-red-600 fill-current' : ''}`} />
                    {resource.userInteractions.isDisliked ? 'Disliked' : 'Dislike'}
                  </Button>
                  
                                     <Button 
                     variant="outline" 
                     className="w-full justify-start"
                     onClick={handleFavorite}
                     disabled={favoriteResource.isPending}
                   >
                     <Heart className={`h-4 w-4 mr-2 ${resource.userInteractions.isFavorited ? 'text-red-600 fill-current' : ''}`} />
                     {resource.userInteractions.isFavorited ? 'Favorited' : 'Favorite'}
                   </Button>
                  
                  <Button 
                    className="w-full"
                    onClick={handleDownload}
                    disabled={downloadPackage.isPending}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Package
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
} 