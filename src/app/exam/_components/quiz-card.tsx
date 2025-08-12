import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioGroup } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Toggle } from "@/components/ui/toggle";
import { Question } from "@/hooks/use-exam-state";
import { ChevronLeft, ChevronRight, Flag } from "lucide-react";
import { memo, useCallback } from "react";
import { RadioOption } from "./radio-option";

interface QuizCardProps {
  question: Question;
  onNext?: () => void;
  onPrevious?: () => void;
  onFlag?: () => void;
  onAnswer?: (option: string) => void;
  disableNext?: boolean;
  disablePrevious?: boolean;
  isLastQuestion?: boolean;
  questionNumber?: number;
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
  }) => {
    const handleAnswerChange = useCallback(
      (value: string) => {
        onAnswer(value);
      },
      [onAnswer]
    );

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
          <p className="mb-4">{question.question}</p>
          <RadioGroup
            value={question.answer || ""}
            onValueChange={handleAnswerChange}
          >
            {question.options.map((option) => (
              <RadioOption key={option} label={option} value={option} />
            ))}
          </RadioGroup>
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
