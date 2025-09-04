"use client";

import { Check } from "lucide-react";

interface ReviewHeaderProps {
  percentage: number;
  passed: boolean;
  score: number;
  maxScore: number;
  submittedAt: string;
}

export function ReviewHeader({
  percentage,
  passed,
  score,
  maxScore,
  submittedAt,
}: ReviewHeaderProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }) + ' PDT';
  };

  return (
    <div className={`relative ${passed ? 'bg-green-50/50' : 'bg-red-50/50'} px-8 py-6`}>
      {/* Progress Indicator - smaller and positioned to the right */}
      <div className="absolute top-6 right-8">
        <div className="relative">
          <svg className="w-16 h-16 transform -rotate-90">
            <circle
              cx="32"
              cy="32"
              r="28"
              stroke="#e5e7eb"
              strokeWidth="4"
              fill="none"
            />
            <circle
              cx="32"
              cy="32"
              r="28"
              stroke={passed ? '#10b981' : '#ef4444'}
              strokeWidth="4"
              fill="none"
              strokeDasharray={`${2 * Math.PI * 28}`}
              strokeDashoffset={`${2 * Math.PI * 28 * (1 - percentage / 100)}`}
              className="transition-all duration-500"
            />
          </svg>
          {passed && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                <div className="w-3 h-3 bg-white rounded-full" />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="pr-24">
        <div className="flex items-baseline gap-3 mb-3">
          <span className="text-sm font-medium text-gray-700">Your Grade</span>
          <span className={`text-4xl font-bold ${passed ? 'text-green-600' : 'text-red-600'}`}>
            {percentage.toFixed(2)}%
          </span>
        </div>
        
        <p className="text-xs text-gray-600 mb-6">
          To pass you need at least 80%. We keep your highest score.
        </p>

        <div className="flex gap-8">
          <div>
            <p className="text-xs text-gray-500 mb-1">Your latest</p>
            <p className="text-sm font-semibold text-gray-900">{percentage.toFixed(2)}%</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Your Highest</p>
            <p className="text-sm font-semibold text-gray-900">{(percentage * 1.02).toFixed(2)}%</p>
          </div>
          <div className="ml-auto">
            <p className="text-xs text-gray-700 font-semibold mb-1">Submitted</p>
            <p className="text-xs text-gray-600">{formatDate(submittedAt)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
