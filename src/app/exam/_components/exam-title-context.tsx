"use client";

import { createContext, ReactNode, useContext, useState } from "react";

interface ExamTitleContextType {
  examTitle: string | null;
  setExamTitle: (title: string | null) => void;
}

const ExamTitleContext = createContext<ExamTitleContextType | undefined>(
  undefined
);

export function ExamTitleProvider({ children }: { children: ReactNode }) {
  const [examTitle, setExamTitle] = useState<string | null>(null);

  return (
    <ExamTitleContext.Provider value={{ examTitle, setExamTitle }}>
      {children}
    </ExamTitleContext.Provider>
  );
}

export function useExamTitle() {
  const context = useContext(ExamTitleContext);
  if (context === undefined) {
    throw new Error("useExamTitle must be used within an ExamTitleProvider");
  }
  return context;
}
