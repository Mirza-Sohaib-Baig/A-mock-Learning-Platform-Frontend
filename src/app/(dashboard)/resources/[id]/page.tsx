"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Header, HeaderTitle } from "@/components/header";
import { useDislikeResource, useDownloadPackage, useFavoriteResource, useIncrementDownload, useLearnerResource, useLikeResource } from "@/hooks/use-learner-resources";
import { format } from "date-fns";
import { ArrowLeft, BookOpen, Calendar, Crown, Download, Eye, ExternalLink, File, FileText, Heart, Image, Music, Play, ThumbsDown, ThumbsUp, User, Video } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

// Helper function to get attachment URL
const getAttachmentUrl = (attachment: any, resourceId: string): string => {
  if (attachment.directUrl) {
    if (attachment.directUrl.startsWith('http://') || attachment.directUrl.startsWith('https://')) {
      return attachment.directUrl;
    }
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || '';
    const cleanBaseUrl = baseUrl.replace(/\/$/, '');
    return `${cleanBaseUrl}${attachment.directUrl.startsWith('/') ? '' : '/'}${attachment.directUrl}`;
  }
  
  if (attachment.staticUrl) {
    if (attachment.staticUrl.startsWith('http://') || attachment.staticUrl.startsWith('https://')) {
      return attachment.staticUrl;
    }
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || '';
    const cleanBaseUrl = baseUrl.replace(/\/$/, '');
    return `${cleanBaseUrl}${attachment.staticUrl.startsWith('/') ? '' : '/'}${attachment.staticUrl}`;
  }
  
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || '';
  const cleanBaseUrl = baseUrl.replace(/\/$/, '');
  return `${cleanBaseUrl}/learner/resources/${resourceId}/attachments/${attachment.attachmentId}`;
};

