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
    
    // Get option keys if available, otherwise fall back to using values
    const optionKeys = question.optionKeys || [];
    const options = question.options || [];
    
    // Parse the current answer - it could be option keys (A, B, C, D) or option values
    // We need to convert it to option keys for tracking
    const parseCurrentAnswer = (answer: string | undefined): string[] => {
      if (!answer) return [];
      if (typeof answer === 'string' && answer.includes(',')) {
        return answer.split(',').map(a => a.trim()).filter(Boolean);
      }
      return answer ? [answer] : [];
    };

    // Convert answer (which might be values) to option keys
    const convertAnswerToKeys = (answer: string | undefined): string[] => {
      if (!answer) return [];
      const parsed = parseCurrentAnswer(answer);
      
      // If we have optionKeys, check if the answer is already a key or needs conversion
      if (optionKeys.length > 0 && options.length > 0) {
        return parsed.map(ans => {
          // Check if answer is already a key (A, B, C, D)
          if (optionKeys.includes(ans)) {
            return ans;
          }
          // Otherwise, it's a value - find the key by index
          const valueIndex = options.findIndex(opt => opt === ans);
          if (valueIndex !== -1 && optionKeys[valueIndex]) {
            return optionKeys[valueIndex];
          }
          return ans; // Fallback
        });
      }
      return parsed;
    };

    // Use option keys for tracking selections
    const [selectedKeys, setSelectedKeys] = useState<string[]>(() => 
      convertAnswerToKeys(actualAnswer)
    );

    // Update local state when the question changes or when actualAnswer changes
    useEffect(() => {
      const convertedKeys = convertAnswerToKeys(actualAnswer);
      console.log("Resetting selectedKeys to:", convertedKeys, "for question:", question.id);
      setSelectedKeys(convertedKeys);
    }, [actualAnswer, question.id, optionKeys.join(','), options.join(',')]);

    const handleAnswerChange = useCallback(
      (optionKey: string, checked: boolean) => {
        console.log("Multiple choice answer changed - Key:", optionKey, "Checked:", checked);
        
        let newSelectedKeys: string[];
        if (checked) {
          // Add the key if it's not already selected
          newSelectedKeys = [...selectedKeys, optionKey];
        } else {
          // Remove the key if it's selected
          newSelectedKeys = selectedKeys.filter(key => key !== optionKey);
        }
        
        setSelectedKeys(newSelectedKeys);
        
        // Send the answer as comma-separated keys to parent
        // The parent will convert these back to values if needed for the API
        const answerString = newSelectedKeys.join(',');
        console.log("Sending answer keys to parent:", answerString);
        onAnswer(answerString);
      },
      [onAnswer, selectedKeys]
    );

    // Debug: Log to help track the issue
    console.log("Multiple Choice - Question ID:", question.id, "Answer:", actualAnswer, "Selected Keys:", selectedKeys, "Options:", question.options, "Option Keys:", optionKeys);

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {options
            .filter((o) => !!(o && String(o).trim()))
            .map((option, idx) => {
              // Get the corresponding key for this option
              const optionKey = optionKeys[idx] || `${idx}`;
              const isSelected = selectedKeys.includes(optionKey);
              
              return (
                <CheckboxOption
                  key={`${question.id}-${idx}-${optionKey}-${option}`}
                  label={option}
                  value={optionKey} // Use key as value for tracking
                  isSelected={isSelected}
                  onChange={(checked) => handleAnswerChange(optionKey, checked)}
                />
              );
            })}
        </div>
      </div>
    );
  }
);

MultipleChoiceQuestion.displayName = "MultipleChoiceQuestion";
