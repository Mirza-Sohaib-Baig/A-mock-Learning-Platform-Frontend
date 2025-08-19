import { Button } from "@/components/ui/button";
import { TextEditor } from "./text-editor";
import { VideoEditor } from "./video-editor";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Upload, Loader2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { getFile } from "@/services/digital-ocean-api";

interface LessonEditorProps {
  file?: any;
  onSave?: (title: string, content: string | any) => void;
  onCancel?: () => void;
  isPlaceholder?: boolean;
  initialContent?: string | null;
  initialVideoData?: any;
  onDeleteAttachment?: (attachmentIndex: number) => void;
  hiddenAttachmentIndexes?: Set<number>;
  courseId: string;
  isUploading?: boolean;
  bucketName?: string;
}

export function LessonEditor({ 
  file, 
  onSave, 
  onCancel, 
  isPlaceholder = false,
  initialContent,
  initialVideoData,
  onDeleteAttachment,
  hiddenAttachmentIndexes = new Set(), 
  courseId,
  isUploading = false,
  bucketName
}: LessonEditorProps) {
  const [title, setTitle] = useState(file?.title || "");
  const [content, setContent] = useState("");
  const [videoData, setVideoData] = useState<any>(null);
  const [attachments, setAttachments] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (file) {
      setTitle(file.title || "");
      // Clear content when switching files
      setContent("");
      setVideoData(null);
      // Clear the file input when switching files
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
      // Load attachments from manifest if they exist
      if (file.attachments && Array.isArray(file.attachments)) {
        setAttachments(file.attachments);
      } else {
        setAttachments([]);
      }
    }
  }, [file]);

  useEffect(() => {
    // Check if this is a video file
    const isVideoFile = file?.type === 'video';
    
    if (isVideoFile && initialContent && typeof initialContent === 'object') {
      // For video files, set the video data
      setVideoData(initialContent);
    } else if (!isVideoFile && initialContent) {
      // For text files, set the content
      setContent(initialContent);
    }
  }, [initialContent, file]);

  const handleSave = (title: string, data: string | any) => {
    if (onSave) {
      // For video files, pass video data
      if (file?.type === 'video') {
        onSave(title, data);
      } else {
        // For text files, pass content and attachments
        onSave(title, {
          content: data,
          attachments: attachments
        });
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'text/html') {
      const reader = new FileReader();
      reader.onload = (e) => {
        const htmlContent = e.target?.result as string;
        setContent(htmlContent);
      };
      reader.readAsText(file);
    }
  };

  // Check if this is a video file
  const isVideoFile = file?.type === 'video';

  // If it's a video file, render the video editor
  if (isVideoFile) {
    return (
      <VideoEditor
        file={file}
        onSave={handleSave}
        onCancel={onCancel}
        isPlaceholder={isPlaceholder}
        initialVideoData={videoData}
        courseId={courseId}
        bucketName={bucketName || ''}
      />
    );
  }

  // Otherwise render the text editor with attachments
  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-4">
          <div className="space-y-3">
            <Label>
              {file?.type === 'assignment' ? 'Assignment Name' : 
               file?.type === 'video' ? 'Video Name' : 
               'Lecture Name'} *
            </Label>
            <Input 
              placeholder={`Enter ${file?.type === 'assignment' ? 'assignment' : 
                          file?.type === 'video' ? 'video' : 'lecture'} title...`} 
              className="max-w-sm" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isUploading} // Disable input during upload
            />
          </div>
          
          <div className="space-y-3">
            <Label>Content</Label>
            <TextEditor 
              key={`${file?.path}-${file?.title}`}
              defaultValue={content}
              onChange={(value) => setContent(value)}
              onAttachmentsChange={setAttachments}
              attachments={attachments}
              showAttachments={true} // Show attachments for all text files
              onDeleteAttachment={onDeleteAttachment} // Pass the function
              hiddenAttachmentIndexes={hiddenAttachmentIndexes} // Pass the prop
              courseId={courseId} // Pass the courseId
              isUploading={isUploading} // Pass the isUploading prop
              bucketName={bucketName} // Pass the bucket name
            />
          </div>
        </div>
      </div>
      
      {/* Fixed bottom section with save/cancel buttons */}
      <div className="border-t bg-white p-4 flex gap-2">
        <Button 
          type="button" 
          onClick={() => handleSave(title, content)}
          disabled={!title.trim() || isUploading} // Disable during upload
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
