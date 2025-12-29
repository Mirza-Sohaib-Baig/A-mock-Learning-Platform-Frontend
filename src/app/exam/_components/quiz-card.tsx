import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Toggle } from "@/components/ui/toggle";
import { Question } from "@/hooks/use-exam-state";
import { ChevronLeft, ChevronRight, Flag } from "lucide-react";
import { memo, useCallback, useMemo } from "react";
import { QuestionRenderer } from "./question-renderer";

interface QuizCardProps {
  question: Question;
  onNext?: () => void;
  onPrevious?: () => void;
  onFlag?: () => void;
  onMarkForReview?: () => void;
  onAnswer?: (option: string | File[]) => void;
  disableNext?: boolean;
  disablePrevious?: boolean;
  isLastQuestion?: boolean;
  questionNumber?: number;
  isSubmitting?: boolean;
  // Progress props
  answeredQuestions?: number;
  totalQuestions?: number;
  // Review mode props
  isReviewMode?: boolean;
  markedQuestionsCount?: number;
  answeredMarkedQuestions?: number;
}

// Helper function to get instruction text based on question type
const getInstructionText = (questionType: string): string | null => {
  switch (questionType) {
    case "multiple_choice":
      return "Choose one option";
    case "true_false":
      return "Choose one option";
    case "essay":
      return "Write your essay answer";
    case "short_answer":
      return "Enter your answer";
    case "numerical":
      return "Enter numerical answer";
    case "matching":
      return "Match the items";
    case "fill_in_the_blank":
      return "Fill in the blanks";
    case "text":
      // Don't show instruction for text questions (practicum exams)
      return null;
    default:
      return null; // Don't show "Choose one option" for unknown types
  }
};

export const QuizCard = memo<QuizCardProps>(
  ({
    question,
    onNext = () => {},
    onPrevious = () => {},
    onFlag = () => {},
    onMarkForReview = () => {},
    onAnswer = () => {},
    disableNext,
    disablePrevious,
    isLastQuestion,
    questionNumber,
    isSubmitting,
    answeredQuestions = 0,
    totalQuestions = 1,
    isReviewMode = false,
    markedQuestionsCount = 0,
    answeredMarkedQuestions = 0,
  }) => {
    const handleFlagToggle = useCallback(() => {
      onFlag();
    }, [onFlag]);

    const handleMarkForReviewToggle = useCallback(() => {
      onMarkForReview();
    }, [onMarkForReview]);

    const handleNext = useCallback(() => {
      onNext();
    }, [onNext]);

    const handlePrevious = useCallback(() => {
      onPrevious();
    }, [onPrevious]);

    // Calculate progress percentage based on mode
    const progressPercentage = useMemo(() => {
      if (isReviewMode && markedQuestionsCount > 0) {
        // In review mode: progress through marked questions only
        return Math.round((answeredMarkedQuestions / markedQuestionsCount) * 100);
      }
      // In normal mode: progress through all questions
      return Math.round((answeredQuestions / totalQuestions) * 100);
    }, [isReviewMode, answeredQuestions, totalQuestions, markedQuestionsCount, answeredMarkedQuestions]);

    return (
      <Card className="col-span-6 shadow-none">
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <span className="text-xl font-semibold">Q{questionNumber}:</span>
            <Badge variant="outline" className="text-xs rounded-full">
              {question.marks} mark{question.marks !== 1 ? "s" : ""}
            </Badge>
            <Badge
              variant="secondary"
              className="text-xs rounded-full capitalize"
            >
              {question.type.replace("-", " ")}
            </Badge>
          </CardTitle>
          <Toggle
            className="rounded-md"
            onPressedChange={handleFlagToggle}
            pressed={question.isFlagged}
          >
            <Flag className="w-4 h-4" />
          </Toggle>
        </CardHeader>
        <CardContent className="space-y-4 h-full flex flex-col">
          {/* Question text and instruction */}
          <div className="space-y-2">
            {/* Check if question contains HTML tags (for practicum exams) */}
            {question.question && /<[a-z][\s\S]*>/i.test(question.question) ? (
              <div 
                className="text-lg font-medium prose prose-sm md:prose-base max-w-none"
                dangerouslySetInnerHTML={{ __html: question.question }}
              />
            ) : (
              <p className="text-lg font-medium">{question.question}</p>
            )}
            {getInstructionText(question.type) && (
              <p className="text-sm text-muted-foreground">
                {getInstructionText(question.type)}
              </p>
            )}
          </div>

          <QuestionRenderer
            question={question}
            onAnswer={onAnswer}
            onFlag={onFlag}
          />
          <Separator />

          {/* Progress Bar Section */}
          <div className="space-y-2 flex-1 flex flex-col justify-end">
            <div className="flex justify-between items-center text-sm text-muted-foreground">
              <span>{isReviewMode ? "Review Progress" : "Progress"}</span>
              <span>{progressPercentage}%</span>
            </div>
            <Progress value={progressPercentage} className="w-full" />
            {isReviewMode && (
              <div className="text-xs text-blue-600 text-center">
                {answeredMarkedQuestions} of {markedQuestionsCount} marked questions completed
              </div>
            )}
          </div>

          {/* Mark for Review Section */}
          <div className="flex items-center space-x-2 pt-2">
            <Checkbox
              id="mark-for-review"
              checked={question.isMarkedForReview || false}
              onCheckedChange={handleMarkForReviewToggle}
            />
            <label 
              htmlFor="mark-for-review" 
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Mark for review
            </label>
          </div>
        </CardContent>
        <CardFooter className="justify-between">
          <Button
            variant="outline"
            disabled={disablePrevious}
            onClick={handlePrevious}
          >
            <ChevronLeft />
            Previous
          </Button>
          <Button className="w-23" disabled={disableNext} onClick={handleNext}>
            {isLastQuestion ? "Submit" : "Next"} <ChevronRight />
          </Button>
        </CardFooter>
      </Card>
    );
  }
);

QuizCard.displayName = "QuizCard";
