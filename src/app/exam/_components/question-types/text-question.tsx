import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  CodeQuestion,
  EssayQuestion,
  TextQuestion,
} from "@/hooks/use-exam-state";
import { memo, useCallback } from "react";

type QuestionUnion = TextQuestion | EssayQuestion | CodeQuestion;

interface TextQuestionComponentProps {
  question: QuestionUnion;
  onAnswer: (answer: string | File[]) => void;
  onFlag: () => void;
  isEssay?: boolean;
  isCode?: boolean;
}

export const TextQuestionComponent = memo<TextQuestionComponentProps>(
  ({ question, onAnswer, onFlag, isEssay = false, isCode = false }) => {
    const handleAnswerChange = useCallback(
      (value: string) => {
        onAnswer(value);
      },
      [onAnswer]
    );

    const getPlaceholder = () => {
      if (isCode) return "Enter your code here...";
      if (isEssay) return "Write your detailed answer here...";
      return (
        (question as TextQuestion).placeholder || "Enter your answer here..."
      );
    };

    const getMaxLength = () => {
      if (isCode) return question.maxLength || 2000;
      if (isEssay) return question.maxLength || 1000;
      return question.maxLength || 500;
    };

    const getRows = () => {
      if (isCode) return 15;
      if (isEssay) return 8;
      return 4;
    };

    const getLanguage = () => {
      if (isCode && "language" in question) {
        return question.language;
      }
      return null;
    };

    return (
      <div className="space-y-4">
        <p className="mb-4">{question.question}</p>

        <div className="space-y-2">
          <Label htmlFor={`question-${question.id}`}>
            {isCode ? "Code Answer" : isEssay ? "Essay Answer" : "Text Answer"}
          </Label>
          <Textarea
            id={`question-${question.id}`}
            value={question.answer || ""}
            onChange={(e) => handleAnswerChange(e.target.value)}
            placeholder={getPlaceholder()}
            maxLength={getMaxLength()}
            rows={getRows()}
            className={`font-mono ${isCode ? "bg-muted" : ""}`}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>
              {question.answer && typeof question.answer === "string"
                ? question.answer.length
                : 0}{" "}
              / {getMaxLength()} characters
            </span>
            {isCode && getLanguage() && (
              <span className="text-blue-600">Language: {getLanguage()}</span>
            )}
          </div>
        </div>
      </div>
    );
  }
);

TextQuestionComponent.displayName = "TextQuestionComponent";
