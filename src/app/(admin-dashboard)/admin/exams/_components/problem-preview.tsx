import { AssessmentQuestionDto, RubricCriterionDto } from "@/types/practicum-exam";

interface ProblemPreviewProps {
  content?: string;
  showRubrics?: boolean;
  problem?: {
    title?: string;
    description?: string;
    functionalRequirements?: string[];
    inputFormat?: string;
    outputFormat?: string;
    testCases?: any[];
    questions?: AssessmentQuestionDto[];
  };
  rubric?: {
    title?: string;
    instructions?: string;
    criteria?: RubricCriterionDto[] | Record<string, { maxPoints: number; criteria: string }>;
    totalPoints?: number;
  };
}

export function ProblemPreview({
  content,
  showRubrics = true,
  problem,
  rubric,
}: ProblemPreviewProps) {
  // Check if we have questions array (new format)
  const hasQuestions = problem?.questions && Array.isArray(problem.questions) && problem.questions.length > 0;
  
  // Generate content from problem data if available
  const problemContent = hasQuestions
    ? problem.questions.map((q, index) => `
      <div class="question-item mb-4">
        <h3 class="font-semibold text-lg mb-2">
          Question ${String(index + 1).padStart(2, "0")}${q.required ? ' <span style="color: red;">*</span>' : ''}
        </h3>
        <div class="question-content">
          ${q.content || "<p>No content available</p>"}
        </div>
      </div>
    `).join("")
    : problem
    ? `
    <h1>${problem.title || "Assessment Problem"}</h1>

    <h2>Problem Description:</h2>
    ${problem.description || "<p>No description available</p>"}
  `
    : content || "<p>No problem content available</p>";

  return (
    <div className="w-full max-w-4xl px-2 md:px-0">
      {/* Problem Section */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">
          Problem Details
        </h3>
        {hasQuestions ? (
          <div className="space-y-4">
            {problem.questions.map((q, index) => (
              <div key={q.id || index} className="border rounded-lg p-4 bg-white">
                <div className="flex items-center gap-2 mb-2">
                  <h4 className="font-semibold text-base">
                    Question {String(index + 1).padStart(2, "0")}
                  </h4>
                  {q.required && (
                    <span className="text-red-600 text-sm font-medium">* Required</span>
                  )}
                </div>
                <div
                  className="prose prose-sm md:prose-base max-w-none editor pointer-events-none"
                  dangerouslySetInnerHTML={{ __html: q.content || "<p>No content available</p>" }}
                />
              </div>
            ))}
          </div>
        ) : (
          <div
            className="prose prose-sm md:prose-base max-w-none editor pointer-events-none"
            dangerouslySetInnerHTML={{ __html: problemContent || "<p>No problem content available</p>" }}
          />
        )}
      </div>

      {/* Rubric Section */}
      {rubric && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">
            Rubric Details
          </h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            {rubric.title && (
              <h4 className="font-medium text-gray-700 mb-2">{rubric.title}</h4>
            )}
            
            {/* Check if criteria is an array (new format) */}
            {Array.isArray(rubric.criteria) && rubric.criteria.length > 0 ? (
              <div className="space-y-4">
                {rubric.criteria.map((criterion, index) => (
                  <div key={criterion.id || index} className="border rounded-lg p-4 bg-white">
                    <div className="flex items-center gap-2 mb-2">
                      <h5 className="font-medium text-gray-700">
                        Criteria {String(index + 1).padStart(2, "0")}
                      </h5>
                    </div>
                    <div
                      className="prose prose-sm md:prose-base max-w-none editor pointer-events-none"
                      dangerouslySetInnerHTML={{ __html: criterion.content || "<p>No content available</p>" }}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <>
                {rubric.instructions && (
                  <div
                    className="text-sm text-gray-600 mb-3 prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: rubric.instructions }}
                  />
                )}

                {/* Legacy format: criteria as Record */}
                {rubric.criteria && !Array.isArray(rubric.criteria) && typeof rubric.criteria === 'object' && Object.keys(rubric.criteria).length > 0 && (
                  <div className="space-y-2">
                    <h5 className="font-medium text-gray-700">Criteria:</h5>
                    {Object.entries(rubric.criteria).map(([key, criterion]) => (
                      <div
                        key={key}
                        className="flex justify-between items-start text-sm"
                      >
                        <span className="font-medium text-gray-600 capitalize">
                          {key}:
                        </span>
                        <div className="text-right">
                          <span className="text-gray-800">
                            {criterion.criteria}
                          </span>
                          <div className="text-xs text-gray-500">
                            Max Points: {criterion.maxPoints}
                          </div>
                        </div>
                      </div>
                    ))}
                    {rubric.totalPoints && (
                      <div className="pt-2 border-t border-gray-200">
                        <span className="font-medium text-gray-700">
                          Total Points: {rubric.totalPoints}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {showRubrics && !rubric && (
        <div className="mt-4">
          <a
            href="#"
            className="text-blue-600 underline text-xs font-medium font-poppins hover:text-blue-800"
          >
            See Rubrics
          </a>
        </div>
      )}
    </div>
  );
}
