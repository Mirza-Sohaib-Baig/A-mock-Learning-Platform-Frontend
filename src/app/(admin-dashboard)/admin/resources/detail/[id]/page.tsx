"use client";

import React, { use, useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { 
  CircleChevronLeft, 
  Eye, 
  Download, 
  Calendar, 
  User, 
  Tag, 
  FileText, 
  Image as ImageIcon,
  ExternalLink,
  Clock,
  BookOpen,
  Loader2,
  AlertCircle,
  Play,
  Music,
  Video as VideoIcon,
  ArrowLeft
} from "lucide-react";

// TypeScript declaration for mux-video custom element
declare global {
  namespace JSX {
    interface IntrinsicElements {
      "mux-video": {
        "playback-id"?: string;
        controls?: boolean;
        autoplay?: boolean;
        muted?: boolean;
        className?: string;
        title?: string;
        style?: React.CSSProperties;
      };
    }
  }
}
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Header } from "@/components/header";
import { LoadingOverlay } from "../../_components/loading-overlay";
import { useResource, useIncrementDownload } from "@/hooks/use-resources";
import { toast } from "sonner";

interface ResourceDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

// Helper function to get attachment URL (shared between components)
const getAttachmentUrl = (attachment: any, resourceId: string): string => {
  // First, try to use directUrl or staticUrl if they exist
  if (attachment.directUrl) {
    // If it's already a full URL, return it as-is
    if (attachment.directUrl.startsWith('http://') || attachment.directUrl.startsWith('https://')) {
      return attachment.directUrl;
    }
    // If it's a relative URL, prepend the base URL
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
  
  // Fallback: construct the resource attachment endpoint
  // NEXT_PUBLIC_API_URL already includes /api, so we don't add it again
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || '';
  const cleanBaseUrl = baseUrl.replace(/\/$/, '');
  return `${cleanBaseUrl}/resources/${resourceId}/attachments/${attachment.attachmentId}`;
};

// Helper function to extract file path from DigitalOcean URL
const extractFilePathFromUrl = (url: string, resourceId: string): string | null => {
  try {
    // Extract path from DigitalOcean Spaces URL
    // e.g., https://stellar-resources.nyc3.digitaloceanspaces.com/resources/resourceId/file.json
    // The backend endpoint expects the full path including "resources/resourceId/"
    const urlObj = new URL(url);
    // Remove leading slash from pathname
    let path = urlObj.pathname.startsWith('/') ? urlObj.pathname.slice(1) : urlObj.pathname;
    
    // Decode any URL-encoded characters in the path to avoid double-encoding
    // The path might already be URL-encoded (e.g., %20 for spaces)
    try {
      path = decodeURIComponent(path);
    } catch (e) {
      // If decoding fails, use the original path
      console.warn('Could not decode path, using original:', path);
    }
    
    return path || null;
  } catch (error) {
    console.error('Error extracting file path from URL:', error);
    return null;
  }
};

// MuxVideoPlayer component for Digital Ocean + MUX videos
function MuxVideoPlayer({ 
  resource, 
  onDownload,
  onDirectDownload
}: { 
  resource: any; 
  onDownload: () => void;
  onDirectDownload?: (url: string, filename: string) => Promise<void>;
}) {
  const [videoMetadata, setVideoMetadata] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const muxVideoRef = useRef<any>(null);

  useEffect(() => {
    const loadVideoMetadata = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Priority 1: Check if videoMetadata is already included in resource response
        const videoMetadataFromResource = (resource as any).videoMetadata;
        if (videoMetadataFromResource) {
          console.log('✅ Using videoMetadata from resource response:', videoMetadataFromResource);
          setVideoMetadata(videoMetadataFromResource);
          setIsLoading(false);
          return;
        }

        // Priority 2: Use backend endpoint to fetch JSON file (avoids CORS)
        const videoUrl = resource.directUrl || resource.bucketUrl || resource.bucket_url;
        if (!videoUrl || !videoUrl.toLowerCase().endsWith('.json')) {
          throw new Error('No valid JSON video metadata URL found');
        }

        const resourceId = resource.resourceId || resource.id;

        if (!resourceId) {
          throw new Error('Resource ID not found');
        }

        // Extract file path from DigitalOcean URL (needs resourceId to remove prefix)
        const filePath = extractFilePathFromUrl(videoUrl, resourceId);

        // Use the backend endpoint to fetch the JSON file
        const { httpClient } = await import('@/config/http-client');
        
        if (!filePath) {
          // Fallback: Use query parameter approach with full URL
          const encodedUrl = encodeURIComponent(videoUrl);
          const response = await httpClient.get(`/learner/resources/${resourceId}/files/anything`, {
            params: { url: encodedUrl }
          });
          const data = response.data.data || response.data;
          
          // Parse JSON content if it's a string
          let parsedData = data.content;
          if (typeof parsedData === 'string') {
            parsedData = JSON.parse(parsedData);
          }
          setVideoMetadata(parsedData);
        } else {
          // Use file path approach (preferred)
          // filePath should now be just the filename (e.g., "file.json")
          const response = await httpClient.get(`/learner/resources/${resourceId}/files/${encodeURIComponent(filePath)}`);
          const data = response.data.data || response.data;
          
          // Parse JSON content if it's a string
          let parsedData = data.content;
          if (typeof parsedData === 'string') {
            parsedData = JSON.parse(parsedData);
          }
          setVideoMetadata(parsedData);
        }
      } catch (err: any) {
        console.error('MuxVideoPlayer - Error loading metadata:', err);
        setError(err.response?.data?.message || err.message || 'Failed to load video metadata');
        toast.error('Failed to load video. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    if (resource.directUrl || resource.bucketUrl || resource.bucket_url || (resource as any).videoMetadata) {
      loadVideoMetadata();
    } else {
      setIsLoading(false);
      setError('No video URL found');
    }
  }, [resource.directUrl, resource.bucketUrl, resource.bucket_url, resource.resourceId, resource.id, resource]);

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
        <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-4">Video</h4>
        <div className="aspect-video w-full rounded-lg overflow-hidden bg-gray-100 dark:bg-muted flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400 dark:text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-gray-600 dark:text-muted-foreground">Loading video...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !videoMetadata) {
    return (
      <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
        <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-4">Video</h4>
        <div className="aspect-video w-full rounded-lg overflow-hidden bg-gray-100 dark:bg-muted flex items-center justify-center">
          <div className="text-center">
            <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-2" />
            <p className="text-sm text-gray-600 dark:text-muted-foreground">{error || 'Failed to load video'}</p>
            <p className="text-xs text-gray-500 dark:text-muted-foreground mt-1">Video metadata could not be loaded</p>
          </div>
        </div>
      </div>
    );
  }

  // Check if video is ready for playback
  const isVideoReady = videoMetadata.status === 'ready' && videoMetadata.playbackId;

  if (!isVideoReady) {
    return (
      <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
        <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-4">Video</h4>
        <div className="aspect-video w-full rounded-lg overflow-hidden bg-gray-100 dark:bg-muted flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-blue-500 dark:text-primary mx-auto mb-2" />
            <p className="text-sm text-gray-600 dark:text-muted-foreground">Video is being processed...</p>
            <p className="text-xs text-gray-500 dark:text-muted-foreground mt-1">
              Status: {videoMetadata.status || 'Processing'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Download video from Mux using muxUri from metadata
  const handleVideoDownload = async () => {
    if (!videoMetadata) {
      toast.error('Video metadata not available');
      return;
    }

    try {
      // Get the Mux URL from metadata
      const muxUrl = videoMetadata.muxUri;
      
      if (!muxUrl) {
        toast.error('Video URL not found in metadata');
        return;
      }

      // Mux provides HLS streams (.m3u8) which are adaptive streaming playlists
      // Direct MP4 downloads from Mux require backend processing or special handling
      if (muxUrl.includes('.m3u8') || muxUrl.includes('stream.mux.com')) {
        // For Mux HLS streams, download the playlist file
        // Users can then use tools like yt-dlp, VLC, or ffmpeg to convert to MP4
        try {
          const response = await fetch(muxUrl, {
            method: 'GET',
            mode: 'cors',
            credentials: 'omit',
          });
          
          if (!response.ok) {
            throw new Error(`Failed to fetch playlist: ${response.status}`);
          }
          
          const playlistText = await response.text();
          const blob = new Blob([playlistText], { type: 'application/vnd.apple.mpegurl' });
          const blobUrl = URL.createObjectURL(blob);
          
          const link = document.createElement('a');
          link.href = blobUrl;
          link.download = `${resource.title}.m3u8`;
          link.style.display = 'none';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          
          setTimeout(() => {
            URL.revokeObjectURL(blobUrl);
          }, 100);
          
          // Increment download count
          await onDownload();
          
          toast.success(
            'HLS playlist downloaded. Use a tool like yt-dlp, VLC, or ffmpeg to convert to MP4.',
            { duration: 8000 }
          );
        } catch (error: any) {
          console.error('Error downloading HLS playlist:', error);
          
          // Fallback: Copy URL to clipboard
          try {
            await navigator.clipboard.writeText(muxUrl);
            toast.info(
              'Video URL copied to clipboard. Use yt-dlp or VLC to download: ' + muxUrl.substring(0, 50) + '...',
              { duration: 8000 }
            );
            
            await onDownload();
          } catch (clipboardError) {
            toast.error('Failed to download video. Please contact support.');
          }
        }
        
        return;
      }
      
      // For non-Mux URLs (direct video files), try direct download
      const fileExtension = muxUrl.split('.').pop()?.split('?')[0] || 'mp4';
      const filename = `${resource.title}.${fileExtension}`;
      
      if (onDirectDownload) {
        await onDirectDownload(muxUrl, filename);
      } else {
        const link = document.createElement('a');
        link.href = muxUrl;
        link.download = filename;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        await onDownload();
      }
      toast.success('Video download started');
    } catch (error: any) {
      console.error('Error downloading video:', error);
      toast.error(error.message || 'Failed to download video');
    }
  };

  return (
    <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
      <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-4">Video</h4>
      <div className="aspect-video w-full rounded-lg overflow-hidden bg-gray-100 dark:bg-muted">
        {/* Use Mux player with playback ID */}
        {React.createElement("mux-video", {
          "playback-id": videoMetadata.playbackId,
          controls: true,
          className: "w-full h-full rounded-lg",
          title: resource.title,
          style: { width: "100%", height: "100%" },
          ref: muxVideoRef,
        })}
      </div>
      
      {/* Video metadata info */}
      <div className="mt-4 space-y-2">
        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-muted-foreground">
          {videoMetadata.duration && (
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>Duration: {Math.round(videoMetadata.duration)}s</span>
            </div>
          )}
          {videoMetadata.aspectRatio && (
            <div className="flex items-center gap-1">
              <VideoIcon className="h-4 w-4" />
              <span>Aspect Ratio: {videoMetadata.aspectRatio}</span>
            </div>
          )}
        </div>
        
        {videoMetadata.fileName && (
          <p className="text-xs text-gray-500 dark:text-muted-foreground">
            Original file: {videoMetadata.fileName}
          </p>
        )}
      </div>

      {/* Download button */}
      <div className="mt-4">
        <Button
          variant="outline"
          onClick={handleVideoDownload}
          className="w-full"
        >
          <Download className="h-4 w-4 mr-2" />
          Download Video
        </Button>
      </div>
    </div>
  );
}


// Helper function to decode HTML entities and ensure proper HTML rendering
const decodeHtmlContent = (html: string | null | undefined): string => {
  if (!html) return '';
  
  // If running in browser, use DOM to decode HTML entities
  if (typeof window !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.innerHTML = html;
    let decoded = textarea.value;
    
    // Check if content is double-encoded and decode again if needed
    let previousDecoded = decoded;
    let iterations = 0;
    while ((decoded.includes('&lt;') || decoded.includes('&gt;') || decoded.includes('&amp;')) && iterations < 3) {
      textarea.innerHTML = decoded;
      decoded = textarea.value;
      if (decoded === previousDecoded) break; // No change, stop
      previousDecoded = decoded;
      iterations++;
    }
    
    return decoded;
  }
  
  // Fallback for SSR: decode common HTML entities
  let decoded = html;
  decoded = decoded.replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  decoded = decoded.replace(/&amp;/g, '&');
  decoded = decoded.replace(/&quot;/g, '"');
  decoded = decoded.replace(/&#39;/g, "'");
  decoded = decoded.replace(/&nbsp;/g, ' ');
  decoded = decoded.replace(/&#x27;/g, "'");
  decoded = decoded.replace(/&#x2F;/g, '/');
  
  return decoded;
};

export default function ResourceDetailPage({ params }: ResourceDetailPageProps) {
  const router = useRouter();
  const { id } = use(params);
  
  const { data: resource, isLoading, error } = useResource(id);
  const incrementDownload = useIncrementDownload();

  const handleDownload = () => {
    incrementDownload.mutate(id, {
      onSuccess: () => {
      },
      onError: (error) => {
        toast.error("Failed to increment download count");
        console.error("Download error:", error);
      },
    });
  };

  // Enhanced download function that forces direct download to downloads folder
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
      handleDownload();
      
      // Show success message
      toast.success("File downloaded to your downloads folder!");
      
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
        
        handleDownload();
        toast.success("Download started!");
        
      } catch (fallbackError) {
        console.error('All download methods failed:', fallbackError);
        
        // Last resort: open in new tab with download hint
        window.open(url + '?download=' + encodeURIComponent(filename), '_blank');
        handleDownload();
        toast.info("File opened in new tab. Use browser's download option if needed.");
      }
    }
  };

  const handleAttachmentDownload = async (attachment: any) => {
    if (!resource) return;
    try {
      const url = getAttachmentUrl(attachment, resource.resourceId);
      
      // Fetch the file with authentication using httpClient
      const token = localStorage.getItem('access_token');
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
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
      
      handleDownload(); // Increment download count
    } catch (error) {
      console.error('Download error:', error);
      toast.error("Failed to download file");
    }
  };

  const getAttachmentViewUrl = (attachment: any, resourceId: string): string => {
    // For viewing, add token as query parameter for authentication
    const baseUrl = getAttachmentUrl(attachment, resourceId);
    const token = localStorage.getItem('access_token');
    return token ? `${baseUrl}?token=${encodeURIComponent(token)}` : baseUrl;
  };


  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="relative mx-auto mb-4">
            <div className="w-8 h-8 rounded-full border-2 border-gray-300"></div>
            <div className="absolute inset-0 w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin"></div>
          </div>
          <p className="text-gray-600">Loading resource details...</p>
        </div>
      </div>
    );
  }

  if (error || !resource) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Resource</h3>
          <p className="text-gray-600 mb-4">
            {error ? "Failed to load resource details. Please try again." : "Resource not found."}
          </p>
          <Button onClick={() => router.push("/admin/resources")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Resources
          </Button>
        </div>
      </div>
    );
  }

  const renderFormatContent = () => {
    const format = resource.format.toLowerCase();
    
    switch (format) {
      case 'article':
        return resource.content ? (
          <>
            <style dangerouslySetInnerHTML={{ __html: `
              .resource-content-html h1 {
                font-size: 2.25rem;
                font-weight: 700;
                margin-top: 0;
                margin-bottom: 0.5rem;
                color: rgb(17 24 39);
              }
              .resource-content-html h2 {
                font-size: 1.875rem;
                font-weight: 600;
                margin-top: 1.5rem;
                margin-bottom: 0.5rem;
                color: rgb(17 24 39);
              }
              .resource-content-html h3 {
                font-size: 1.5rem;
                font-weight: 600;
                margin-top: 1.25rem;
                margin-bottom: 0.5rem;
                color: rgb(17 24 39);
              }
              .resource-content-html h4 {
                font-size: 1.25rem;
                font-weight: 600;
                margin-top: 1rem;
                margin-bottom: 0.5rem;
                color: rgb(17 24 39);
              }
              .resource-content-html p {
                margin-top: 1rem;
                margin-bottom: 1rem;
                color: rgb(55 65 81);
                line-height: 1.75;
              }
              .resource-content-html ul, .resource-content-html ol {
                margin-top: 1rem;
                margin-bottom: 1rem;
                padding-left: 1.5rem;
                color: rgb(55 65 81);
              }
              .resource-content-html li {
                margin-top: 0.5rem;
                margin-bottom: 0.5rem;
              }
              .resource-content-html blockquote {
                border-left: 4px solid rgb(59 130 246);
                padding-left: 1rem;
                font-style: italic;
                margin-top: 1rem;
                margin-bottom: 1rem;
                color: rgb(55 65 81);
              }
              .resource-content-html img {
                max-width: 100%;
                height: auto;
                border-radius: 0.5rem;
                margin-top: 1rem;
                margin-bottom: 1rem;
              }
              .resource-content-html a {
                color: rgb(37 99 235);
                text-decoration: none;
              }
              .resource-content-html a:hover {
                text-decoration: underline;
              }
              .resource-content-html strong {
                font-weight: 700;
                color: rgb(17 24 39);
              }
              .resource-content-html code {
                background-color: rgb(243 244 246);
                padding: 0.125rem 0.25rem;
                border-radius: 0.25rem;
                font-size: 0.875rem;
              }
              .resource-content-html pre {
                background-color: rgb(17 24 39);
                color: rgb(243 244 246);
                padding: 1rem;
                border-radius: 0.5rem;
                overflow-x: auto;
                margin-top: 1rem;
                margin-bottom: 1rem;
              }
              .resource-content-html table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 1rem;
                margin-bottom: 1rem;
              }
              .resource-content-html th, .resource-content-html td {
                border: 1px solid rgb(209 213 219);
                padding: 0.5rem;
              }
              .resource-content-html th {
                background-color: rgb(249 250 251);
                font-weight: 600;
              }
              .resource-content-html figure {
                margin-top: 1rem;
                margin-bottom: 1rem;
              }
            ` }} />
            <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-4">Article Content</h4>
              <div 
                className="resource-content-html max-w-none"
                style={{ lineHeight: '1.75' }}
                dangerouslySetInnerHTML={{ __html: decodeHtmlContent(resource.content) }}
              />
            </div>
          </>
        ) : (
          <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
            <p className="text-gray-500 dark:text-muted-foreground">No content available</p>
          </div>
        );

      case 'link':
        return resource.content ? (
          <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-4">External Link</h4>
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-muted rounded-lg">
                <ExternalLink className="h-5 w-5 text-blue-600 dark:text-primary flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-500 dark:text-muted-foreground mb-1">URL</p>
                  <p className="text-sm font-mono text-gray-900 dark:text-foreground truncate">{resource.content}</p>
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
          <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
            <p className="text-gray-500 dark:text-muted-foreground">No link URL available</p>
          </div>
        );

      case 'video':
        // All videos go through MUX - directUrl contains JSON metadata
        if (resource.directUrl) {
          return <MuxVideoPlayer resource={resource} onDownload={handleDownload} onDirectDownload={handleDirectDownload} />;
        } else {
          return (
            <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
              <p className="text-gray-500 dark:text-muted-foreground">No video available</p>
            </div>
          );
        }

      case 'pdf':
        // Check for Digital Ocean file first
        if (resource.directUrl) {
          return (
            <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-4">PDF Document</h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-muted rounded-lg">
                  <FileText className="h-5 w-5 text-red-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-foreground">{resource.title}</p>
                    <p className="text-xs text-gray-500 dark:text-muted-foreground">PDF Document</p>
                  </div>
                </div>
                <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-gray-100 dark:bg-muted border border-gray-200 dark:border-border">
                  <iframe
                    src={resource.directUrl}
                    className="w-full h-full"
                    title={resource.title}
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      // Create a temporary anchor element to bypass pop-up blockers
                      const link = document.createElement('a');
                      link.href = resource.directUrl!;
                      link.target = '_blank';
                      link.rel = 'noopener noreferrer';
                      link.style.display = 'none';
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                    }}
                    className="flex-1"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Open in New Tab
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleDirectDownload(resource.directUrl!, `${resource.title}.pdf`)}
                    className="flex-1"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            </div>
          );
        }
        
        // Fallback to attachments for legacy resources
        const pdfAttachments = resource.attachments?.filter(a => 
          a.mimeType === 'application/pdf' || a.type === 'pdf' || a.originalName?.toLowerCase().endsWith('.pdf')
        ) || [];
        
        if (pdfAttachments.length > 0) {
          const pdfAttachment = pdfAttachments[0];
          const pdfUrlWithAuth = getAttachmentViewUrl(pdfAttachment, resource.resourceId);
          return (
            <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-4">PDF Document</h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-muted rounded-lg">
                  <FileText className="h-5 w-5 text-red-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-foreground">{pdfAttachment.originalName}</p>
                    <p className="text-xs text-gray-500 dark:text-muted-foreground">{formatFileSize(pdfAttachment.fileSize)}</p>
                  </div>
                </div>
                <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-gray-100 dark:bg-muted border border-gray-200 dark:border-border">
                  <iframe
                    src={pdfUrlWithAuth}
                    className="w-full h-full"
                    title={pdfAttachment.originalName}
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => window.open(pdfUrlWithAuth, '_blank')}
                    className="flex-1"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Open in New Tab
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleAttachmentDownload(pdfAttachment)}
                    className="flex-1"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            </div>
          );
        } else {
          return (
            <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
              <p className="text-gray-500 dark:text-muted-foreground">No PDF available</p>
            </div>
          );
        }

      case 'audio':
        // Check for Digital Ocean file first
        if (resource.directUrl) {
          return (
            <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-4">Audio</h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-muted rounded-lg">
                  <Music className="h-5 w-5 text-purple-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-foreground">{resource.title}</p>
                    <p className="text-xs text-gray-500 dark:text-muted-foreground">Audio File</p>
                  </div>
                </div>
                <div className="w-full">
                  <audio
                    src={resource.directUrl}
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
                    const fileExtension = resource.directUrl?.split('.').pop()?.toLowerCase() || 'mp3';
                    handleDirectDownload(resource.directUrl!, `${resource.title}.${fileExtension}`);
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
        
        // Fallback to attachments for legacy resources
        const audioAttachments = resource.attachments?.filter(a => 
          a.mimeType?.startsWith('audio/') || a.type === 'audio'
        ) || [];
        
        if (audioAttachments.length > 0) {
          const audioAttachment = audioAttachments[0];
          const audioSrc = getAttachmentViewUrl(audioAttachment, resource.resourceId);
          return (
            <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-4">Audio</h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-muted rounded-lg">
                  <Music className="h-5 w-5 text-purple-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-foreground">{audioAttachment.originalName}</p>
                    <p className="text-xs text-gray-500 dark:text-muted-foreground">{formatFileSize(audioAttachment.fileSize)}</p>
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
            <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
              <p className="text-gray-500 dark:text-muted-foreground">No audio available</p>
            </div>
          );
        }

      case 'image':
        // Check for Digital Ocean file first (single image resource)
        if (resource.directUrl) {
          // Get file extension to determine image type
          const fileExtension = resource.directUrl.split('.').pop()?.toLowerCase() || '';
          
          return (
            <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-4">Image</h4>
              <div className="space-y-4">
                <div className="border border-gray-200 dark:border-border rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                  <div className="aspect-video w-full bg-gray-100 overflow-hidden">
                    <img
                      src={resource.directUrl}
                      alt={resource.title}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        console.error('🖼️ Image failed to load:', resource.directUrl);
                        const target = e.currentTarget;
                        target.style.display = 'none';
                      }}
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-sm font-medium text-gray-900 dark:text-foreground mb-1">
                      {resource.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-muted-foreground mb-3">
                      {fileExtension.toUpperCase()} Image
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          // Create a temporary anchor element to bypass pop-up blockers
                          const link = document.createElement('a');
                          link.href = resource.directUrl!;
                          link.target = '_blank';
                          link.rel = 'noopener noreferrer';
                          link.style.display = 'none';
                          document.body.appendChild(link);
                          link.click();
                          document.body.removeChild(link);
                        }}
                        className="flex-1"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Full Size
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleDirectDownload(resource.directUrl!, `${resource.title}.${fileExtension}`)}
                        className="flex-1"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        }
        
        // Fallback to attachments for legacy image resources
        const imageAttachments = resource.attachments?.filter(a => 
          a.mimeType?.startsWith('image/') || a.type === 'image'
        ) || [];
        
        if (imageAttachments.length > 0) {
          return (
            <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-4">
                Images ({imageAttachments.length})
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {imageAttachments.map((attachment) => {
                  const imageUrlWithAuth = getAttachmentViewUrl(attachment, resource.resourceId);
                  return (
                    <div
                      key={attachment.attachmentId}
                      className="border border-gray-200 dark:border-border rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                    >
                      <div className="aspect-video w-full bg-gray-100 dark:bg-muted overflow-hidden">
                        <img
                          src={imageUrlWithAuth}
                          alt={attachment.originalName}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.currentTarget;
                            target.style.display = 'none';
                          }}
                        />
                      </div>
                      <div className="p-3">
                        <p className="text-sm font-medium text-gray-900 dark:text-foreground truncate mb-1">
                          {attachment.originalName}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-muted-foreground mb-3">
                          {formatFileSize(attachment.fileSize)}
                        </p>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(imageUrlWithAuth, '_blank')}
                            className="flex-1"
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAttachmentDownload(attachment)}
                            className="flex-1"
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
            <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
              <p className="text-gray-500 dark:text-muted-foreground">No images available</p>
            </div>
          );
        }

      case 'document':
        
        // Check for Digital Ocean file first
        if (resource.directUrl) {
          // Get file extension to determine document type
          const fileExtension = resource.directUrl.split('.').pop()?.toLowerCase() || '';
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
            <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-4">Document</h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-muted rounded-lg">
                  <div className="text-2xl">{getDocumentIcon()}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-foreground">{resource.title}</p>
                    <p className="text-xs text-gray-500 dark:text-muted-foreground">{getDocumentType()}</p>
                  </div>
                </div>
                
                {/* Document preview */}
                {['docx', 'doc', 'xlsx', 'xls', 'pptx', 'ppt'].includes(fileExtension) ? (
                  <div className="space-y-4">
                    <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-gray-100 dark:bg-muted border border-gray-200 dark:border-border">
                      <iframe
                        src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(resource.directUrl)}`}
                        className="w-full h-full"
                        title={resource.title}
                        onError={() => {
                          console.error('Office Online viewer failed to load document');
                        }}
                      />
                    </div>
                    <div className="text-xs text-gray-500 dark:text-muted-foreground text-center">
                      Document preview powered by Microsoft Office Online
                    </div>
                  </div>
                ) : fileExtension === 'txt' ? (
                  // For text files, we can try to display them directly
                  <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-gray-100 dark:bg-muted border border-gray-200 dark:border-border">
                    <iframe
                      src={resource.directUrl}
                      className="w-full h-full"
                      title={resource.title}
                    />
                  </div>
                ) : (
                  // For other document types, show the message
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <FileText className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <h5 className="text-sm font-medium text-blue-900 dark:text-blue-300 mb-1">Document Preview</h5>
                        <p className="text-sm text-blue-700 dark:text-blue-300">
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
                    onClick={() => {
                      // Create a temporary anchor element to bypass pop-up blockers
                      const link = document.createElement('a');
                      link.href = resource.directUrl!;
                      link.target = '_blank';
                      link.rel = 'noopener noreferrer';
                      link.style.display = 'none';
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                    }}
                    className="flex-1"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Open in New Tab
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleDirectDownload(resource.directUrl!, `${resource.title}.${fileExtension}`)}
                    className="flex-1"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            </div>
          );
        }
        
        // Fallback to attachments for legacy resources
        const docAttachments = resource.attachments?.filter(a => 
          !a.mimeType?.startsWith('image/') && 
          !a.mimeType?.startsWith('video/') && 
          !a.mimeType?.startsWith('audio/') &&
          a.mimeType !== 'application/pdf'
        ) || [];
        
        if (docAttachments.length > 0) {
          return (
            <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-4">Documents</h4>
              <div className="space-y-3">
                {docAttachments.map((attachment) => {
                  const docUrl = getAttachmentViewUrl(attachment, resource.resourceId);
                  return (
                    <div
                      key={attachment.attachmentId}
                      className="flex items-center gap-3 p-4 border border-gray-200 dark:border-border rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                        <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-foreground truncate">
                          {attachment.originalName}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-muted-foreground">
                          {formatFileSize(attachment.fileSize)} • {attachment.downloadCount} downloads
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(docUrl, '_blank')}
                        >
                          <ExternalLink className="h-3 w-3 mr-1" />
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleAttachmentDownload(attachment)}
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
            <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
              <p className="text-gray-500 dark:text-muted-foreground">No documents available</p>
            </div>
          );
        }

      default:
        // Fallback: show content if available, otherwise show attachments
        return (
          <>
            {resource.content && (
              <>
                <style dangerouslySetInnerHTML={{ __html: `
                  .resource-content-html h1 {
                    font-size: 2.25rem;
                    font-weight: 700;
                    margin-top: 0;
                    margin-bottom: 0.5rem;
                    color: rgb(17 24 39);
                  }
                  .resource-content-html h2 {
                    font-size: 1.875rem;
                    font-weight: 600;
                    margin-top: 1.5rem;
                    margin-bottom: 0.5rem;
                    color: rgb(17 24 39);
                  }
                  .resource-content-html h3 {
                    font-size: 1.5rem;
                    font-weight: 600;
                    margin-top: 1.25rem;
                    margin-bottom: 0.5rem;
                    color: rgb(17 24 39);
                  }
                  .resource-content-html h4 {
                    font-size: 1.25rem;
                    font-weight: 600;
                    margin-top: 1rem;
                    margin-bottom: 0.5rem;
                    color: rgb(17 24 39);
                  }
                  .resource-content-html p {
                    margin-top: 1rem;
                    margin-bottom: 1rem;
                    color: rgb(55 65 81);
                    line-height: 1.75;
                  }
                  .resource-content-html ul, .resource-content-html ol {
                    margin-top: 1rem;
                    margin-bottom: 1rem;
                    padding-left: 1.5rem;
                    color: rgb(55 65 81);
                  }
                  .resource-content-html li {
                    margin-top: 0.5rem;
                    margin-bottom: 0.5rem;
                  }
                  .resource-content-html blockquote {
                    border-left: 4px solid rgb(59 130 246);
                    padding-left: 1rem;
                    font-style: italic;
                    margin-top: 1rem;
                    margin-bottom: 1rem;
                    color: rgb(55 65 81);
                  }
                  .resource-content-html img {
                    max-width: 100%;
                    height: auto;
                    border-radius: 0.5rem;
                    margin-top: 1rem;
                    margin-bottom: 1rem;
                  }
                  .resource-content-html a {
                    color: rgb(37 99 235);
                    text-decoration: none;
                  }
                  .resource-content-html a:hover {
                    text-decoration: underline;
                  }
                  .resource-content-html strong {
                    font-weight: 700;
                    color: rgb(17 24 39);
                  }
                  .resource-content-html code {
                    background-color: rgb(243 244 246);
                    padding: 0.125rem 0.25rem;
                    border-radius: 0.25rem;
                    font-size: 0.875rem;
                  }
                  .resource-content-html pre {
                    background-color: rgb(17 24 39);
                    color: rgb(243 244 246);
                    padding: 1rem;
                    border-radius: 0.5rem;
                    overflow-x: auto;
                    margin-top: 1rem;
                    margin-bottom: 1rem;
                  }
                  .resource-content-html table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 1rem;
                    margin-bottom: 1rem;
                  }
                  .resource-content-html th, .resource-content-html td {
                    border: 1px solid rgb(209 213 219);
                    padding: 0.5rem;
                  }
                  .resource-content-html th {
                    background-color: rgb(249 250 251);
                    font-weight: 600;
                  }
                  .resource-content-html figure {
                    margin-top: 1rem;
                    margin-bottom: 1rem;
                  }
                ` }} />
                <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-4">Content</h4>
                  <div 
                    className="resource-content-html max-w-none"
                    style={{ lineHeight: '1.75' }}
                    dangerouslySetInnerHTML={{ __html: decodeHtmlContent(resource.content) }}
                  />
                </div>
              </>
            )}
            {resource.attachments && resource.attachments.length > 0 && (
              <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-4">Attachments</h4>
                <div className="space-y-3">
                  {resource.attachments.map((attachment) => {
                    const attachmentUrlWithAuth = getAttachmentViewUrl(attachment, resource.resourceId);
                    return (
                      <div
                        key={attachment.attachmentId}
                        className="flex items-center gap-3 p-4 border border-gray-200 dark:border-border rounded-lg"
                      >
                        <FileText className="h-5 w-5 text-gray-500 dark:text-muted-foreground" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-foreground truncate">
                            {attachment.originalName}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-muted-foreground">
                            {formatFileSize(attachment.fileSize)}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(attachmentUrlWithAuth, '_blank')}
                          >
                            <ExternalLink className="h-3 w-3 mr-1" />
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAttachmentDownload(attachment)}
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



  const formatFileSize = (bytes: string) => {
    const size = parseInt(bytes);
    if (size === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(size) / Math.log(k));
    return parseFloat((size / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFormatIcon = (format: string) => {
    switch (format.toLowerCase()) {
      case 'pdf':
        return <FileText className="h-4 w-4" />;
      case 'video':
        return <ExternalLink className="h-4 w-4" />;
      case 'link':
        return <ExternalLink className="h-4 w-4" />;
      case 'document':
        return <FileText className="h-4 w-4" />;
      case 'article':
        return <BookOpen className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (color: string | null) => {
    if (!color) return { bg: '#f3f4f6', text: '#374151' };
    
    const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    if (!hexRegex.test(color)) {
      return { bg: '#f3f4f6', text: '#374151' };
    }
    
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    
    return {
      bg: color,
      text: brightness > 128 ? '#000000' : '#ffffff'
    };
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="relative mx-auto mb-4">
            <div className="w-8 h-8 rounded-full border-2 border-gray-300 dark:border-border"></div>
            <div className="absolute inset-0 w-8 h-8 rounded-full border-2 border-blue-600 dark:border-primary border-t-transparent animate-spin"></div>
          </div>
          <p className="text-gray-600 dark:text-muted-foreground">Loading resource details...</p>
        </div>
      </div>
    );
  }

  if (error || !resource) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-2">Error Loading Resource</h3>
          <p className="text-gray-600 dark:text-muted-foreground mb-4">
            {error ? "Failed to load resource details. Please try again." : "Resource not found."}
          </p>
          <Button onClick={() => router.push("/admin/resources")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Resources
          </Button>
        </div>
      </div>
    );
  }

  const categoryColors = getCategoryColor(resource.category.color);

  return (
    <>
      <LoadingOverlay 
        isVisible={isLoading} 
        message="Loading resource details..." 
      />
      <Header>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/admin/resources")}
            className="text-gray-600 dark:text-muted-foreground hover:text-gray-900 dark:hover:text-foreground"
          >
            <CircleChevronLeft className="h-4 w-4" />
          </Button>
          <h5 className="font-semibold text-base text-black dark:text-foreground">Resource Details</h5>
        </div>
      </Header>
      
      <div className="p-6 bg-gray-50 dark:bg-background">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Resource Information */}
            <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                  {getFormatIcon(resource.format)}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-foreground mb-2">{resource.title}</h3>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <Tag className="h-4 w-4 text-gray-500" />
                      <Badge 
                        variant="secondary" 
                        className="text-xs"
                        style={{ 
                          backgroundColor: categoryColors.bg,
                          color: categoryColors.text
                        }}
                      >
                        {resource.category.name}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      {getFormatIcon(resource.format)}
                      <span className="text-sm text-gray-600 dark:text-muted-foreground capitalize">{resource.format}</span>
                    </div>
                  </div>
                                     <div className="flex items-center gap-2">
                     <Badge 
                       variant={resource.isActive ? "default" : "secondary"}
                       className={resource.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}
                     >
                       {resource.isActive ? "Active" : "Inactive"}
                     </Badge>
                   </div>
                </div>
              </div>
            </div>

            {/* Format-Specific Content */}
            {renderFormatContent()}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Resource Information */}
            <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-4">Resource Information</h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <User className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-muted-foreground">Uploaded By</p>
                    <p className="text-gray-900 dark:text-foreground">{resource.uploadedBy.firstName} {resource.uploadedBy.lastName}</p>
                    <p className="text-sm text-gray-600 dark:text-muted-foreground">{resource.uploadedBy.email}</p>
                  </div>
                </div>
                
                {resource.course && (
                  <div className="flex items-center gap-3">
                    <BookOpen className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500 dark:text-muted-foreground">Related Course</p>
                      <p className="text-gray-900 dark:text-foreground">{resource.course.title}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <Tag className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-muted-foreground">Category</p>
                    <p className="text-gray-900 dark:text-foreground">{resource.category.name}</p>
                    {resource.category.description && (
                      <p className="text-sm text-gray-600 dark:text-muted-foreground">{resource.category.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-muted-foreground">Format</p>
                    <p className="text-gray-900 dark:text-foreground capitalize">{resource.format}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Statistics */}
            <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-4">Statistics</h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Eye className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-muted-foreground">Views</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-foreground">{resource.viewCount}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Download className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-muted-foreground">Downloads</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-foreground">{resource.downloadCount}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* System Information */}
            <div className="bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-4">System Information</h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-muted-foreground">Created</p>
                    <p className="text-gray-900 dark:text-foreground">{format(new Date(resource.createdAt), "MMM dd, yyyy")}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-muted-foreground">Last Updated</p>
                    <p className="text-gray-900 dark:text-foreground">{format(new Date(resource.updatedAt), "MMM dd, yyyy")}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-500 dark:text-muted-foreground mb-1">Resource ID</p>
                  <p className="text-xs font-mono text-gray-600 dark:text-muted-foreground break-all">{resource.resourceId}</p>
                </div>
              </div>
            </div>
          </div>
                 </div>
       </div>

             </>
    );
  } 