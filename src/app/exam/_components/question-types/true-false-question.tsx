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

    // Normalize options: filter out falsy/empty options that may come from admin UI
    let optionsToRender: string[] = [];
    if (Array.isArray(question.options)) {
      optionsToRender = question.options.filter((o) => !!(o && String(o).trim()));
    }

    // Ensure true/false always shows exactly two options (fall back to defaults)
    if (optionsToRender.length < 2) {
      optionsToRender = ["True", "False"];
    } else if (optionsToRender.length > 2) {
      optionsToRender = optionsToRender.slice(0, 2);
    }

    return (
      <div className="space-y-4">
        <RadioGroup
          value={actualAnswer || ""}
          onValueChange={handleAnswerChange}
          className="grid grid-cols-2 gap-3"
        >
          {optionsToRender.map((option) => (
            <RadioOption
              key={option}
              label={option}
              value={option}
              isSelected={actualAnswer === option}
            />
          ))}
        </RadioGroup>
      </div>
    );
  }
);

TrueFalseQuestion.displayName = "TrueFalseQuestion";
