import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Upload, Play, X, Clock, FileVideo, Loader2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import "@mux/mux-video";
import { videoUploadService } from "@/services/video-upload-service";

interface VideoEditorProps {
  file?: any;
  onSave?: (title: string, videoData: any) => void;
  onCancel?: () => void;
  isPlaceholder?: boolean;
  initialVideoData?: any;
  courseId: string;
  bucketName: string; // Add this
}

export function VideoEditor({ 
  file, 
  onSave, 
  onCancel, 
  isPlaceholder = false,
  initialVideoData,
  courseId,
  bucketName // Add this
}: VideoEditorProps) {
  const [title, setTitle] = useState(file?.title || "");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [existingVideoData, setExistingVideoData] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clear all state when file changes
  useEffect(() => {
    setTitle(file?.title || "");
    setVideoFile(null);
    setVideoPreview(null);
    setExistingVideoData(null);
    setDragActive(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [file?.path]); // Use file path to detect changes

  // Handle initial video data when loading existing video files
  useEffect(() => {
    if (initialVideoData && typeof initialVideoData === 'object') {
      setExistingVideoData(initialVideoData);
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
    } catch (error) {
      console.error("Error uploading video:", error);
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
  const hasVideo = videoFile !== null; // Only check for new video file, not existing video data

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-4">
          <div className="space-y-3">
            <Label>Video Title *</Label>
            <Input 
              placeholder="Enter video title..." 
              className="max-w-sm" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isUploading}
            />
          </div>
          
          <div className="space-y-3">
            <Label>Video Content</Label>
            
            {/* Show existing video if available */}
            {existingVideoData && !videoFile && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
                  <div className="flex items-center gap-3">
                    <FileVideo className="h-8 w-8 text-green-500" />
                    <div>
                      <p className="font-medium">Existing Video</p>
                      <p className="text-sm text-gray-500">
                        {existingVideoData.fileName} • {formatDuration(existingVideoData.duration)}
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
                
                {/* Video metadata */}
                <div className="grid grid-cols-2 gap-4 p-4 border rounded-lg bg-gray-50">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Status</p>
                    <p className="text-sm text-gray-600 capitalize">{existingVideoData.status}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Duration</p>
                    <p className="text-sm text-gray-600">{formatDuration(existingVideoData.duration)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Aspect Ratio</p>
                    <p className="text-sm text-gray-600">{existingVideoData.aspectRatio}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Uploaded</p>
                    <p className="text-sm text-gray-600">{formatDate(existingVideoData.uploadedAt)}</p>
                  </div>
                </div>
                
                {/* MUX Video Player */}
                <div className="space-y-2">
                  <Label>Video Preview</Label>
                  <div className="w-full max-w-2xl">
                    <div
                      dangerouslySetInnerHTML={{
                        __html: `<mux-video
                          playback-id="${existingVideoData.playbackId}"
                          metadata-video-title="${existingVideoData.fileName}"
                          class="w-full max-w-2xl rounded-lg shadow-lg"
                          stream-type="on-demand"
                          controls
                        ></mux-video>`
                      }}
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
      
      {/* Fixed bottom section with save/cancel buttons */}
      <div className="border-t bg-white p-4 flex gap-2">
        <Button 
          type="button" 
          onClick={handleSave}
          disabled={!hasRealTitle || !hasVideo || isUploading}
          className="flex items-center gap-2"
        >
          {isUploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : (
            "Save"
          )}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isUploading}>
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
} 