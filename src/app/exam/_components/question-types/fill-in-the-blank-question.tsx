import { Input } from "@/components/ui/input";
import { FillInTheBlankQuestion as QuestionType } from "@/hooks/use-exam-state";
import { memo, useCallback, useMemo } from "react";

interface FillInTheBlankQuestionProps {
  question: QuestionType;
  onAnswer: (answer: string | File[]) => void;
  onFlag: () => void;
}

export const FillInTheBlankQuestion = memo<FillInTheBlankQuestionProps>(
  ({ question, onAnswer, onFlag }) => {
    // Parse question text to find blanks (marked with ___)
    const questionParts = useMemo(() => {
      const parts = question.question.split(/___+/);
      return parts;
    }, [question.question]);

    const blankCount = questionParts.length - 1;

    const handleAnswerChange = useCallback(
      (index: number, value: string) => {
        const currentAnswers =
          question.answer || new Array(blankCount).fill("");
        const newAnswers = [...currentAnswers];
        newAnswers[index] = value;
        onAnswer(newAnswers as any);
      },
      [onAnswer, question.answer, blankCount]
    );

    if (blankCount === 0) {
      return (
        <div className="space-y-4">
          <p className="mb-4">{question.question}</p>
          <p className="text-sm text-muted-foreground">
            No blanks found in this question. Use ___ to mark blank spaces.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="mb-4">
          {questionParts.map((part, index) => (
            <span key={index}>
              {part}
              {index < questionParts.length - 1 && (
                <Input
                  type="text"
                  value={question.answer?.[index] || ""}
                  onChange={(e) => handleAnswerChange(index, e.target.value)}
                  className="inline-block w-32 mx-2"
                  placeholder={`Blank ${index + 1}`}
                />
              )}
            </span>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          Fill in the blanks above to complete the sentence.
        </p>
      </div>
    );
  }
);

FillInTheBlankQuestion.displayName = "FillInTheBlankQuestion";