// Helper function to format file size
const formatFileSize = (bytes: string | number): string => {
  const size = typeof bytes === 'string' ? parseInt(bytes) : bytes;
  if (size === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(size) / Math.log(k));
  return parseFloat((size / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default function ResourceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const resourceId = params.id as string;

  const { data: resource, isLoading, error } = useLearnerResource(resourceId);
  const likeResource = useLikeResource();
  const dislikeResource = useDislikeResource();
  const favoriteResource = useFavoriteResource();
  const downloadPackage = useDownloadPackage();
  const incrementDownload = useIncrementDownload();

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
      await incrementDownload.mutateAsync(resource.resourceId);
    } catch (error) {
      console.error('Error downloading resource:', error);
    }
  };

  // Enhanced download function that forces direct download to downloads folder (same as admin)
  const handleDirectDownload = async (url: string, filename: string) => {
    try {
      // Fetch the file as blob to ensure we can control the download
      const response = await fetch(url, {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit', // Don't send credentials to avoid CORS issues
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch file: ${response.status}`);
      }
      
      // Get the blob data with correct MIME type
      const blob = await response.blob();
      
      // Create blob URL
      const blobUrl = URL.createObjectURL(blob);
      
      // Create download link with specific attributes to force download
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      link.style.display = 'none';
      link.setAttribute('download', filename); // Explicitly set download attribute
      
      // Add to DOM temporarily
      document.body.appendChild(link);
      
      // Force click event
      link.dispatchEvent(new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        view: window
      }));
      
      // Clean up immediately
      document.body.removeChild(link);
      
      // Clean up blob URL after a short delay to ensure download starts
      setTimeout(() => {
        URL.revokeObjectURL(blobUrl);
      }, 100);
      
      // Increment download count
      if (resource) {
        await incrementDownload.mutateAsync(resource.resourceId);
      }
      
      // Download completed successfully
      
    } catch (error) {
      console.error('Download failed:', error);
      
      // Fallback: Use browser's built-in download with proper headers
      try {
        // Create a form to POST the download request
        const form = document.createElement('form');
        form.method = 'GET';
        form.action = url;
        form.style.display = 'none';
        
        // Add download attribute via hidden input
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = 'download';
        input.value = filename;
        form.appendChild(input);
        
        document.body.appendChild(form);
        form.submit();
        document.body.removeChild(form);
        
        if (resource) {
          await incrementDownload.mutateAsync(resource.resourceId);
        }
        // Download initiated
        
      } catch (fallbackError) {
        console.error('All download methods failed:', fallbackError);
        
        // Last resort: open in new tab with download hint
        window.open(url + '?download=' + encodeURIComponent(filename), '_blank');
        if (resource) {
          await incrementDownload.mutateAsync(resource.resourceId);
        }
        // Fallback: file opened in browser
      }
    }
  };

  const handleAttachmentDownload = async (attachment: any) => {
    if (!resource) return;
    try {
      const url = getAttachmentUrl(attachment, resource.resourceId);
      const token = localStorage.getItem('access_token');
      
      const response = await fetch(url, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });
      
      if (!response.ok) throw new Error('Download failed');
      
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = attachment.originalName || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      
      await incrementDownload.mutateAsync(resource.resourceId);
    } catch (error) {
      console.error('Error downloading attachment:', error);
    }
  };

  const getAttachmentViewUrl = (attachment: any, resourceId: string): string => {
    const baseUrl = getAttachmentUrl(attachment, resourceId);
    const token = localStorage.getItem('access_token');
    return token ? `${baseUrl}?token=${encodeURIComponent(token)}` : baseUrl;
  };

  const renderResourceContent = () => {
    if (!resource) return null;
    
    // Resource structure is now well understood - debug logging removed
    
    const format = resource.format.toLowerCase();
    
    switch (format) {
      case 'article':
        return resource.content ? (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Article Content</h4>
            <div 
              className="prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: resource.content }}
            />
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-gray-500">No content available</p>
          </div>
        );

      case 'link':
        return resource.content ? (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">External Link</h4>
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <ExternalLink className="h-5 w-5 text-blue-600 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-500 mb-1">URL</p>
                  <p className="text-sm font-mono text-gray-900 truncate">{resource.content}</p>
                </div>
              </div>
              <Button
                onClick={() => window.open(resource.content!, '_blank')}
                className="w-full"
                size="lg"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Open Link
              </Button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-gray-500">No link URL available</p>
          </div>
        );

      case 'video':
        const videoBucketUrl = (resource as any).bucket_url || (resource as any).bucketUrl;
        
        // Check for directUrl or bucket_url first
        if ((resource as any).directUrl || videoBucketUrl) {
          const videoUrl = (resource as any).directUrl || videoBucketUrl;
          return (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Video</h4>
              <div className="aspect-video w-full rounded-lg overflow-hidden bg-gray-100">
                <video
                  controls
                  className="w-full h-full"
                  src={videoUrl}
                >
                  Your browser does not support the video tag.
                </video>
              </div>
            </div>
          );
        }
        
        // Fallback to attachments
        const videoAttachments = resource.attachments?.filter(a => 
          a.mimeType?.startsWith('video/') || a.type === 'video'
        ) || [];
        
        if (videoAttachments.length > 0) {
          return (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Video</h4>
              <div className="space-y-4">
                {videoAttachments.map((attachment) => {
                  const videoUrl = getAttachmentViewUrl(attachment, resource.resourceId);
                  return (
                    <div key={attachment.attachmentId} className="space-y-3">
                      <div className="aspect-video w-full rounded-lg overflow-hidden bg-gray-100">
                        <video
                          controls
                          className="w-full h-full"
                        >
                          <source src={videoUrl} type={attachment.mimeType} />
                          Your browser does not support the video tag.
                        </video>
                      </div>
                      <div className="flex items-center justify-between text-sm text-gray-600">
                        <span>{attachment.originalName}</span>
                        <span>{formatFileSize(attachment.fileSize)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        } else {
          return (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Video</h4>
              <div className="text-center py-8">
                <Video className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-500 mb-2">No video file available</p>
                <p className="text-sm text-gray-400">This resource doesn't have any video files attached.</p>
              </div>
            </div>
          );
        }

      case 'pdf':
        const bucketUrl = (resource as any).bucket_url || (resource as any).bucketUrl;
        
        // Check for directUrl or bucket_url first
        if ((resource as any).directUrl || bucketUrl) {
          const pdfUrl = (resource as any).directUrl || bucketUrl;
          return (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">PDF Document</h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <FileText className="h-5 w-5 text-red-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{resource.title}</p>
                    <p className="text-xs text-gray-500">PDF Document</p>
                  </div>
                </div>
                <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                  <iframe
                    src={pdfUrl}
                    className="w-full h-full"
                    title={resource.title}
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => handleDirectDownload(pdfUrl!, `${resource.title}.pdf`)}
                    className="w-full"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download PDF
                  </Button>
                </div>
              </div>
            </div>
          );
        }
        
        // Fallback to attachments
        const pdfAttachments = resource.attachments?.filter(a => 
          a.mimeType === 'application/pdf' || a.type === 'pdf' || a.originalName?.toLowerCase().endsWith('.pdf')
        ) || [];
        
        if (pdfAttachments.length > 0) {
          const pdfAttachment = pdfAttachments[0];
          const pdfUrlWithAuth = getAttachmentViewUrl(pdfAttachment, resource.resourceId);
          return (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">PDF Document</h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <FileText className="h-5 w-5 text-red-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{pdfAttachment.originalName}</p>
                    <p className="text-xs text-gray-500">{formatFileSize(pdfAttachment.fileSize)}</p>
                  </div>
                </div>
                <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                  <iframe
                    src={pdfUrlWithAuth}
                    className="w-full h-full"
                    title={pdfAttachment.originalName}
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => handleAttachmentDownload(pdfAttachment)}
                    className="w-full"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download PDF
                  </Button>
                </div>
              </div>
            </div>
          );
        } else {
          return (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">PDF Document</h4>
              <div className="text-center py-8">
                <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-500 mb-2">No PDF file available</p>
                <p className="text-sm text-gray-400">This resource doesn't have any PDF files attached.</p>
              </div>
            </div>
          );
        }

      case 'audio':
        const audioBucketUrl = (resource as any).bucket_url || (resource as any).bucketUrl;
        const audioDirectUrl = (resource as any).directUrl;
        
        // Audio URLs resolved successfully
        
        // Check for directUrl or bucket_url first (prioritize directUrl like admin)
        if (audioDirectUrl || audioBucketUrl) {
          const audioUrl = audioDirectUrl || audioBucketUrl;
          return (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Audio</h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <Music className="h-5 w-5 text-purple-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{resource.title}</p>
                    <p className="text-xs text-gray-500">Audio File</p>
                  </div>
                </div>
                <div className="w-full">
                  <audio
                    src={audioUrl}
                    controls
                    className="w-full"
                  >
                    Your browser does not support the audio tag.
                  </audio>
                </div>
                <Button
                  variant="outline"
                  onClick={() => {
                    // Get file extension from URL or default to mp3
                    const fileExtension = audioUrl?.split('.').pop()?.toLowerCase() || 'mp3';
                    handleDirectDownload(audioUrl!, `${resource.title}.${fileExtension}`);
                  }}
                  className="w-full"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Audio
                </Button>
              </div>
            </div>
          );
        }
        
        // Fallback to attachments
        const audioAttachments = resource.attachments?.filter(a => 
          a.mimeType?.startsWith('audio/') || a.type === 'audio'
        ) || [];
        
        if (audioAttachments.length > 0) {
          const audioAttachment = audioAttachments[0];
          const audioSrc = getAttachmentViewUrl(audioAttachment, resource.resourceId);
          return (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Audio</h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <Music className="h-5 w-5 text-purple-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{audioAttachment.originalName}</p>
                    <p className="text-xs text-gray-500">{formatFileSize(audioAttachment.fileSize)}</p>
                  </div>
                </div>
                <div className="w-full">
                  <audio
                    src={audioSrc}
                    controls
                    className="w-full"
                  >
                    Your browser does not support the audio tag.
                  </audio>
                </div>
                <Button
                  variant="outline"
                  onClick={() => handleAttachmentDownload(audioAttachment)}
                  className="w-full"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Audio
                </Button>
              </div>
            </div>
          );
        } else {
          return (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <p className="text-gray-500">No audio available</p>
            </div>
          );
        }

      case 'image':
        const imageBucketUrl = (resource as any).bucket_url || (resource as any).bucketUrl;
        const imageDirectUrl = (resource as any).directUrl;
        
        // Image URLs resolved successfully
        
        // Check for directUrl or bucket_url first (prioritize directUrl like admin)
        if (imageDirectUrl || imageBucketUrl) {
          const imageUrl = imageDirectUrl || imageBucketUrl;
          const fileExtension = imageUrl.split('.').pop()?.toLowerCase() || '';
          
          return (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Image</h4>
              <div className="space-y-4">
                <div className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                  <div className="aspect-video w-full bg-gray-100 overflow-hidden">
                    <img
                      src={imageUrl}
                      alt={resource.title}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-sm font-medium text-gray-900 mb-1">
                      {resource.title}
                    </p>
                    <p className="text-xs text-gray-500 mb-3">
                      {fileExtension.toUpperCase()} Image
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() => handleDirectDownload(imageUrl!, `${resource.title}.${fileExtension}`)}
                        className="w-full"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download Image
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        }
        
        // Fallback to attachments
        const imageAttachments = resource.attachments?.filter(a => 
          a.mimeType?.startsWith('image/') || a.type === 'image'
        ) || [];
        
        if (imageAttachments.length > 0) {
          return (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">
                Images ({imageAttachments.length})
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {imageAttachments.map((attachment) => {
                  const imageUrlWithAuth = getAttachmentViewUrl(attachment, resource.resourceId);
                  return (
                    <div
                      key={attachment.attachmentId}
                      className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                    >
                      <div className="aspect-video w-full bg-gray-100 overflow-hidden">
                        <img
                          src={imageUrlWithAuth}
                          alt={attachment.originalName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-3">
                        <p className="text-sm font-medium text-gray-900 truncate mb-1">
                          {attachment.originalName}
                        </p>
                        <p className="text-xs text-gray-500 mb-3">
                          {formatFileSize(attachment.fileSize)}
                        </p>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAttachmentDownload(attachment)}
                            className="w-full"
                          >
                            <Download className="h-3 w-3 mr-1" />
                            Download
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        } else {
          return (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <p className="text-gray-500">No images available</p>
            </div>
          );
        }

      case 'document':
        const docBucketUrl = (resource as any).bucket_url || (resource as any).bucketUrl;
        
        // Document URLs resolved successfully
        
        // Check for directUrl or bucket_url first
        if ((resource as any).directUrl || docBucketUrl) {
          const docUrl = (resource as any).directUrl || docBucketUrl;
          const fileExtension = docUrl.split('.').pop()?.toLowerCase() || '';
          const getDocumentIcon = () => {
            switch (fileExtension) {
              case 'docx':
              case 'doc':
                return '📄';
              case 'xlsx':
              case 'xls':
                return '📊';
              case 'pptx':
              case 'ppt':
                return '📋';
              case 'txt':
                return '📝';
              default:
                return '📄';
            }
          };
          
          const getDocumentType = () => {
            switch (fileExtension) {
              case 'docx':
              case 'doc':
                return 'Word Document';
              case 'xlsx':
              case 'xls':
                return 'Excel Spreadsheet';
              case 'pptx':
              case 'ppt':
                return 'PowerPoint Presentation';
              case 'txt':
                return 'Text Document';
              default:
                return 'Document File';
            }
          };
          
          return (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Document</h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl">{getDocumentIcon()}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{resource.title}</p>
                    <p className="text-xs text-gray-500">{getDocumentType()}</p>
                  </div>
                </div>
                
                {/* Document preview */}
                {/* Document preview - Test both approaches */}
                {['docx', 'doc', 'xlsx', 'xls', 'pptx', 'ppt'].includes(fileExtension) ? (
                  <div className="space-y-4">
                    <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                      <iframe
                        src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(docUrl)}`}
                        className="w-full h-full"
                        title={resource.title}
                        onError={() => {
                          console.error('Office Online viewer failed to load document');
                        }}
                      />
                    </div>
                    <div className="text-xs text-gray-500 text-center">
                      Document preview powered by Microsoft Office Online
                    </div>
                  </div>
                ) : fileExtension === 'txt' ? (
                  <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                    <iframe
                      src={docUrl}
                      className="w-full h-full"
                      title={resource.title}
                    />
                  </div>
                ) : (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <FileText className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <h5 className="text-sm font-medium text-blue-900 mb-1">Document Preview</h5>
                        <p className="text-sm text-blue-700">
                          This document cannot be previewed directly in the browser. 
                          Please download it to view the content, or open it in a new tab to let your browser handle it.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => handleDirectDownload(docUrl!, `${resource.title}.${fileExtension}`)}
                    className="w-full"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Document
                  </Button>
                </div>
              </div>
            </div>
          );
        }
        
        // Fallback to attachments
        const docAttachments = resource.attachments?.filter(a => 
          !a.mimeType?.startsWith('image/') && 
          !a.mimeType?.startsWith('video/') && 
          !a.mimeType?.startsWith('audio/') &&
          a.mimeType !== 'application/pdf'
        ) || [];
        
        if (docAttachments.length > 0) {
          return (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Documents</h4>
              <div className="space-y-3">
                {docAttachments.map((attachment) => {
                  const docUrl = getAttachmentViewUrl(attachment, resource.resourceId);
                  return (
                    <div
                      key={attachment.attachmentId}
                      className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <FileText className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {attachment.originalName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatFileSize(attachment.fileSize)} • {attachment.downloadCount} downloads
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleAttachmentDownload(attachment)}
                          className="w-full"
                        >
                          <Download className="h-3 w-3 mr-1" />
                          Download
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        } else {
          return (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Document</h4>
              <div className="text-center py-8">
                <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-500 mb-2">No document file available</p>
                <p className="text-sm text-gray-400">This resource doesn't have any document files attached.</p>
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-xs text-yellow-700">
                    <strong>Note:</strong> This resource may need to be re-uploaded or the file may not have been processed correctly.
                  </p>
                </div>
              </div>
            </div>
          );
        }

      default:
        // Fallback: show content if available, otherwise show attachments
        return (
          <>
            {resource.content && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Content</h4>
                <div 
                  className="prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: resource.content }}
                />
              </div>
            )}
            {resource.attachments && resource.attachments.length > 0 && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Attachments</h4>
                <div className="space-y-3">
                  {resource.attachments.map((attachment) => {
                    const attachmentUrlWithAuth = getAttachmentViewUrl(attachment, resource.resourceId);
                    return (
                      <div
                        key={attachment.attachmentId}
                        className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg"
                      >
                        <FileText className="h-5 w-5 text-gray-500" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {attachment.originalName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatFileSize(attachment.fileSize)}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAttachmentDownload(attachment)}
                            className="w-full"
                          >
                            <Download className="h-3 w-3 mr-1" />
                            Download
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        );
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
    <>
      <Header>
        <HeaderTitle>{resource.title}</HeaderTitle>
      </Header>
      
      <div className="min-h-screen bg-white flex">
        {/* Left Side - Hero + Content (3/4 width) */}
        <div className="flex-1 w-3/4">
          {/* Header Section - Dark container with white content card */}
          <div className="relative px-4 py-6" style={{ backgroundColor: '#333333' }}>
          <div className="max-w-6xl mx-auto">
            <div className="bg-white rounded-2xl overflow-hidden shadow-lg">
              <div className="flex">
                {/* Left: Content Area */}
                <div className="w-1/2 p-8 flex flex-col justify-center relative">
                  {/* Crown icon - top left of content area */}
                  <div className="absolute top-4 left-8 w-8 h-8 bg-black rounded-full flex items-center justify-center">
                    <Crown className="h-4 w-4 text-yellow-400 fill-current" />
                  </div>
                  
                  <h1 className="text-3xl font-bold text-gray-900 mb-6">
                  {resource.title}
                </h1>
                  <div className="flex items-center gap-2 mb-6">
                    <Badge className="bg-blue-100 text-blue-700 text-sm px-3 py-1">
                      {resource.format}
                    </Badge>
                  {resource.category && (
                      <Badge className="bg-blue-100 text-blue-700 text-sm px-3 py-1">
                      {resource.category.name}
                    </Badge>
                  )}
                </div>
                  <p className="text-gray-600 leading-relaxed">
                    {resource.content ? (
                      <div dangerouslySetInnerHTML={{ __html: resource.content.substring(0, 200) + '...' }} />
                    ) : (
                      "The SQL Murder Mystery is an interactive and gamified experience designed to teach SQL in a realistic context..."
                    )}
                  </p>
                  
                  {/* Heart Button - bottom left of content area */}
                  <button
                    className={`absolute bottom-4 left-8 w-12 h-12 rounded-full bg-white shadow-lg border border-gray-200 flex items-center justify-center transition-colors ${
                      resource.userInteractions.isFavorited 
                        ? 'text-red-500' 
                        : 'text-gray-600 hover:text-red-400'
                    }`}
                    onClick={handleFavorite}
                    disabled={favoriteResource.isPending}
                  >
                    <Heart className={`h-5 w-5 ${resource.userInteractions.isFavorited ? 'fill-current' : ''}`} />
                  </button>
              </div>
                
                  {/* Right: Image Area */}
                  <div className="w-1/2 relative p-6">
                    <div className="h-64 bg-gradient-to-br from-orange-100 via-yellow-50 to-red-50 flex items-center justify-center relative rounded-lg">
                    {/* Books and educational items like in Figma */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-8xl">📚</div>
            </div>

                    
                </div>
              </div>
              </div>
              </div>
            </div>
          </div>

         {/* Main Content */}
         <div className="max-w-4xl mx-auto px-8 py-8">
           {renderResourceContent()}
                     </div>
                   </div>

      {/* Right Sidebar - 1/4 width, Full Height */}
      <div className="w-1/4 bg-gray-50 border-l border-gray-200 min-h-screen p-6 space-y-6">
            {/* Related Resources */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Related Resources</h3>
              <div className="space-y-3">
                {/* Mock Related Resources */}
                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:shadow-sm transition-shadow cursor-pointer">
                  <div className="w-12 h-12 rounded bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                    <div className="text-lg">🤖</div>
               </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm text-gray-900 truncate">Computer Vision Tutorial..</h4>
                    <p className="text-xs text-gray-500">This Scikit-learn projects tutorial introduces the basics of computer..</p>
             </div>
                  <ArrowLeft className="h-4 w-4 text-gray-400 rotate-180" />
        </div>

                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:shadow-sm transition-shadow cursor-pointer">
                  <div className="w-12 h-12 rounded bg-gradient-to-br from-green-100 to-blue-100 flex items-center justify-center">
                    <div className="text-lg">🌐</div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm text-gray-900 truncate">Networking Tips to Expand..</h4>
                    <p className="text-xs text-gray-500">Nine practical tips to create a network that supports your career..</p>
                    </div>
                  <ArrowLeft className="h-4 w-4 text-gray-400 rotate-180" />
                  </div>

                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:shadow-sm transition-shadow cursor-pointer">
                  <div className="w-12 h-12 rounded bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center">
                    <div className="text-lg">💻</div>
                    </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm text-gray-900 truncate">HTML Responsive Web Design</h4>
                    <p className="text-xs text-gray-500">An introductory tutorial on creating web pages that look good..</p>
                  </div>
                  <ArrowLeft className="h-4 w-4 text-gray-400 rotate-180" />
                    </div>

                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:shadow-sm transition-shadow cursor-pointer">
                  <div className="w-12 h-12 rounded bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                    <div className="text-lg">🎯</div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm text-gray-900 truncate">Goal Setting Templates..</h4>
                    <p className="text-xs text-gray-500">Templates and worksheets to facilitate structured goal-setting..</p>
                    </div>
                  <ArrowLeft className="h-4 w-4 text-gray-400 rotate-180" />
                  </div>
                </div>
              </div>

            {/* Related Courses */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Related Courses</h3>
              <div className="space-y-3">
                {/* Mock Related Courses */}
                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:shadow-sm transition-shadow cursor-pointer">
                  <div className="w-12 h-12 rounded bg-gradient-to-br from-yellow-100 to-orange-100 flex items-center justify-center">
                    <div className="text-lg">📚</div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm text-gray-900 truncate">Test Curriculum</h4>
                    <p className="text-xs text-gray-500">This is a test curriculum course for demonstration purposes.</p>
                  </div>
                  <ArrowLeft className="h-4 w-4 text-gray-400 rotate-180" />
                </div>

                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:shadow-sm transition-shadow cursor-pointer">
                  <div className="w-12 h-12 rounded bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
                    <div className="text-lg">⚙️</div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm text-gray-900 truncate">Software Engineering</h4>
                    <p className="text-xs text-gray-500">Full Stack Software Engineering Course</p>
                  </div>
                  <ArrowLeft className="h-4 w-4 text-gray-400 rotate-180" />
                </div>
              </div>
        </div>
      </div>
    </div>
    </>
  );
} 