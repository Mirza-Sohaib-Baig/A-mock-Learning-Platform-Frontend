interface ProblemPreviewProps {
  title?: string;
  description?: string;
  functionalRequirements?: string[];
  inputFormat?: string;
  outputFormat?: string;
  showRubrics?: boolean;
}

export function ProblemPreview({
  title = "Build a Functional Tic Tac Toe Game Engine",
  description = "You are tasked with implementing the core game logic for a classic 3x3 Tic Tac Toe game. This will be part of a larger learning module on game development or algorithmic thinking.Your goal is to build a game engine that allows two players to play against each other in turns, detects winning conditions, and prevents invalid moves.\nYou must write a program with the following features:",
  functionalRequirements = [
    "Initialize an empty 3x3 board.",
    "Alternate between Player X and Player O.",
    "Accept input as a coordinate pair (row, column) for moves.",
    "Validate moves:",
    "• Reject moves to already occupied cells.",
    "• Reject out-of-bound moves.",
    "Display the current state of the board after each move.",
    "Detect and declare:",
    "• A winner if a player aligns three of their marks (horizontal, vertical, or diagonal).",
    "• A draw if all cells are filled with no winner."
  ],
  inputFormat = "The game accepts a pair of integers for each turn:\n Example:\n Enter your move (row and column): 1 2\n (Meaning row 1, column 2)\nThe first player is always X.",
  outputFormat = "A board printed after every valid move.\nA message printed when a player wins or the game ends in a draw.\n Example:\n Player X wins!\n or\n Game is a draw.",
  showRubrics = true
}: ProblemPreviewProps) {
  return (
    <div className="w-full max-w-4xl">
      {/* Problem Title */}
      <h1 className="text-2xl font-bold text-black mb-6 font-inter">
        Problem Title: {title}
      </h1>
      
      {/* Problem Description */}
      <div className="mb-8">
        <h2 className="text-lg font-medium text-gray-800 mb-4 font-poppins">
          Problem Description:
        </h2>
        <p className="text-xs font-medium text-gray-600 leading-relaxed font-poppins">
          {description}
        </p>
      </div>

      {/* Functional Requirements */}
      <div className="mb-8">
        <h2 className="text-lg font-medium text-gray-800 mb-4 font-poppins">
          Functional Requirements:
        </h2>
        <div className="text-xs font-medium text-gray-600 leading-relaxed font-poppins">
          {functionalRequirements.map((requirement, index) => (
            <div key={index} className="mb-1">
              {requirement}
            </div>
          ))}
        </div>
      </div>

      {/* Input Format */}
      <div className="mb-8">
        <h2 className="text-lg font-medium text-gray-800 mb-4 font-poppins">
          Input Format:
        </h2>
        <p className="text-xs font-medium text-gray-600 leading-relaxed font-poppins whitespace-pre-line">
          {inputFormat}
        </p>
      </div>

      {/* Output Format */}
      <div className="mb-8">
        <h2 className="text-lg font-medium text-gray-800 mb-4 font-poppins">
          Output Format:
        </h2>
        <div className="text-xs font-medium text-gray-600 leading-relaxed font-poppins">
          <p className="whitespace-pre-line mb-4">{outputFormat}</p>
          {showRubrics && (
            <a 
              href="#" 
              className="text-blue-600 underline text-xs font-medium font-poppins hover:text-blue-800"
            >
              See Rubrics
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
