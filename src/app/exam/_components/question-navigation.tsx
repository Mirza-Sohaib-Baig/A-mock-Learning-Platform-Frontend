import { Button } from "@/components/ui/button";
import { Question } from "@/hooks/use-exam-state";
import { memo, useMemo } from "react";

interface QuestionNavigationProps {
  questions: Question[];
  currentIndex: number;
  onQuestionSelect: (index: number) => void;
}

export const QuestionNavigation = memo<QuestionNavigationProps>(
  ({ questions, currentIndex, onQuestionSelect }) => {
    const questionButtons = useMemo(() => {
      return questions.map((question, index) => (
        <Button
          size="icon"
          variant={question.isAnswered ? "default" : "outline"}
          key={question.id}
          className="rounded-lg shadow-none transition-all duration-200 hover:scale-105"
          onClick={() => onQuestionSelect(index)}
          disabled={index === currentIndex}
          data-question-index={index}
          aria-label={`Go to question ${index + 1}`}
        >
          {index + 1}
        </Button>
      ));
    }, [questions, currentIndex, onQuestionSelect]);

    return (
      <div className="border p-4 col-span-2 rounded-xl space-y-4">
        <p className="text-sm font-medium">Questions</p>
        <div className="flex gap-2 flex-wrap">{questionButtons}</div>
      </div>
    );
  }
);

QuestionNavigation.displayName = "QuestionNavigation";
