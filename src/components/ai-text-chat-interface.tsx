"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useLessonAIContent } from "@/hooks/use-lesson-ai-content";
import {
  Bot,
  FileText,
  Lightbulb,
  Loader2,
  MessageCircle,
  Sparkles,
  X,
} from "lucide-react";
import { useState } from "react";

interface AITextChatInterfaceProps {
  courseId: string;
  lessonTitle: string;
  lessonDescription?: string;
  existingContent?: string;
  onContentGenerated: (content: string) => void;
  isGenerating?: boolean;
}

export function AITextChatInterface({
  courseId,
  lessonTitle,
  lessonDescription,
  existingContent,
  onContentGenerated,
  isGenerating = false,
}: AITextChatInterfaceProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Use the lesson-specific AI content hook
  const { generateLessonContent } = useLessonAIContent();

  const handleGenerate = async () => {
    if (!prompt.trim() || isProcessing) return;

    setIsProcessing(true);

    try {
      // Use the lesson-specific AI service to generate full lesson content
      const response = await generateLessonContent(
        courseId,
        lessonTitle,
        prompt,
        lessonDescription,
        existingContent
      );

      // Pass the generated content to the parent component
      onContentGenerated(response.generatedContent);
      setPrompt("");
      setIsOpen(false);
    } catch (error) {
      console.error("Error generating lesson content:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleGenerate();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          size="icon"
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-200 z-50"
        >
          <MessageCircle className="h-6 w-6 text-white" />
          <span className="sr-only">Open AI chat</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-blue-500" />
            AI Lesson Content Generator
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col space-y-4">
          {/* Lesson Context */}
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Lesson Context
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2">
                <div>
                  <Label className="text-xs font-medium text-gray-600">
                    Lesson Title
                  </Label>
                  <p className="text-sm font-medium">{lessonTitle}</p>
                </div>
                {lessonDescription && (
                  <div>
                    <Label className="text-xs font-medium text-gray-600">
                      Description
                    </Label>
                    <p className="text-sm text-gray-700">{lessonDescription}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Prompt Input */}
          <div className="space-y-2">
            <Label htmlFor="ai-prompt" className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-yellow-500" />
              What lesson content would you like to generate?
            </Label>
            <Textarea
              id="ai-prompt"
              placeholder="Describe the full lesson content you want to generate... (e.g., 'Create a complete lesson about JavaScript variables with detailed explanations, code examples, and practice exercises')"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyPress={handleKeyPress}
              className="min-h-[100px] resize-none"
              disabled={isProcessing || isGenerating}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <Button
              onClick={handleGenerate}
              disabled={!prompt.trim() || isProcessing || isGenerating}
              className="flex-1"
            >
              {isProcessing || isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate Content
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isProcessing || isGenerating}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Help Text */}
          <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
            <p className="font-medium mb-1">
              💡 Tips for generating full lesson content:
            </p>
            <ul className="space-y-1">
              <li>
                • Request complete, self-contained lessons (not just outlines)
              </li>
              <li>• Be specific about the topic and learning objectives</li>
              <li>
                • Mention the difficulty level (beginner, intermediate,
                advanced)
              </li>
              <li>• Request detailed explanations, examples, and exercises</li>
              <li>• Ask for interactive elements like quizzes or activities</li>
            </ul>
            <div className="mt-2 pt-2 border-t border-gray-200">
              <p className="text-xs text-gray-400">
                <strong>Example:</strong> "Create a complete beginner lesson
                about JavaScript variables with detailed explanations, 5 code
                examples, common mistakes section, and 3 practice exercises with
                solutions"
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
