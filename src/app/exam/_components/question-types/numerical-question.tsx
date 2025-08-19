import { Input } from "@/components/ui/input";
import { NumericalQuestion as QuestionType } from "@/hooks/use-exam-state";
import { memo, useCallback } from "react";

interface NumericalQuestionProps {
  question: QuestionType;
  onAnswer: (answer: string | File[]) => void;
  onFlag: () => void;
}

export const NumericalQuestion = memo<NumericalQuestionProps>(
  ({ question, onAnswer, onFlag }) => {
    const handleAnswerChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        // Allow only numbers, decimal points, and negative signs
        if (value === "" || /^-?\d*\.?\d*$/.test(value)) {
          onAnswer(value);
        }
      },
      [onAnswer]
    );

    return (
      <div className="space-y-4">
        <p className="mb-4">{question.question}</p>
        <Input
          type="text"
          value={question.answer?.toString() || ""}
          onChange={handleAnswerChange}
          placeholder={question.placeholder || "Enter a number..."}
          className="w-full"
        />
        <p className="text-xs text-muted-foreground">
          Enter a numerical value (decimals allowed)
        </p>
      </div>
    );
  }
);

NumericalQuestion.displayName = "NumericalQuestion";
