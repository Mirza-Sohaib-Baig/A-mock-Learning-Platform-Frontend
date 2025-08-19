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
    // The answer should now be properly formatted by the ExamPage transformation
    // It converts userAnswer object to the display text format
    const actualAnswer = question.answer;

    const handleAnswerChange = useCallback(
      (value: string) => {
        console.log("Multiple choice answer changed:", value);
        console.log("Current actualAnswer before change:", actualAnswer);
        onAnswer(value);
      },
      [onAnswer, actualAnswer]
    );

    // Debug: Uncomment to verify transformation
    // console.log("Multiple Choice - Answer:", actualAnswer, "Options:", question.options);

    return (
      <div className="space-y-4">
        <p className="mb-4">{question.question}</p>
        <RadioGroup
          value={actualAnswer || ""}
          onValueChange={handleAnswerChange}
          className="space-y-3"
        >
          {question.options?.map((option) => (
            <RadioOption
              key={option}
              label={option}
              value={option}
              isSelected={actualAnswer === option}
            />
          )) || []}
        </RadioGroup>
      </div>
    );
  }
);

MultipleChoiceQuestion.displayName = "MultipleChoiceQuestion";
