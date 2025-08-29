import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CourseContent } from "@/services/ai-course-generation-api";
import { AlertCircle, BookOpen, CheckCircle, Clock, Target, Users } from "lucide-react";

interface CourseContentDisplayProps {
  content: CourseContent;
}

export function CourseContentDisplay({ content }: CourseContentDisplayProps) {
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
    <div className="space-y-6 p-4">
      {/* Course Overview */}
      <Card className="border-2 border-blue-100 bg-blue-50/30">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <BookOpen className="h-5 w-5" />
            📚 Course Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 bg-white rounded-lg border">
              <Clock className="h-5 w-5 text-blue-600" />
              <div>
                <span className="text-sm text-gray-600 font-medium">Duration</span>
                <p className="font-semibold text-gray-900">{content.estimatedDuration}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white rounded-lg border">
              <Users className="h-5 w-5 text-blue-600" />
              <div>
                <span className="text-sm text-gray-600 font-medium">Difficulty Level</span>
                <Badge className={`${getDifficultyColor(content.difficultyLevel)} font-medium`}>
                  {formatDifficultyLevel(content.difficultyLevel)}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Learning Objectives */}
      <Card className="border-2 border-green-100 bg-green-50/30">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-green-800">
            <Target className="h-5 w-5" />
            🎯 What Students Will Learn
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3">
            {content.learningObjectives.map((objective, index) => (
              <div key={index} className="flex items-start gap-3 p-3 bg-white rounded-lg border">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-gray-800 leading-relaxed">{objective}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Prerequisites */}
      {content.prerequisites.length > 0 && (
        <Card className="border-2 border-orange-100 bg-orange-50/30">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-orange-800">
              <AlertCircle className="h-5 w-5" />
              📋 Prerequisites
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {content.prerequisites.map((prerequisite, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-white rounded-lg border">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0" />
                  <span className="text-gray-800 leading-relaxed">{prerequisite}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Course Outline */}
      <Card className="border-2 border-purple-100 bg-purple-50/30">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <BookOpen className="h-5 w-5" />
            📖 Course Structure
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {content.outline.map((section, index) => (
              <div key={index} className="bg-white rounded-lg border p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-purple-600 font-bold text-sm">{index + 1}</span>
                  </div>
                  <h4 className="font-bold text-lg text-gray-900">{section.section}</h4>
                </div>
                
                <p className="text-gray-600 mb-4 pl-11 italic">"{section.description}"</p>
                
                <div className="pl-11">
                  <h5 className="font-semibold text-gray-800 mb-2">Topics Covered:</h5>
                  <div className="grid gap-2">
                    {section.topics.map((topic, topicIndex) => (
                      <div key={topicIndex} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                        <div className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                        <span className="text-gray-700">{typeof topic === 'string' ? topic : topic.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card className="border-2 border-blue-200 bg-blue-50/50">
        <CardContent className="p-4">
          <div className="text-center">
            <p className="text-blue-800 font-medium">
              ✨ This course is designed to take students from {formatDifficultyLevel(content.difficultyLevel)} level
            </p>
            <p className="text-blue-600 text-sm mt-1">
              Total estimated learning time: {content.estimatedDuration}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 