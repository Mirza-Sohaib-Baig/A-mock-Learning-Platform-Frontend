import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, FileText, Loader2, MessageCircle, Play, Upload as UploadIcon, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AssignmentEditor } from "./assignment-editor";
import { QuizEditor } from "./quiz-editor";
import { ScormPreview } from "./scorm-preview";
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
  onPublish?: () => void;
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
  hasQuizInLesson = false,
  onPublish
}: LessonEditorProps) {
  const [title, setTitle] = useState(file?.title || "");
  const [content, setContent] = useState("");
  const [videoData, setVideoData] = useState<any>(null);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [showScormPreview, setShowScormPreview] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const prevFilePathRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    const currentPath = file?.path;
    const prevPath = prevFilePathRef.current;
    
    // Only reset if we're switching to a different file (path changed)
    if (file && currentPath !== prevPath) {
      setTitle(file.title || "");
      setContent("");
      setVideoData(null);
      setShowScormPreview(false); // Reset preview when file changes
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
      if (file.attachments && Array.isArray(file.attachments)) {
        setAttachments(file.attachments);
      } else {
        setAttachments([]);
      }
      
      prevFilePathRef.current = currentPath;
    }
  }, [file?.path]);

  const prevInitialContentRef = useRef<any>(null);
  
  useEffect(() => {
    const isVideoFile = file?.type === 'video';
    const prevContent = prevInitialContentRef.current;
    
    // Only update if initialContent actually changed (different reference or different file type)
    if (isVideoFile && initialContent && typeof initialContent === 'object') {
      // Only update if this is a different initialContent (new file selected or content loaded)
      if (prevContent !== initialContent) {
        setVideoData(initialContent);
        prevInitialContentRef.current = initialContent;
      }
    } else if (!isVideoFile && initialContent) {
      // Only update content if it's actually different
      if (prevContent !== initialContent) {
        setContent(initialContent);
        prevInitialContentRef.current = initialContent;
      }
    } else if (!initialContent) {
      // Clear ref when content is cleared
      prevInitialContentRef.current = null;
    }
  }, [initialContent, file?.type]);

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
  
  // Check if this is a SCORM file
  const isScormFile = file?.type === "scorm" || 
                     (typeof initialContent === 'object' && initialContent?.isScorm) ||
                     file?.scorm?.sco_id;
  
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
        onPublish={onPublish}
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
        onPublish={onPublish}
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
        onPublish={onPublish}
      />
    );
  }

  // If it's a SCORM file, show a message that it can't be edited OR show the preview
  if (isScormFile) {
    const scoId = file?.scorm?.sco_id || (typeof initialContent === 'object' ? initialContent?.scoId : '');
    
    // If preview is active, show the SCORM player
    if (showScormPreview && scoId) {
      return (
        <div className="flex flex-col h-full">
          {/* Preview Header */}
          <div className="bg-blue-50 border-b border-blue-200 p-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-blue-800">
              <Play className="h-4 w-4" />
              <span className="text-sm font-medium">SCORM Content Preview</span>
            </div>
            <Button 
              variant="ghost"
              size="sm"
              onClick={() => setShowScormPreview(false)}
              className="text-blue-800 hover:text-blue-900 hover:bg-blue-100"
            >
              <X className="h-4 w-4 mr-1" />
              Close Preview
            </Button>
          </div>
          
          {/* SCORM Player */}
          <div className="flex-1 overflow-hidden">
            <ScormPreview courseId={courseId} scoId={scoId} />
          </div>
        </div>
      );
    }
    
    // Otherwise show the info screen
    return (
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="bg-amber-50 border-b border-amber-200 p-3">
          <div className="flex items-center gap-2 text-amber-800">
            <Eye className="h-4 w-4" />
            <span className="text-sm font-medium">SCORM Content Detected</span>
          </div>
          <p className="text-xs text-amber-600 mt-1">
            This lesson contains SCORM content which cannot be edited in the LMS.
          </p>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-2xl mx-auto">
            <div className="bg-white border-2 border-amber-200 rounded-lg p-6 space-y-4">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                  <FileText className="h-6 w-6 text-amber-600" />
                </div>
                <div className="flex-1 space-y-3">
                  <h3 className="text-lg font-semibold text-gray-900">
                    SCORM Content Cannot Be Edited
                  </h3>
                  <p className="text-gray-600">
                    This lesson contains SCORM (Sharable Content Object Reference Model) content, which is a standardized eLearning format created by external authoring tools.
                  </p>
                  <div className="bg-amber-50 border border-amber-200 rounded-md p-4">
                    <h4 className="font-medium text-amber-900 mb-2">Why can't I edit this content?</h4>
                    <p className="text-sm text-amber-800">
                      SCORM content is packaged as a complete, self-contained learning module that includes its own navigation, assessments, and tracking. It must be edited using specialized SCORM authoring tools like:
                    </p>
                    <ul className="list-disc list-inside text-sm text-amber-800 mt-2 space-y-1">
                      <li>Articulate Storyline</li>
                      <li>Adobe Captivate</li>
                      <li>iSpring Suite</li>
                      <li>Lectora</li>
                      <li>Other SCORM-compliant authoring tools</li>
                    </ul>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                    <h4 className="font-medium text-blue-900 mb-2">To view this content:</h4>
                    <p className="text-sm text-blue-800">
                      Click the "Preview SCORM Content" button below to test the SCORM module, or view the course as a learner to see how it appears to students.
                    </p>
                  </div>
                  <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
                    <h4 className="font-medium text-gray-900 mb-2">File Information:</h4>
                    <div className="text-sm text-gray-700 space-y-1">
                      <p><span className="font-medium">Title:</span> {file?.title || 'Untitled'}</p>
                      <p><span className="font-medium">Launch File:</span> {file?.path || typeof initialContent === 'object' ? initialContent?.launchFile : 'N/A'}</p>
                      {(file?.scorm?.sco_id || (typeof initialContent === 'object' && initialContent?.scoId)) && (
                        <p><span className="font-medium">SCO ID:</span> {file?.scorm?.sco_id || (typeof initialContent === 'object' ? initialContent?.scoId : '')}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Footer with preview and cancel button */}
        <div className="border-t bg-white p-4 flex gap-3 justify-end">
          {(file?.scorm?.sco_id || (typeof initialContent === 'object' && initialContent?.scoId)) && (
            <Button 
              variant="default"
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => setShowScormPreview(true)}
            >
              <Play className="h-4 w-4 mr-2" />
              Preview SCORM Content
            </Button>
          )}
          {onCancel && (
            <Button variant="outline" onClick={onCancel}>
              Close
            </Button>
          )}
        </div>
      </div>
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
