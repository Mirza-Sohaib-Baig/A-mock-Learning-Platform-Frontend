import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { videoUploadService } from "@/services/video-upload-service";
import "@mux/mux-video";
import { Loader2, Play, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

interface VideoEditorProps {
  file?: any;
  onSave?: (title: string, videoData: any) => void;
  onCancel?: () => void;
  isPlaceholder?: boolean;
  initialVideoData?: any;
  courseId: string;
  bucketName: string;
  onPublish?: () => void;
}

// Separate component for Mux video to prevent re-renders
function MuxVideoPlayer({ playbackId, fileName }: { playbackId: string; fileName?: string }) {
  const videoContainerRef = useRef<HTMLDivElement>(null);
  const videoElementRef = useRef<HTMLElement | null>(null);
  const currentPlaybackIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!videoContainerRef.current || !playbackId) return;

    // Only create/recreate video element if playbackId actually changed
    if (currentPlaybackIdRef.current !== playbackId) {
      // Remove existing video if it exists
      if (videoElementRef.current && videoElementRef.current.parentNode) {
        videoElementRef.current.parentNode.removeChild(videoElementRef.current);
        videoElementRef.current = null;
      }

      // Create new mux-video element
      const muxVideo = document.createElement('mux-video');
      muxVideo.setAttribute('playback-id', playbackId);
      if (fileName) {
        muxVideo.setAttribute('metadata-video-title', fileName);
      }
      muxVideo.setAttribute('class', 'w-full rounded-xl shadow-lg');
      muxVideo.setAttribute('stream-type', 'on-demand');
      muxVideo.setAttribute('controls', '');
      muxVideo.style.width = '100%';
      muxVideo.style.height = '400px';

      videoContainerRef.current.appendChild(muxVideo);
      videoElementRef.current = muxVideo;
      currentPlaybackIdRef.current = playbackId;
    }

    // Cleanup on unmount
    return () => {
      if (videoElementRef.current && videoElementRef.current.parentNode) {
        videoElementRef.current.parentNode.removeChild(videoElementRef.current);
        videoElementRef.current = null;
      }
      currentPlaybackIdRef.current = null;
    };
  }, [playbackId, fileName]); // Only recreate when playbackId or fileName changes

  return <div ref={videoContainerRef} className="w-full" />;
}

