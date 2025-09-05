import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, FileText, Loader2, MessageCircle, Play, Upload as UploadIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AssignmentEditor } from "./assignment-editor";
import { QuizEditor } from "./quiz-editor";
import { TextEditor } from "./text-editor";
import { VideoEditor } from "./video-editor";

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
  hasQuizInLesson?: boolean;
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
  bucketName,
  hasQuizInLesson = false
}: LessonEditorProps) {
  const [title, setTitle] = useState(file?.title || "");
  const [content, setContent] = useState("");
  const [videoData, setVideoData] = useState<any>(null);
  const [attachments, setAttachments] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (file) {
      setTitle(file.title || "");
      setContent("");
      setVideoData(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
      if (file.attachments && Array.isArray(file.attachments)) {
        setAttachments(file.attachments);
      } else {
        setAttachments([]);
      }
    }
  }, [file]);

  useEffect(() => {
    const isVideoFile = file?.type === 'video';
    
    if (isVideoFile && initialContent && typeof initialContent === 'object') {
      setVideoData(initialContent);
    } else if (!isVideoFile && initialContent) {
      setContent(initialContent);
    }
  }, [initialContent, file]);

  const handleSave = (title: string, data: string | any) => {
    if (onSave) {
      if (file?.type === 'video') {
        onSave(title, data);
      } else {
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
  
  // Check if this is a quiz file
  const isQuizFile = file?.type === 'quiz';
  
  // Check if this is an assignment file
  const isAssignmentFile = file?.type === 'assignment';
  
  // Check if this is a structured content file (quiz, assignment, etc.)
  const isStructuredFile = isQuizFile || isAssignmentFile;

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

  // If it's a quiz file, render the quiz editor
  if (isQuizFile) {
    return (
      <QuizEditor
        file={file}
        onSave={handleSave}
        onCancel={onCancel}
        isPlaceholder={isPlaceholder}
        courseId={courseId}
        isUploading={isUploading}
        initialContent={initialContent}
        hasQuizInLesson={hasQuizInLesson}
      />
    );
  }

  // If it's an assignment file, render the assignment editor
  if (isAssignmentFile) {
    return (
      <AssignmentEditor
        file={file}
        onSave={handleSave}
        onCancel={onCancel}
        isPlaceholder={isPlaceholder}
        courseId={courseId}
        isUploading={isUploading}
        initialContent={initialContent}
      />
    );
  }

  // Content type options for the upload content section
  const contentTypes = [
    {
      type: 'video',
      label: 'Video',
      icon: Play,
      description: 'Upload video content',
      onClick: () => {
        // Handle video content type selection
        console.log('Video content type selected');
      }
    },
    {
      type: 'text',
      label: 'Text / Markdown',
      icon: FileText,
      description: 'Create text content',
      onClick: () => {
        // Handle text content type selection
        console.log('Text content type selected');
      }
    },
    {
      type: 'file',
      label: 'File Upload',
      icon: UploadIcon,
      description: 'Upload files',
      onClick: () => {
        // Handle file upload content type selection
        console.log('File upload content type selected');
      }
    },
    {
      type: 'interactive',
      label: 'Interactive',
      icon: MessageCircle,
      description: 'Create interactive content',
      onClick: () => {
        // Handle interactive content type selection
        console.log('Interactive content type selected');
      }
    }
  ];

  // Otherwise render the text editor with attachments
  return (
    <div className="flex flex-col h-full">
      {/* Header with helpful information */}
      <div className="bg-blue-50 border-b border-blue-200 p-3">
        <div className="flex items-center gap-2 text-blue-800">
          <Eye className="h-4 w-4" />
          <span className="text-sm font-medium">Content Editor</span>
        </div>
        <p className="text-xs text-blue-600 mt-1">
          View and edit lesson content. Changes are saved automatically when you click Save Draft.
        </p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-3">
        <div className="space-y-3">
          
          {/* Lesson Title Section */}
          <div className="space-y-1">
            <Label className="text-sm font-medium text-gray-700">
              Lesson Title
            </Label>
            <Input 
              placeholder="Enter lesson title..." 
              className="max-w-sm text-base" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isUploading}
            />
          </div>
          

          
          {/* Lesson Content Section */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">
              Lesson Content
            </Label>
            <div className="border border-gray-200 rounded-lg">
              <TextEditor 
                key={`${file?.path}-${file?.title}`}
                defaultValue={content}
                onChange={(value) => setContent(value)}
                onAttachmentsChange={setAttachments}
                attachments={attachments}
                showAttachments={true}
                onDeleteAttachment={onDeleteAttachment}
                hiddenAttachmentIndexes={hiddenAttachmentIndexes}
                courseId={courseId}
                isUploading={isUploading}
                bucketName={bucketName}
              />
            </div>
          </div>
        </div>
      </div>
      
      {/* Fixed bottom section with save/cancel buttons */}
      <div className="border-t bg-white p-4 flex gap-3 justify-end">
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
          onClick={() => handleSave(title, content)}
          disabled={!title.trim() || isUploading}
          className="px-6"
        >
          {isUploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Uploading...
            </>
          ) : (
            "Save Draft"
          )}
        </Button>
      </div>
    </div>
  );
}
