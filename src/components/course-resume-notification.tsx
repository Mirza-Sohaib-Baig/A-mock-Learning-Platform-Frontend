"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ResumePoint, getResumeMessage } from "@/lib/course-resume-utils";
import { CheckCircle, PlayCircle, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

interface CourseResumeNotificationProps {
  resumePoint: ResumePoint | null;
  onDismiss: () => void;
  onResume: () => void;
}

export function CourseResumeNotification({ 
  resumePoint, 
  onDismiss, 
  onResume 
}: CourseResumeNotificationProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (resumePoint) {
      setIsVisible(true);
      // Auto-dismiss after 5 seconds
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onDismiss, 300); // Wait for animation
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [resumePoint, onDismiss]);

  if (!resumePoint || !isVisible) {
    return null;
  }

  const getIcon = () => {
    switch (resumePoint.reason) {
      case 'current_lesson':
        return <PlayCircle className="h-5 w-5 text-blue-500" />;
      case 'last_incomplete':
        return <RotateCcw className="h-5 w-5 text-orange-500" />;
      case 'first_lesson':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      default:
        return <PlayCircle className="h-5 w-5 text-blue-500" />;
    }
  };

  const getColor = () => {
    switch (resumePoint.reason) {
      case 'current_lesson':
        return 'border-blue-200 bg-blue-50';
      case 'last_incomplete':
        return 'border-orange-200 bg-orange-50';
      case 'first_lesson':
        return 'border-green-200 bg-green-50';
      default:
        return 'border-blue-200 bg-blue-50';
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-right duration-300">
      <Card className={`w-80 ${getColor()}`}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            {getIcon()}
            <div className="flex-1">
              <h4 className="font-semibold text-sm text-gray-900">
                Course Resume
              </h4>
              <p className="text-sm text-gray-600 mt-1">
                {getResumeMessage(resumePoint)}
              </p>
              <div className="flex gap-2 mt-3">
                <Button
                  size="sm"
                  onClick={() => {
                    setIsVisible(false);
                    setTimeout(onResume, 300);
                  }}
                  className="h-8 px-3 text-xs"
                >
                  Continue
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setIsVisible(false);
                    setTimeout(onDismiss, 300);
                  }}
                  className="h-8 px-3 text-xs"
                >
                  Dismiss
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
