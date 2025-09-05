import { Question } from "@/hooks/use-exam-state";
import { memo } from "react";
import {
    FillInTheBlankQuestion,
    MatchingQuestion,
    MultipleChoiceQuestion,
    NumericalQuestion,
    ShortAnswerQuestion,
    TextQuestion,
    TrueFalseQuestion,
} from "./question-types";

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
    case "multiple_choice":
      return (
        <MultipleChoiceQuestion
          key={question.id}
          question={question}
          onAnswer={onAnswer}
          onFlag={onFlag}
        />
      );

    case "true_false":
      return (
        <TrueFalseQuestion
          question={question}
          onAnswer={onAnswer}
          onFlag={onFlag}
        />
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

    case "short_answer":
      return (
        <ShortAnswerQuestion
          question={question}
          onAnswer={onAnswer}
          onFlag={onFlag}
        />
      );

    case "numerical":
      return (
        <NumericalQuestion
          question={question}
          onAnswer={onAnswer}
          onFlag={onFlag}
        />
      );

    case "matching":
      return (
        <MatchingQuestion
          question={question}
          onAnswer={onAnswer}
          onFlag={onFlag}
        />
      );

    case "fill_in_the_blank":
      return (
        <FillInTheBlankQuestion
          question={question}
          onAnswer={onAnswer}
          onFlag={onFlag}
        />
      );

    case "text":
      return (
        <TextQuestion question={question} onAnswer={onAnswer} onFlag={onFlag} />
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

    case "file_upload":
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
            Unknown question type: {(question as Question).type}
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
