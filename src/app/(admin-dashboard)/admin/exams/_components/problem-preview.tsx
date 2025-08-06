import { RichEditor, RichEditorProvider } from "@/components/ui/rich-editor";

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
  };
  rubric?: {
    title?: string;
    instructions?: string;
    criteria?: Record<string, { maxPoints: number; criteria: string }>;
    totalPoints?: number;
  };
}

export function ProblemPreview({
  content,
  showRubrics = true,
  problem,
  rubric,
}: ProblemPreviewProps) {
  // Generate content from problem data if available
  const problemContent = problem
    ? `
    <h1>${problem.title || "Assessment Problem"}</h1>

    <h2>Problem Description:</h2>
    ${problem.description || "<p>No description available</p>"}
  `
    : content ||
      `
    <h1>Problem Title: Build a Functional Tic Tac Toe Game Engine</h1>

    <h2>Problem Description:</h2>
    <p>You are tasked with implementing the core game logic for a classic 3x3 Tic Tac Toe game. This will be part of a larger learning module on game development or algorithmic thinking.Your goal is to build a game engine that allows two players to play against each other in turns, detects winning conditions, and prevents invalid moves.</p>
    <p>You must write a program with the following features:</p>

    <h2>Functional Requirements:</h2>
    <p>Initialize an empty 3x3 board.<br>
    Alternate between Player X and Player O.<br>
    Accept input as a coordinate pair (row, column) for moves.<br>
    Validate moves:<br>
    • Reject moves to already occupied cells.<br>
    • Reject out-of-bound moves.<br>
    Display the current state of the board after each move.<br>
    Detect and declare:<br>
    • A winner if a player aligns three of their marks (horizontal, vertical, or diagonal).<br>
    • A draw if all cells are filled with no winner.</p>

    <h2>Input Format:</h2>
    <p>The game accepts a pair of integers for each turn:<br>
    Example:<br>
    Enter your move (row and column): 1 2<br>
    (Meaning row 1, column 2)<br>
    The first player is always X.</p>

    <h2>Output Format:</h2>
    <p>A board printed after every valid move.<br>
    A message printed when a player wins or the game ends in a draw.<br>
    Example:<br>
    Player X wins!<br>
    or<br>
    Game is a draw.</p>
  `;
  return (
    <div className="w-full max-w-4xl px-2 md:px-0">
      {/* Problem Section */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">
          Problem Details
        </h3>
        <RichEditorProvider immediatelyRender>
          <RichEditor
            defaultValue={
              problemContent || "<p>No problem content available</p>"
            }
            readonly={true}
            className="prose-sm md:prose-base editor"
          />
        </RichEditorProvider>
      </div>

      {/* Rubric Section */}
      {rubric && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">
            Rubric Details
          </h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-medium text-gray-700 mb-2">{rubric.title}</h4>
            <div
              className="text-sm text-gray-600 mb-3 prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: rubric.instructions || "" }}
            />

            {rubric.criteria && Object.keys(rubric.criteria).length > 0 && (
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
                <div className="pt-2 border-t border-gray-200">
                  <span className="font-medium text-gray-700">
                    Total Points: {rubric.totalPoints}
                  </span>
                </div>
              </div>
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
