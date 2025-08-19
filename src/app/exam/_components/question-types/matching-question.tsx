import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MatchingQuestion as QuestionType } from "@/hooks/use-exam-state";
import { memo, useCallback } from "react";

interface MatchingQuestionProps {
  question: QuestionType;
  onAnswer: (answer: string | File[]) => void;
  onFlag: () => void;
}

export const MatchingQuestion = memo<MatchingQuestionProps>(
  ({ question, onAnswer, onFlag }) => {
    const handleAnswerChange = useCallback(
      (leftId: string, rightId: string) => {
        const currentAnswers = question.answer || {};
        const newAnswers = { ...currentAnswers, [leftId]: rightId };
        onAnswer(newAnswers as any);
      },
      [onAnswer, question.answer]
    );

    if (
      !question.options ||
      typeof question.options !== "object" ||
      !("left" in question.options)
    ) {
      return (
        <div className="p-4 border rounded-lg bg-muted">
          <p className="text-muted-foreground">
            Matching question data is invalid.
          </p>
        </div>
      );
    }

    const { left, right } = question.options;

    return (
      <div className="space-y-4">
        <p className="mb-4">{question.question}</p>
        <div className="space-y-3">
          {left.map((leftItem) => (
            <div key={leftItem.id} className="flex items-center gap-4">
              <div className="flex-1 p-2 border rounded bg-gray-50">
                {leftItem.text}
              </div>
              <div className="text-center px-2">→</div>
              <div className="flex-1">
                <Select
                  value={question.answer?.[leftItem.id] || ""}
                  onValueChange={(value) =>
                    handleAnswerChange(leftItem.id, value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select match..." />
                  </SelectTrigger>
                  <SelectContent>
                    {right.map((rightItem) => (
                      <SelectItem key={rightItem.id} value={rightItem.id}>
                        {rightItem.text}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
);

MatchingQuestion.displayName = "MatchingQuestion";
