"use client";

import { ExamType } from "@/types/exam-type";
import { Header, HeaderTitle } from "../../_components/header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { examTabs } from "@/constants/exam-tabs";
import { DetailForm } from "./_components/detail-form";
import { Editor } from "./_components/editor";
import Preview from "./_components/preview";
import { QuestionLibrary } from "./_components/question-library";
import { use } from "react";
import { ActionButtons } from "./_components/action-buttons";
import { RichEditorProvider } from "@/components/ui/rich-editor";

const assessmentContent = `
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
  `

export default function ExamsPage({
  params,
}: {
  params: Promise<{ type: ExamType }>;
}) {
  const { type } = use(params);

  return (
    <div className="relative h-screen">
      <Header>
        <HeaderTitle>Exam</HeaderTitle>
      </Header>
      <div className="px-6 py-4">
        <Tabs defaultValue={examTabs[type][0].value}>
          <TabsList className="h-10 rounded">
            {examTabs[type].map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="text-xs rounded h-8 min-w-30 px-6"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="exam-details" className="h-full max-w-5xl">
            <DetailForm />
          </TabsContent>
          <TabsContent value="assessment" className="h-full max-w-5xl">
            <RichEditorProvider immediatelyRender>
              <Editor defaultValue={assessmentContent} />
            </RichEditorProvider>
          </TabsContent>
          <TabsContent value="questions" className="h-full max-w-5xl">
            <QuestionLibrary />
          </TabsContent>
          <TabsContent value="rubrics" className="h-full max-w-5xl">
            <RichEditorProvider immediatelyRender>
              <Editor defaultValue="<h1>Rubrics</h1>" />
            </RichEditorProvider>
          </TabsContent>
          <TabsContent value="preview-publish" className="h-full max-w-6xl">
            <Preview />
          </TabsContent>
        </Tabs>
      </div>
      <div className="px-6 py-4 bg-gray-50 sticky bottom-0 left-0 right-0">
        <ActionButtons submitLabel="Publish" />
      </div>
    </div>
  );
}
