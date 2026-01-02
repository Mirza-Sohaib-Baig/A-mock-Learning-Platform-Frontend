import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
    Bot,
    FileText,
    FileUp,
    Link,
    Loader2,
    MessageSquare,
    Plus,
    Sparkles,
    Trash2
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface AssignmentEditorProps {
  file?: any;
  onSave?: (title: string, content: any) => void;
  onCancel?: () => void;
  isPlaceholder?: boolean;
  courseId: string;
  isUploading?: boolean;
  initialContent?: any;
  onPublish?: () => void;
}

interface AssignmentRequirement {
  id: string;
  type: 'text' | 'file' | 'link' | 'code';
  title: string;
  description: string;
  required: boolean;
  maxLength?: number;
  fileTypes?: string[];
  maxFileSize?: number;
  marks?: number;
}

export function AssignmentEditor({ 
  file, 
  onSave, 
  onCancel, 
  isPlaceholder = false,
  courseId,
  isUploading = false,
  initialContent,
  onPublish
}: AssignmentEditorProps) {
  const [title, setTitle] = useState(file?.title || "");
  const [description, setDescription] = useState(file?.description || "");
  const [instructions, setInstructions] = useState(file?.instructions || "");
  const [totalMarks, setTotalMarks] = useState<number>(0);
  const [requirements, setRequirements] = useState<AssignmentRequirement[]>([]);
  const [assignmentSettings, setAssignmentSettings] = useState({
    dueDate: '',
    timeLimit: 0,
    maxAttempts: 1,
    allowLateSubmission: false,
    latePenalty: 0,
    groupAssignment: false,
    maxGroupSize: 1
  });
  const [isAILoading, setIsAILoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);
  const [showAIDialog, setShowAIDialog] = useState(false);

  useEffect(() => {
    // Load assignment data from initialContent if available
    if (initialContent) {
      console.log('AssignmentEditor - initialContent received:', initialContent);
      
      // Handle different structures - check direct first (most common after extraction)
      let contentData: any;
      
      // Check if initialContent is already the extracted assignment data (most common case)
      if (initialContent.type === "assignment" || (initialContent.title && (initialContent.description !== undefined || initialContent.instructions !== undefined))) {
        // Direct structure: already extracted assignment data
        contentData = initialContent;
        console.log('Loading assignment data from initialContent (direct/extracted):', contentData);
      } else if (initialContent.content?.content?.type === "assignment") {
        // New API format: content.content.content (raw API response)
        contentData = initialContent.content.content;
        console.log('Loading assignment data from initialContent (deeply nested):', contentData);
      } else if (initialContent.content?.type === "assignment") {
        // Nested structure: content.content
        contentData = initialContent.content;
        console.log('Loading assignment data from initialContent (nested):', contentData);
      } else {
        // Fallback: try content.content or just content
        contentData = initialContent.content || initialContent;
        console.log('Loading assignment data from initialContent (fallback):', contentData);
      }
      
      console.log('AssignmentEditor - extracted contentData:', contentData);
      
      // Set title - prioritize contentData.title over file.title
      if (contentData.title) {
        setTitle(contentData.title);
      } else if (file?.title) {
        setTitle(file.title);
      } else {
        setTitle("");
      }
      
      setDescription(contentData.description || "");
      setInstructions(contentData.instructions || "");
      setTotalMarks(contentData.totalMarks || 0);
      if (contentData.requirements && Array.isArray(contentData.requirements)) {
        setRequirements(contentData.requirements);
      }
      if (contentData.settings) {
        setAssignmentSettings({
          dueDate: contentData.settings.dueDate || '',
          timeLimit: contentData.settings.timeLimit || 0,
          maxAttempts: contentData.settings.maxAttempts || 1,
          allowLateSubmission: contentData.settings.allowLateSubmission ?? false,
          latePenalty: contentData.settings.latePenalty || 0,
          groupAssignment: contentData.settings.groupAssignment ?? false,
          maxGroupSize: contentData.settings.maxGroupSize || 1
        });
      }
    } else if (file) {
      // Fallback to file data if initialContent is not available
      console.log('Loading assignment data from file:', file);
      setTitle(file.title || "");
      setDescription(file.description || "");
      setInstructions(file.instructions || "");
      setTotalMarks(file.totalMarks || 0);
      if (file.requirements) {
        setRequirements(file.requirements);
      }
    }
  }, [file, initialContent]);

  const addRequirement = (type: AssignmentRequirement['type']) => {
    const newRequirement: AssignmentRequirement = {
      id: `req${Date.now()}`,
      type,
      title: '',
      description: '',
      required: true,
      maxLength: type === 'text' ? 500 : undefined,
      fileTypes: type === 'file' ? ['pdf', 'doc', 'docx'] : undefined,
      maxFileSize: type === 'file' ? 10 : undefined,
      marks: 0
    };
    setRequirements([...requirements, newRequirement]);
  };

  const updateRequirement = (requirementId: string, updates: Partial<AssignmentRequirement>) => {
    setRequirements(requirements.map(r => 
      r.id === requirementId ? { ...r, ...updates } : r
    ));
  };

  const deleteRequirement = (requirementId: string) => {
    setRequirements(requirements.filter(r => r.id !== requirementId));
  };

  // Calculate sum of requirement marks
  const calculateTotalRequirementMarks = () => {
    return requirements.reduce((sum, req) => sum + (req.marks || 0), 0);
  };

  // Validate marks
  const validateMarks = () => {
    const totalRequirementMarks = calculateTotalRequirementMarks();
    const epsilon = 0.01;
    return Math.abs(totalRequirementMarks - totalMarks) < epsilon;
  };

  const handleSave = () => {
    // Validate marks before saving
    if (!validateMarks()) {
      const totalRequirementMarks = calculateTotalRequirementMarks();
      toast.error(`Sum of requirement marks (${totalRequirementMarks}) must equal total marks (${totalMarks})`);
      return;
    }

    if (onSave) {
      // Wrap content in the structure expected by backend
      onSave(title, {
        content: {
          type: 'assignment',
          title: title,
          description,
          instructions,
          totalMarks,
          requirements: requirements.map(req => ({
            ...req,
            marks: req.marks || 0
          })),
          settings: assignmentSettings
        }
      });
    }
  };

  const generateAISuggestions = async () => {
    setIsAILoading(true);
    try {
      // For now, we'll show a placeholder for AI suggestions
      // This can be expanded later with actual AI integration for assignments
      toast.info("AI suggestions for assignments coming soon!");
      setAiSuggestions([]);
      setShowAIDialog(true);
    } catch (error: any) {
      toast.error(error.message || "Failed to generate AI suggestions");
    } finally {
      setIsAILoading(false);
    }
  };

  const getRequirementTypeIcon = (type: AssignmentRequirement['type']) => {
    switch (type) {
      case 'text':
        return <FileText className="w-4 h-4" />;
      case 'file':
        return <FileUp className="w-4 h-4" />;
      case 'link':
        return <Link className="w-4 h-4" />;
      case 'code':
        return <MessageSquare className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const getRequirementTypeLabel = (type: AssignmentRequirement['type']) => {
    switch (type) {
      case 'text':
        return 'Text Response';
      case 'file':
        return 'File Upload';
      case 'link':
        return 'Link Submission';
      case 'code':
        return 'Code Submission';
      default:
        return 'Requirement';
    }
  };

  const renderRequirementEditor = (requirement: AssignmentRequirement) => {
    switch (requirement.type) {
      case 'text':
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Title</Label>
              <Input
                placeholder="e.g., Essay Response, Reflection"
                value={requirement.title}
                onChange={(e) => updateRequirement(requirement.id, { title: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm font-medium">Description</Label>
              <Textarea
                placeholder="Describe what students need to submit..."
                value={requirement.description}
                onChange={(e) => updateRequirement(requirement.id, { description: e.target.value })}
                className="min-h-[60px]"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Marks</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0"
                  value={requirement.marks || ''}
                  onChange={(e) => updateRequirement(requirement.id, { marks: parseFloat(e.target.value) || 0 })}
                  className="w-32"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Maximum Length (characters)</Label>
                <Input
                  type="number"
                  placeholder="500"
                  value={requirement.maxLength || ''}
                  onChange={(e) => updateRequirement(requirement.id, { maxLength: parseInt(e.target.value) || undefined })}
                  className="w-32"
                />
              </div>
            </div>
          </div>
        );

      case 'file':
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Title</Label>
              <Input
                placeholder="e.g., Project Report, Presentation"
                value={requirement.title}
                onChange={(e) => updateRequirement(requirement.id, { title: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm font-medium">Description</Label>
              <Textarea
                placeholder="Describe what students need to submit..."
                value={requirement.description}
                onChange={(e) => updateRequirement(requirement.id, { description: e.target.value })}
                className="min-h-[60px]"
              />
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Marks</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0"
                  value={requirement.marks || ''}
                  onChange={(e) => updateRequirement(requirement.id, { marks: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Maximum File Size (MB)</Label>
                <Input
                  type="number"
                  placeholder="10"
                  value={requirement.maxFileSize || ''}
                  onChange={(e) => updateRequirement(requirement.id, { maxFileSize: parseInt(e.target.value) || undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Allowed File Types</Label>
                <Select
                  value={requirement.fileTypes?.[0] || ''}
                  onValueChange={(value) => updateRequirement(requirement.id, { fileTypes: [value] })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select file type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="docx">Word Document</SelectItem>
                    <SelectItem value="pdf">PDF File</SelectItem>
                    <SelectItem value="xlsx">Spreadsheet</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 'link':
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Title</Label>
              <Input
                placeholder="e.g., Portfolio Link, Video URL"
                value={requirement.title}
                onChange={(e) => updateRequirement(requirement.id, { title: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm font-medium">Description</Label>
              <Textarea
                placeholder="Describe what students need to submit..."
                value={requirement.description}
                onChange={(e) => updateRequirement(requirement.id, { description: e.target.value })}
                className="min-h-[60px]"
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm font-medium">Marks</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                value={requirement.marks || ''}
                onChange={(e) => updateRequirement(requirement.id, { marks: parseFloat(e.target.value) || 0 })}
                className="w-32"
              />
            </div>
          </div>
        );

      case 'code':
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Title</Label>
              <Input
                placeholder="e.g., Source Code, Algorithm"
                value={requirement.title}
                onChange={(e) => updateRequirement(requirement.id, { title: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm font-medium">Description</Label>
              <Textarea
                placeholder="Describe what students need to submit..."
                value={requirement.description}
                onChange={(e) => updateRequirement(requirement.id, { description: e.target.value })}
                className="min-h-[60px]"
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm font-medium">Marks</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                value={requirement.marks || ''}
                onChange={(e) => updateRequirement(requirement.id, { marks: parseFloat(e.target.value) || 0 })}
                className="w-32"
              />
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Title</Label>
              <Input
                placeholder="Requirement title"
                value={requirement.title}
                onChange={(e) => updateRequirement(requirement.id, { title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Marks</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                value={requirement.marks || ''}
                onChange={(e) => updateRequirement(requirement.id, { marks: parseFloat(e.target.value) || 0 })}
                className="w-32"
              />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-3">
        <div className="space-y-4">
          
          {/* Assignment Title Section */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">
              Assignment Title
            </Label>
            <Input 
              placeholder="Enter assignment title..." 
              className="max-w-sm text-base" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isUploading}
            />
          </div>

          {/* Assignment Description */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Description</Label>
            <Textarea
              placeholder="Brief description of the assignment..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[80px]"
            />
          </div>

          {/* Assignment Instructions */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Instructions</Label>
            <Textarea
              placeholder="Detailed instructions for students..."
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="min-h-[120px]"
            />
          </div>

          {/* Assignment Settings */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-700">Assignment Settings</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs text-gray-600">Total Marks</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="100"
                  value={totalMarks || ''}
                  onChange={(e) => setTotalMarks(parseFloat(e.target.value) || 0)}
                  className="h-8"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-gray-600">Due Date</Label>
                <Input
                  type="datetime-local"
                  value={assignmentSettings.dueDate}
                  onChange={(e) => setAssignmentSettings({...assignmentSettings, dueDate: e.target.value})}
                  className="h-8"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs text-gray-600">Estimated time (hours)</Label>
                <Input
                  type="number"
                  placeholder="0 = No limit"
                  value={assignmentSettings.timeLimit}
                  onChange={(e) => setAssignmentSettings({...assignmentSettings, timeLimit: parseInt(e.target.value) || 0})}
                  className="h-8"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {/* <div className="space-y-2">
                <Label className="text-xs text-gray-600">Max Attempts</Label>
                <Input
                  type="number"
                  placeholder="1"
                  value={assignmentSettings.maxAttempts}
                  onChange={(e) => setAssignmentSettings({...assignmentSettings, maxAttempts: parseInt(e.target.value) || 1})}
                  className="h-8"
                />
              </div> */}
              <div className="space-y-2">
                <Label className="text-xs text-gray-600">Late Penalty (%)</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={assignmentSettings.latePenalty}
                  onChange={(e) => setAssignmentSettings({...assignmentSettings, latePenalty: parseInt(e.target.value) || 0})}
                  className="h-8"
                />
              </div>
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={assignmentSettings.allowLateSubmission}
                  onChange={(e) => setAssignmentSettings({...assignmentSettings, allowLateSubmission: e.target.checked})}
                  className="w-4 h-4"
                />
                <span className="text-sm">Allow Late Submission</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={assignmentSettings.groupAssignment}
                  onChange={(e) => setAssignmentSettings({...assignmentSettings, groupAssignment: e.target.checked})}
                  className="w-4 h-4"
                />
                <span className="text-sm">Group Assignment</span>
              </label>
            </div>
            {assignmentSettings.groupAssignment && (
              <div className="space-y-2">
                <Label className="text-xs text-gray-600">Maximum Group Size</Label>
                <Input
                  type="number"
                  placeholder="1"
                  value={assignmentSettings.maxGroupSize}
                  onChange={(e) => setAssignmentSettings({...assignmentSettings, maxGroupSize: parseInt(e.target.value) || 1})}
                  className="w-32"
                />
              </div>
            )}
          </div>
          
          {/* Requirements Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium text-gray-700">Submission Requirements</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addRequirement('text')}
                  className="h-8 px-3 text-xs"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Text
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addRequirement('file')}
                  className="h-8 px-3 text-xs"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  File
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addRequirement('link')}
                  className="h-8 px-3 text-xs"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Link
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addRequirement('code')}
                  className="h-8 px-3 text-xs"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Code
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={generateAISuggestions}
                  disabled={isAILoading}
                  className="h-8 px-3 text-xs bg-blue-50 hover:bg-blue-100 border-blue-200"
                >
                  {isAILoading ? (
                    <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                  ) : (
                    <Bot className="w-3 h-3 mr-1" />
                  )}
                  AI Help
                </Button>
              </div>
            </div>
            
            {requirements.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No requirements added yet</p>
                <p className="text-sm">Click the buttons above to add submission requirements or use AI Help</p>
              </div>
            ) : (
              <div className="space-y-3">
                {requirements.map((requirement, index) => (
                  <div key={requirement.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {getRequirementTypeIcon(requirement.type)}
                        <span className="text-sm font-medium">
                          Requirement {index + 1}: {getRequirementTypeLabel(requirement.type)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={requirement.required}
                            onChange={(e) => updateRequirement(requirement.id, { required: e.target.checked })}
                            className="w-4 h-4"
                          />
                          <span className="text-xs">Required</span>
                        </label>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteRequirement(requirement.id)}
                          className="h-7 w-7 p-0 text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    {renderRequirementEditor(requirement)}
                  </div>
                ))}
                {/* Marks Summary */}
                <div className="mt-4 p-3 bg-gray-50 rounded-lg border">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Total Requirement Marks:</span>
                    <span className={`text-sm font-semibold ${validateMarks() ? 'text-green-600' : 'text-red-600'}`}>
                      {calculateTotalRequirementMarks().toFixed(2)} / {totalMarks.toFixed(2)}
                    </span>
                  </div>
                  {!validateMarks() && (
                    <p className="text-xs text-red-600 mt-1">
                      Sum of requirement marks must equal total marks
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* AI Suggestions Dialog */}
      {showAIDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-500" />
                AI Assignment Suggestions
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAIDialog(false)}
                className="h-8 w-8 p-0"
              >
                ×
              </Button>
            </div>
            
            <div className="text-center py-8 text-gray-500">
              <Bot className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p className="text-lg font-medium mb-2">AI Help Coming Soon!</p>
              <p className="text-sm">We're working on AI-powered assignment suggestions.</p>
              <p className="text-sm">For now, you can manually add requirements using the buttons above.</p>
            </div>
          </div>
        </div>
      )}
      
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
          onClick={handleSave}
          disabled={!title.trim() || isUploading || !validateMarks()}
          className="px-6"
        >
          {isUploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Saving...
            </>
          ) : (
            "Save Assignment"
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