export function VideoEditor({ 
  file, 
  onSave, 
  onCancel, 
  isPlaceholder = false,
  initialVideoData,
  courseId,
  bucketName,
  onPublish
}: VideoEditorProps) {
  const [title, setTitle] = useState(file?.title || "");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [existingVideoData, setExistingVideoData] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const prevFilePathRef = useRef<string | undefined>(undefined);
  const prevInitialVideoDataRef = useRef<any>(null);

  // Clear all state when file changes - only reset when switching to a different file
  useEffect(() => {
    const currentPath = file?.path;
    const prevPath = prevFilePathRef.current;
    
    // Only reset if we're switching to a different file
    if (currentPath !== prevPath) {
      setTitle(file?.title || "");
      setVideoFile(null);
      setVideoPreview(null);
      setExistingVideoData(null);
      setDragActive(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      prevFilePathRef.current = currentPath;
      prevInitialVideoDataRef.current = null; // Reset when file changes
    }
  }, [file?.path]); // Use file path to detect changes

  // Handle initial video data when loading existing video files
  // Only update if initialVideoData actually changed (different reference)
  useEffect(() => {
    if (initialVideoData && typeof initialVideoData === 'object') {
      // Only update if this is a different initialVideoData (prevents unnecessary updates)
      if (prevInitialVideoDataRef.current !== initialVideoData) {
        setExistingVideoData(initialVideoData);
        prevInitialVideoDataRef.current = initialVideoData;
      }
    } else if (!initialVideoData) {
      // Clear ref when content is cleared
      prevInitialVideoDataRef.current = null;
    }
  }, [initialVideoData]);

  // Style the mux-video element when it's rendered
  useEffect(() => {
    const videoElement = document.querySelector("mux-video") as HTMLVideoElement;
    if (videoElement) {
      videoElement.style.width = "100%";
      videoElement.style.height = "400px";
    }
  }, [existingVideoData]);

  useEffect(() => {
	if (existingVideoData && !videoFile) {
		setIsUploading(false);
	}
}, [existingVideoData, videoFile]);

  const handleFileUpload = (file: File) => {
    if (file && file.type.startsWith('video/')) {
      setVideoFile(file);
      const videoUrl = URL.createObjectURL(file);
      setVideoPreview(videoUrl);
      // Clear existing video when uploading new one
      setExistingVideoData(null);
    }
  };

  const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  // Update the handleSave function
  const handleSave = async () => {
    if (!title.trim()) return;
    
    // If there's an existing video and no new file, just update the title
    if (existingVideoData && !videoFile) {
      if (onSave) {
        // Pass existing video data with updated title
        onSave(title, {
          path: existingVideoData.path || existingVideoData.fileKey || file?.path,
          fileType: "video",
          fileTitle: title,
          ...existingVideoData // Preserve existing video metadata
        });
      }
      toast.success("Video title updated successfully!");
      return;
    }
    
    // Original logic for new video uploads
    if (!videoFile || !title.trim()) return;

    setIsUploading(true);
    
    try {
      const fileKey = await videoUploadService.uploadVideo(
        courseId,
        videoFile,
        {
          title,
          path: "",
          fileType: "video"
        },
        bucketName, // Pass the bucket name
        (progress) => {
          // console.log('Upload progress:', progress.overall);
        }
      );

      const videoData = {
        path: fileKey,
        fileType: "video",
        fileTitle: title
      };

      if (onSave) {
        onSave(title, videoData);
      }
      
      // Show success toast
      toast.success("Video uploaded successfully!");
    } catch (error: any) {
      console.error("Error uploading video:", error);
      
      // Show error toast with the specific error message
      const errorMessage = error.message || "Failed to upload video";
      toast.error(errorMessage);
      
      setIsUploading(false);
    }
  };

  const removeVideo = () => {
    setIsUploading(false);
    setVideoFile(null);
    if (videoPreview) {
      URL.revokeObjectURL(videoPreview);
      setVideoPreview(null);
    }
    setExistingVideoData(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const hasRealTitle = title.trim() && title.trim() !== "";
  const hasVideo = videoFile !== null || existingVideoData !== null; // Enable button for new uploads OR existing videos

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-6">
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-700">Video Title *</Label>
            <Input 
              placeholder="Enter video title..." 
              className="max-w-md border-gray-300 focus:border-blue-500 focus:ring-blue-500" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isUploading}
            />
          </div>
          
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-700">Video Content</Label>
            

            {/* Show existing video if available */}
            {existingVideoData && !videoFile && (
              <div className="space-y-6">
                {/* Video metadata */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl shadow-sm">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-blue-600 text-lg font-semibold capitalize">{existingVideoData.status?.charAt(0)}</span>
                    </div>
                    <p className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">Status</p>
                    <p className="text-sm font-semibold text-gray-900 capitalize">{existingVideoData.status}</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-purple-600 text-lg font-semibold">⏱</span>
                    </div>
                    <p className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">Duration</p>
                    <p className="text-sm font-semibold text-gray-900">{formatDuration(existingVideoData.duration)}</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-orange-600 text-lg font-semibold">16:9</span>
                    </div>
                    <p className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">Aspect Ratio</p>
                    <p className="text-sm font-semibold text-gray-900">{existingVideoData.aspectRatio}</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-green-600 text-lg font-semibold">✓</span>
                    </div>
                    <p className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">Uploaded</p>
                    <p className="text-sm font-semibold text-gray-900">{formatDate(existingVideoData.uploadedAt)}</p>
                  </div>
                </div>
                
                {/* MUX Video Player */}
                <div className="space-y-3">
                  <Label className="text-base font-medium text-gray-700 text-center block">Video Preview</Label>
                  <div className="w-full max-w-5xl mx-auto">
                    <MuxVideoPlayer 
                      playbackId={existingVideoData.playbackId}
                      fileName={existingVideoData.fileName}
                    />
                  </div>
                </div>
              </div>
            )}
            
            {/* Upload new video section */}
            {!existingVideoData && !videoFile ? (
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragActive 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-300 hover:border-gray-400'
                } ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">
                  Drop your video here
                </p>
                <p className="text-gray-500 mb-4">
                  or click to browse files
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleFileInput}
                  className="hidden"
                  id="video-upload"
                  disabled={isUploading}
                />
                <label htmlFor="video-upload">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex items-center gap-2 mx-auto"
                    asChild
                    disabled={isUploading}
                  >
                    <span>
                      <Upload className="h-4 w-4" />
                      Choose Video File
                    </span>
                  </Button>
                </label>
                <p className="text-sm text-gray-400 mt-2">
                  Supports MP4, MOV, AVI, and other video formats
                </p>
              </div>
            ) : videoFile ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Play className="h-8 w-8 text-blue-500" />
                    <div>
                      <p className="font-medium">{videoFile.name}</p>
                      <p className="text-sm text-gray-500">
                        {(videoFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={removeVideo}
                    disabled={isUploading}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                
                {videoPreview && (
                  <div className="space-y-2">
                    <Label>Preview</Label>
                    <video
                      controls
                      className="w-full max-w-2xl rounded-lg border"
                      src={videoPreview}
                    >
                      Your browser does not support the video tag.
                    </video>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>
      
      {/* Fixed bottom section with save button */}
      <div className="border-t bg-white p-6 flex gap-3 justify-end">
        {onCancel && (
          <Button 
            type="button" 
            variant="outline"
            onClick={onCancel}
            disabled={isUploading}
            className="px-6"
          >
            Cancel
          </Button>
        )}
        <Button 
          type="button" 
          onClick={handleSave}
          disabled={!hasRealTitle || !hasVideo || isUploading}
          className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700"
        >
          {isUploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="h-4 w-4" />
              Save Video
            </>
          )}
        </Button>
        {onPublish && (
          <Button 
            type="button" 
            onClick={onPublish}
            className="px-6 bg-blue-600 hover:bg-blue-700 text-white"
          >
            Publish
          </Button>
        )}
      </div>
    </div>
  );
} 