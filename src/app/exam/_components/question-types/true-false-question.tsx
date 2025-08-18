import { RadioGroup } from "@/components/ui/radio-group";
import { TrueFalseQuestion as QuestionType } from "@/hooks/use-exam-state";
import { memo, useCallback } from "react";
import { RadioOption } from "../radio-option";

interface TrueFalseQuestionProps {
  question: QuestionType;
  onAnswer: (answer: string | File[]) => void;
  onFlag: () => void;
}

export const TrueFalseQuestion = memo<TrueFalseQuestionProps>(
  ({ question, onAnswer, onFlag }) => {
    const handleAnswerChange = useCallback(
      (value: string) => {
        onAnswer(value);
      },
      [onAnswer]
    );

    // The answer should now be properly formatted by the ExamPage transformation
    const actualAnswer = question.answer;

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
          )) || [
            <RadioOption
              key="true"
              label="True"
              value="True"
              isSelected={actualAnswer === "True"}
            />,
            <RadioOption
              key="false"
              label="False"
              value="False"
              isSelected={actualAnswer === "False"}
            />,
          ]}
        </RadioGroup>
      </div>
    );
  }
);

TrueFalseQuestion.displayName = "TrueFalseQuestion";
