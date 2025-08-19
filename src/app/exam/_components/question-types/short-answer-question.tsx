import { Input } from "@/components/ui/input";
import { ShortAnswerQuestion as QuestionType } from "@/hooks/use-exam-state";
import { memo, useCallback } from "react";

interface ShortAnswerQuestionProps {
  question: QuestionType;
  onAnswer: (answer: string | File[]) => void;
  onFlag: () => void;
}

export const ShortAnswerQuestion = memo<ShortAnswerQuestionProps>(
  ({ question, onAnswer, onFlag }) => {
    const handleAnswerChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        onAnswer(e.target.value);
      },
      [onAnswer]
    );

    return (
      <div className="space-y-4">
        <p className="mb-4">{question.question}</p>
        <Input
          type="text"
          value={question.answer || ""}
          onChange={handleAnswerChange}
          placeholder={question.placeholder || "Enter your answer..."}
          maxLength={question.maxLength || 200}
          className="w-full"
        />
        {question.maxLength && (
          <p className="text-xs text-muted-foreground">
            Maximum {question.maxLength} characters
          </p>
        )}
      </div>
    );
  }
);

ShortAnswerQuestion.displayName = "ShortAnswerQuestion";
