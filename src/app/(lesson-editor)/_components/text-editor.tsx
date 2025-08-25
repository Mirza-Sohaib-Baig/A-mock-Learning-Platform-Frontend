'use client'

import { cn } from "@/lib/utils";
import { Editor } from '@tinymce/tinymce-react';
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Upload, X, FileText, Loader2, FileUp } from "lucide-react"; // Add FileUp import
import { getFile } from "@/services/digital-ocean-api"; // Add this import

interface TextEditorProps {
  className?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onAttachmentsChange?: (attachments: any[]) => void;
  attachments?: any[];
  showAttachments?: boolean;
  onDeleteAttachment?: (attachmentIndex: number) => void;
  hiddenAttachmentIndexes?: Set<number>; // Add this prop
  courseId?: string; // Add this prop
  isUploading?: boolean; // Add this prop
  bucketName?: string;
}

export function TextEditor({ 
  className, 
  defaultValue, 
  onChange,
  onAttachmentsChange,
  attachments = [],
  showAttachments = false,
  onDeleteAttachment,
  hiddenAttachmentIndexes = new Set(), // Add this prop
  courseId,
  isUploading = false, // Add this prop with default value
  bucketName
}: TextEditorProps) {
  const editorRef = useRef<any>(null);
  const [fileList, setFileList] = useState<any[]>(attachments);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentFileInputRef = useRef<HTMLInputElement>(null); // Add this for content files
  
  // Remove the local hiddenAttachmentIndexes state since it's now passed as a prop

  const handleEditorChange = (content: string) => {
    if (onChange) {
      onChange(content);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const validFiles = Array.from(files).filter(file => {
        // Allowed file extensions - matching backend support
        const allowedExtensions = [
          // Videos
          '.mp4', '.avi', '.mov', '.wmv', '.flv', '.webm', '.mkv',
          // Documents
          '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.csv',
          // Images
          '.png', '.jpg', '.jpeg', '.gif', '.svg',
          // Audio
          '.mp3', '.wav',
          // Code/Text files (keeping these for development purposes)
          '.html', '.css', '.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte',
          '.txt', '.json', '.md', '.xml', '.yml', '.yaml',
          '.py', '.java', '.cpp', '.c', '.php', '.rb', '.go', '.rs', '.swift', '.kt', '.scala', '.r', '.matlab',
          '.sh', '.ps1', '.sql',
          // Archives
          '.zip', '.rar', '.7z'
        ];
        
        const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
        
        if (!allowedExtensions.includes(fileExtension)) {
          alert(`Cannot upload ${file.name} - file type not supported by the backend. Supported types: Videos (MP4, AVI, MOV, etc.), Documents (PDF, Word, Excel, PowerPoint), Images (PNG, JPG, GIF, SVG), Audio (MP3, WAV), and common code files.`);
          return false;
        }
        
        // Check file size (100MB limit)
        if (file.size > 100 * 1024 * 1024) {
          alert(`Cannot upload ${file.name} - file size must be under 100MB`);
          return false;
        }
        
        return true;
      });
      
      const newFiles = validFiles.map(file => ({
        name: file.name,
        file: file,
        size: file.size,
        type: file.type
      }));
      
      const updatedFiles = [...fileList, ...newFiles];
      setFileList(updatedFiles);
      
      if (onAttachmentsChange) {
        onAttachmentsChange(updatedFiles);
      }
    }
  };

  // Add function to handle content file upload
  const handleContentFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Only allow HTML files
    const supportedFileTypes = ['text/html'];
    const supportedExtensions = ['.html', '.htm'];

    if (!supportedFileTypes.includes(file.type) && !file.name.match(/\.(html|htm)$/i)) {
      alert('Please select an HTML file (.html or .htm) to populate the editor.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content && onChange) {
        onChange(content);
        // Also update the editor content directly
        if (editorRef.current) {
          editorRef.current.setContent(content);
        }
      }
    };
    
    reader.readAsText(file);
  };

  const removeFile = (index: number) => {
    const updatedFiles = fileList.filter((_, i) => i !== index);
    setFileList(updatedFiles);
    
    if (onAttachmentsChange) {
      onAttachmentsChange(updatedFiles);
    }
  };

  // Update this function to just call the parent function
  const deleteExistingAttachment = (attachmentIndex: number) => {
    if (onDeleteAttachment) {
      onDeleteAttachment(attachmentIndex);
    }
  };

  // Filter out hidden attachments when displaying
  const visibleAttachments = fileList.filter((_, index) => !hiddenAttachmentIndexes.has(index));

  useEffect(() => {
    // Initialize fileList with attachments from props
    if (attachments && attachments.length > 0) {
      setFileList(attachments);
    } else {
      setFileList([]);
    }
  }, [attachments]);

  const downloadAttachment = async (attachment: any) => {
    // Prevent any React re-renders by using a non-async function
    // and handling everything synchronously
    
    if (!attachment.path) {
      console.error("No path found for attachment");
      return;
    }

    if (!courseId) {
      console.error("No course ID provided");
      alert("Cannot download attachment - course ID not available");
      return;
    }

    // Use the bucket name from props
    const region = 'nyc3';
    const directUrl = `https://${bucketName}.${region}.digitaloceanspaces.com/${attachment.path}`;
    

    // Create download link using the direct URL
    const link = document.createElement('a');
    link.href = directUrl;
    link.download = attachment.name;
    link.style.display = 'none'; // Hide the link
    link.style.position = 'absolute'; // Position it off-screen
    link.style.left = '-9999px'; // Move it far off-screen
    
    // Add to DOM, click, and remove immediately
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
  };

  return (
    <div className="space-y-4">
      {/* Content file upload button */}
      <div className="flex items-center gap-2">
        <input
          ref={contentFileInputRef}
          type="file"
          accept=".html,.htm,text/html"
          onChange={handleContentFileUpload}
          className="hidden"
          id="content-file-upload"
          disabled={isUploading}
        />
        <label htmlFor="content-file-upload">
          <Button
            type="button"
            variant="outline"
            className="flex items-center gap-2"
            asChild
            disabled={isUploading}
          >
            <span>
              <FileUp className="h-4 w-4" />
              Upload Content
            </span>
          </Button>
        </label>
        <span className="text-sm text-gray-500">
          Upload HTML files to populate the editor with formatted content
        </span>
      </div>

      {/* Rich text editor */}
      <div className={cn("border border-input rounded-lg", className)}>
        <Editor
          apiKey="8xshmyxobomnw6a9j1m9tkdmdq1e00fssv3hcfn3s4b5nyr6"
          onInit={(_evt: any, editor: any) => editorRef.current = editor}
          value={defaultValue || ""}
          onEditorChange={handleEditorChange}
          disabled={isUploading}
          init={{
            height: 500,
            menubar: false,
            plugins: [
              'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
              'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
              'insertdatetime', 'media', 'table', 'code', 'help', 'wordcount'
            ],
            toolbar: [
              'undo redo',
              'fontsizeselect',
              'bold italic underline strikethrough',
              'forecolor backcolor',
              'alignleft aligncenter alignright alignjustify',
              'bullist numlist outdent indent',
              'link image',
              'h1 h2 h3',
              'code fullscreen preview',
              'searchreplace help'
            ].join(' | '),
            fontsize_formats: '8pt 10pt 12pt 14pt 16pt 18pt 24pt 36pt 48pt',
            content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }',
            skin: 'oxide',
            content_css: 'default',
            branding: false,
            promotion: false,
            automatic_uploads: true,
            file_picker_types: 'image',
            file_picker_callback: function(callback: any, value: any, meta: any) {
              if (meta.filetype === 'image') {
                const input = document.createElement('input');
                input.setAttribute('type', 'file');
                input.setAttribute('accept', 'image/*');
                input.onchange = function() {
                  const file = input.files?.[0];
                  if (file) {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    const img = new Image();
                    
                    img.onload = function() {
                      const maxWidth = 800;
                      const maxHeight = 600;
                      
                      let { width, height } = img;
                      
                      if (width > height) {
                        if (width > maxWidth) {
                          height = (height * maxWidth) / width;
                          width = maxWidth;
                        }
                      } else {
                        if (height > maxHeight) {
                          width = (width * maxHeight) / height;
                          height = maxHeight;
                        }
                      }
                      
                      canvas.width = width;
                      canvas.height = height;
                      
                      ctx?.drawImage(img, 0, 0, width, height);
                      
                      const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
                      
                      callback(compressedDataUrl, { title: file.name });
                    };
                    
                    img.src = URL.createObjectURL(file);
                  }
                };
                input.click();
              }
            },
            image_title: true,
            image_description: true,
            image_dimensions: true,
            image_class_list: [
              {title: 'Responsive', value: 'img-fluid'}
            ],
          }}
        />
      </div>

      {/* File attachments section */}
      {showAttachments && (
        <div className="space-y-3">
          <Label>Attachments</Label>
          
          {/* File upload */}
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileUpload}
              accept=".mp4,.avi,.mov,.wmv,.flv,.webm,.mkv,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.png,.jpg,.jpeg,.gif,.svg,.mp3,.wav,.html,.css,.js,.jsx,.ts,.tsx,.vue,.svelte,.txt,.json,.md,.xml,.yml,.yaml,.py,.java,.cpp,.c,.php,.rb,.go,.rs,.swift,.kt,.scala,.r,.matlab,.sh,.ps1,.sql,.zip,.rar,.7z"
              className="hidden"
              id="file-upload"
              disabled={isUploading}
            />
            <label htmlFor="file-upload">
              <Button
                type="button"
                variant="outline"
                className="flex items-center gap-2"
                asChild
                disabled={isUploading} // Disable button during upload
              >
                <span>
                  <Upload className="h-4 w-4" />
                  Add Files
                </span>
              </Button>
            </label>
            <span className="text-sm text-gray-500">
              Add files to download
            </span>
          </div>

          {/* File list */}
          {fileList.length > 0 && (
            <div className="space-y-2">
              {fileList.map((file, index) => {
                // Skip rendering if this attachment is marked for deletion
                if (hiddenAttachmentIndexes.has(index)) {
                  return null;
                }
                
                return (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-blue-500" />
                      <div>
                        <p className="font-medium">{file.name}</p>
                        <p className="text-sm text-gray-500">
                          {(file.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {file.path && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => downloadAttachment(file)}
                          disabled={isUploading} // Disable download during upload
                        >
                          Download
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (file.path) {
                            // This is an existing attachment - mark for deletion
                            deleteExistingAttachment(index);
                          } else {
                            // This is a new file - just remove from list
                            removeFile(index);
                          }
                        }}
                        disabled={isUploading} // Disable delete during upload
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}