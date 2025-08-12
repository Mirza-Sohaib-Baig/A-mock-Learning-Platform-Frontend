import { RadioGroup } from "@/components/ui/radio-group";
import { MultipleChoiceQuestion as QuestionType } from "@/hooks/use-exam-state";
import { memo, useCallback } from "react";
import { RadioOption } from "../radio-option";

interface MultipleChoiceQuestionProps {
  question: QuestionType;
  onAnswer: (answer: string | File[]) => void;
  onFlag: () => void;
}

export const MultipleChoiceQuestion = memo<MultipleChoiceQuestionProps>(
  ({ question, onAnswer, onFlag }) => {
    const handleAnswerChange = useCallback(
      (value: string) => {
        onAnswer(value);
      },
      [onAnswer]
    );

    return (
      <div className="space-y-4">
        <p className="mb-4">{question.question}</p>
        <RadioGroup
          value={question.answer || ""}
          onValueChange={handleAnswerChange}
        >
          {question.options.map((option) => (
            <RadioOption key={option} label={option} value={option} />
          ))}
        </RadioGroup>
      </div>
    );
  }
);

MultipleChoiceQuestion.displayName = "MultipleChoiceQuestion";
