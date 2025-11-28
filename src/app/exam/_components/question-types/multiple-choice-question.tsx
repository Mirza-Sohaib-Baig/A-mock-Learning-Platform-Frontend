import { MultipleChoiceQuestion as QuestionType } from "@/hooks/use-exam-state";
import { memo, useCallback, useEffect, useState } from "react";
import { CheckboxOption } from "../checkbox-option";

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
    
    // Parse the current answer - it could be a single string or comma-separated string
    const parseCurrentAnswer = (answer: string | undefined): string[] => {
      if (!answer) return [];
      if (typeof answer === 'string' && answer.includes(',')) {
        return answer.split(',').map(a => a.trim()).filter(Boolean);
      }
      return answer ? [answer] : [];
    };

    // Use a key to force component remount when question changes
    const [selectedAnswers, setSelectedAnswers] = useState<string[]>(() => 
      parseCurrentAnswer(actualAnswer)
    );

    // Update local state when the question changes or when actualAnswer changes
    useEffect(() => {
      const parsedAnswer = parseCurrentAnswer(actualAnswer);
      console.log("Resetting selectedAnswers to:", parsedAnswer, "for question:", question.id);
      setSelectedAnswers(parsedAnswer);
    }, [actualAnswer, question.id]); // Add question.id to reset when question changes

    const handleAnswerChange = useCallback(
      (value: string, checked: boolean) => {
        console.log("Multiple choice answer changed:", value, checked);
        
        let newSelectedAnswers: string[];
        if (checked) {
          // Add the answer if it's not already selected
          newSelectedAnswers = [...selectedAnswers, value];
        } else {
          // Remove the answer if it's selected
          newSelectedAnswers = selectedAnswers.filter(answer => answer !== value);
        }
        
        setSelectedAnswers(newSelectedAnswers);
        
        // Send the answer as a comma-separated string to update local state
        const answerString = newSelectedAnswers.join(',');
        console.log("Sending answer to parent:", answerString);
        onAnswer(answerString);
      },
      [onAnswer, selectedAnswers]
    );

    // Debug: Log to help track the issue
    console.log("Multiple Choice - Question ID:", question.id, "Answer:", actualAnswer, "Selected:", selectedAnswers, "Options:", question.options);

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {(question.options ?? [])
            .filter((o) => !!(o && String(o).trim()))
            .map((option, idx) => (
              <CheckboxOption
                key={`${question.id}-${idx}-${option}`}
                label={option}
                value={option}
                isSelected={selectedAnswers.includes(option)}
                onChange={(checked) => handleAnswerChange(option, checked)}
              />
            ))}
        </div>
      </div>
    );
  }
);

MultipleChoiceQuestion.displayName = "MultipleChoiceQuestion";
