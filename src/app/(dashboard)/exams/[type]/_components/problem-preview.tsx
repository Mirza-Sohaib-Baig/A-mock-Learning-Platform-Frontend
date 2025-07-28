import { RichEditor, RichEditorProvider } from "@/components/ui/rich-editor";

interface ProblemPreviewProps {
  content?: string;
  showRubrics?: boolean;
}

export function ProblemPreview({
  content = `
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
  `,
  showRubrics = true,
}: ProblemPreviewProps) {
  return (
    <div className="w-full max-w-4xl px-2 md:px-0">
      <RichEditorProvider immediatelyRender>
        <RichEditor
          value={content}
          readonly={true}
          className="prose-sm md:prose-base p-4"
        />
      </RichEditorProvider>

      {showRubrics && (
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
