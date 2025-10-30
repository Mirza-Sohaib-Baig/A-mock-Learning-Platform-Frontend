import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { normalizeTopicStructure } from "@/lib/ai-content-utils";
import { ConversationMessage, CourseContent } from "@/services/ai-course-generation-api";
import { formatDistance } from "date-fns";
import { AlertCircle, BookOpen, Bot, CheckCircle, Clock, Target, User, Users, Edit3 } from "lucide-react";

interface ChatMessageProps {
  message: ConversationMessage;
  onModify?: (prompt: string) => void;
  isModifying?: boolean;
}

export function ChatMessage({ message, onModify, isModifying }: ChatMessageProps) {
  const isUser = message.role === "user";
  
  // Function to render course content in a user-friendly format
  const renderCourseContent = (content: CourseContent) => {
    const getDifficultyColor = (level: string) => {
      const levelLower = level.toLowerCase();
      if (levelLower.includes("beginner")) {
        return "bg-green-100 text-green-800";
      } else if (levelLower.includes("intermediate")) {
        return "bg-yellow-100 text-yellow-800";
      } else if (levelLower.includes("advanced")) {
        return "bg-red-100 text-red-800";
      } else {
        return "bg-blue-100 text-blue-800";
      }
    };

    const formatDifficultyLevel = (level: string) => {
      return level.replace(/\|/g, " to ").replace(/\s+/g, " ").trim();
    };

    return (
      <div className="space-y-4">
        {/* Course Overview */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-bold text-blue-800 mb-3 flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Course Overview
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">{content.estimatedDuration}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              <Badge className={`${getDifficultyColor(content.difficultyLevel)} text-xs`}>
                {formatDifficultyLevel(content.difficultyLevel)}
              </Badge>
            </div>
          </div>
        </div>

        {/* Learning Objectives */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h3 className="font-bold text-green-800 mb-3 flex items-center gap-2">
            <Target className="h-4 w-4" />
            What Students Will Learn
          </h3>
          <div className="space-y-2">
            {content.learningObjectives.map((objective, index) => (
              <div key={index} className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-800">{objective}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Prerequisites */}
        {content.prerequisites.length > 0 && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <h3 className="font-bold text-orange-800 mb-3 flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              Prerequisites
            </h3>
            <div className="space-y-2">
              {content.prerequisites.map((prerequisite, index) => (
                <div key={index} className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0" />
                  <span className="text-sm text-gray-800">{prerequisite}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Course Outline */}
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <h3 className="font-bold text-purple-800 mb-3 flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Course Structure
          </h3>
          <div className="space-y-4">
            {content.outline.map((section, index) => (
              <div key={index} className="bg-white rounded border p-3">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-purple-600 font-bold text-xs">{index + 1}</span>
                  </div>
                  <h4 className="font-semibold text-gray-900 text-sm">{section.section}</h4>
                </div>
                <p className="text-gray-600 text-xs mb-2 italic">"{section.description}"</p>
                <div className="pl-8">
                  <h5 className="font-medium text-gray-800 text-xs mb-1">Topics:</h5>
                  <div className="space-y-1">
                    {section.topics.map((topic: any, topicIndex) => {
                      // Normalize topic structure from both APIs
                      const normalizedTopic = normalizeTopicStructure(topic);
                      
                      return (
                        <div key={topicIndex} className="flex items-center gap-2">
                          <div className="w-1 h-1 bg-purple-500 rounded-full" />
                          <span className="text-xs text-gray-700">{normalizedTopic.name}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };
  
  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-blue-100 text-blue-600">
            <Bot className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
      )}
      
      <Card className={`max-w-[85%] ${isUser ? "bg-blue-600 text-white" : "bg-white border"}`}>
        <CardContent className="p-4">
          <div className="space-y-3">
            {/* Show content snapshot if available */}
            {!isUser && message.contentSnapshot ? (
              renderCourseContent(message.contentSnapshot)
            ) : (
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
            )}
            
            {/* Action buttons for AI messages */}
            {!isUser && onModify && (
              <div className="flex gap-2 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const prompt = prompt("What would you like to modify?");
                    if (prompt) {
                      onModify(prompt);
                    }
                  }}
                  disabled={isModifying}
                  className="text-xs"
                >
                  <Edit3 className="h-3 w-3 mr-1" />
                  Modify
                </Button>
              </div>
            )}
            
            <p className={`text-xs ${isUser ? "text-blue-100" : "text-gray-500"}`}>
              {formatDistance(new Date(message.timestamp), new Date(), { addSuffix: true })}
            </p>
          </div>
        </CardContent>
      </Card>
      
      {isUser && (
        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-gray-100 text-gray-600">
            <User className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}




