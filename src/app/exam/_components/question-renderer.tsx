import { Question } from "@/hooks/use-exam-state";
import { memo } from "react";
import { MultipleChoiceQuestion, TextQuestion } from "./question-types";

interface QuestionRendererProps {
  question: Question;
  onAnswer: (answer: string | File[]) => void;
  onFlag: () => void;
}

// Factory function to render different question types
const renderQuestionByType = (
  question: Question,
  onAnswer: (answer: string | File[]) => void,
  onFlag: () => void
) => {
  switch (question.type) {
    case "multiple-choice":
      return (
        <MultipleChoiceQuestion
          question={question}
          onAnswer={onAnswer}
          onFlag={onFlag}
        />
      );

    case "text":
      return (
        <TextQuestion question={question} onAnswer={onAnswer} onFlag={onFlag} />
      );

    case "essay":
      return (
        <TextQuestion
          question={question}
          onAnswer={onAnswer}
          onFlag={onFlag}
          isEssay={true}
        />
      );

    case "code":
      return (
        <TextQuestion
          question={question}
          onAnswer={onAnswer}
          onFlag={onFlag}
          isCode={true}
        />
      );

    case "file-upload":
      // TODO: Implement file upload question component
      return (
        <div className="p-4 border rounded-lg bg-muted">
          <p className="text-muted-foreground">
            File upload questions are not yet implemented.
          </p>
        </div>
      );

    default:
      return (
        <div className="p-4 border rounded-lg bg-muted">
          <p className="text-muted-foreground">
            Unknown question type: {(question as any).type}
          </p>
        </div>
      );
  }
};

export const QuestionRenderer = memo<QuestionRendererProps>(
  ({ question, onAnswer, onFlag }) => {
    return renderQuestionByType(question, onAnswer, onFlag);
  }
);

QuestionRenderer.displayName = "QuestionRenderer";
