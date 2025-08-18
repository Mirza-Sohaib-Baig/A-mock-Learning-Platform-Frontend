import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Toggle } from "@/components/ui/toggle";
import { Question } from "@/hooks/use-exam-state";
import { ChevronLeft, ChevronRight, Flag } from "lucide-react";
import { memo, useCallback } from "react";
import { QuestionRenderer } from "./question-renderer";

interface QuizCardProps {
  question: Question;
  onNext?: () => void;
  onPrevious?: () => void;
  onFlag?: () => void;
  onAnswer?: (option: string | File[]) => void;
  disableNext?: boolean;
  disablePrevious?: boolean;
  isLastQuestion?: boolean;
  questionNumber?: number;
  isSubmitting?: boolean;
}

export const QuizCard = memo<QuizCardProps>(
  ({
    question,
    onNext = () => {},
    onPrevious = () => {},
    onFlag = () => {},
    onAnswer = () => {},
    disableNext,
    disablePrevious,
    isLastQuestion,
    questionNumber,
    isSubmitting,
  }) => {
    const handleFlagToggle = useCallback(() => {
      onFlag();
    }, [onFlag]);

    const handleNext = useCallback(() => {
      onNext();
    }, [onNext]);

    const handlePrevious = useCallback(() => {
      onPrevious();
    }, [onPrevious]);

    return (
      <Card className="col-span-4 shadow-none">
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <span className="text-xl font-semibold">
              Question {questionNumber}
            </span>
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
        <CardContent className="space-y-4">
          <QuestionRenderer
            question={question}
            onAnswer={onAnswer}
            onFlag={onFlag}
          />
          <Separator />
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
