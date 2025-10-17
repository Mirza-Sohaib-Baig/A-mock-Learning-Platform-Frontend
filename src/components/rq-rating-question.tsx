"use client";

import { Textarea } from "@/components/ui/textarea";
import { RQAssessmentQuestion } from "@/types/rq-resilience";
import { useState } from "react";

interface RQRatingQuestionProps {
  question: RQAssessmentQuestion;
  onAnswer: (answer: { value: number; comment?: string }) => void;
  initialAnswer?: { value: number; comment?: string };
  disabled?: boolean;
}

export function RQRatingQuestion({
  question,
  onAnswer,
  initialAnswer,
  disabled = false,
}: RQRatingQuestionProps) {
  const [rating, setRating] = useState<number | null>(
    initialAnswer?.value ?? null
  );
  const [comment, setComment] = useState(initialAnswer?.comment ?? "");

  const settings = question.settings;
  const min = settings?.min ?? 1;
  const max = settings?.max ?? 10;
  const step = settings?.step ?? 1;
  const labels = settings?.labels || {};
  const showNumbers = settings?.showNumbers ?? true;
  const allowDecimals = settings?.allowDecimals ?? false;

  const handleRatingChange = (value: number) => {
    if (disabled) return;
    setRating(value);
    onAnswer({ value, comment: comment.trim() || undefined });
  };

  const handleCommentChange = (newComment: string) => {
    if (disabled) return;
    setComment(newComment);
    if (rating !== null) {
      onAnswer({ value: rating, comment: newComment.trim() || undefined });
    }
  };

  const ratingValues = [];
  for (let i = min; i <= max; i += step) {
    ratingValues.push(i);
  }

  return (
    <div className="space-y-6">
      {/* Question Text */}
      <div className="space-y-2">
        <h3 className="text-lg font-medium text-gray-900">
          {question.questionText}
        </h3>
        {question.isRequired && (
          <span className="text-sm text-red-600">* Required</span>
        )}
      </div>

      {/* Rating Scale */}
      <div className="space-y-4">
        {/* Labels */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">
            {labels.min || "Strongly Disagree"}
          </span>
          <span className="text-sm text-gray-600">
            {labels.middle || "Neither Agree or Disagree"}
          </span>
          <span className="text-sm text-gray-600">
            {labels.max || "Strongly Agree"}
          </span>
        </div>

        {/* Rating Buttons - Segmented Control */}
        <div className="flex border border-gray-300 rounded-lg overflow-hidden">
          {ratingValues.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => handleRatingChange(value)}
              disabled={disabled}
              className={`
                flex-1 h-10 border-r border-gray-300 last:border-r-0 transition-all duration-200 flex items-center justify-center text-sm font-medium
                ${
                  rating === value
                    ? "bg-blue-500 text-white"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }
                ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
              `}
            >
              {showNumbers ? value : ""}
            </button>
          ))}
        </div>

        {/* Selected Rating Display */}
        {rating !== null && (
          <div className="text-center">
            <span className="text-sm text-gray-600">
              Selected: <span className="font-medium">{rating}</span>
            </span>
          </div>
        )}
      </div>

      {/* Comment Section */}
      <div className="space-y-3">
        <div className="flex justify-center items-center gap-4">
          <div className="space-y-2 w-40">
            <label className="text-sm font-medium text-gray-700">
              Additional Comment 1
            </label>
            <Textarea
              placeholder="Enter here"
              value={comment}
              onChange={(e) => handleCommentChange(e.target.value)}
              disabled={disabled}
              className="min-h-[80px] resize-none"
            />
          </div>
          <div className="space-y-2 w-40">
            <label className="text-sm font-medium text-gray-700">
              Additional Comment 2
            </label>
            <Textarea
              placeholder="Enter here"
              disabled={disabled}
              className="min-h-[80px] resize-none"
            />
          </div>
          <div className="space-y-2 w-40">
            <label className="text-sm font-medium text-gray-700">
              Additional Comment 3
            </label>
            <Textarea
              placeholder="Enter here"
              disabled={disabled}
              className="min-h-[80px] resize-none"
            />
          </div>
        </div>
      </div>

      {/* Validation Message */}
      {question.isRequired && rating === null && (
        <div className="text-sm text-red-600">
          Please select a rating to continue.
        </div>
      )}
    </div>
  );
}
