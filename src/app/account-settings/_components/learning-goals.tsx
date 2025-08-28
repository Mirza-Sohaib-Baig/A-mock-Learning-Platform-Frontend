"use client";

import { cn } from "@/lib/utils";
import { Book, CircleDot, Flame } from "lucide-react";
import { useState } from "react";

type Goal = "casual" | "regular" | "intense";

export function LearningGoals() {
  const [selectedGoal, setSelectedGoal] = useState<Goal>("casual");

  const handleGoalSelect = (goal: Goal) => {
    setSelectedGoal(goal);
  };

  return (
    <div className="grid grid-cols-3 mt-3 gap-4">
      <div
        onClick={() => handleGoalSelect("casual")}
        className={cn(
          "bg-gradient-faded p-4 rounded-lg flex flex-col items-center justify-center cursor-pointer",
          {
            "bg-gradient text-white": selectedGoal === "casual",
          }
        )}
      >
        <Book />
        <p>Casual</p>
        <small
          className={cn({ "text-muted-foreground": selectedGoal !== "casual" })}
        >
          3h
        </small>
      </div>
      <div
        onClick={() => handleGoalSelect("regular")}
        className={cn(
          "bg-gradient-faded p-4 rounded-lg flex flex-col items-center justify-center cursor-pointer",
          {
            "bg-gradient text-white": selectedGoal === "regular",
          }
        )}
      >
        <CircleDot />
        <p>Regular</p>
        <small
          className={cn({
            "text-muted-foreground": selectedGoal !== "regular",
          })}
        >
          7h
        </small>
      </div>
      <div
        onClick={() => handleGoalSelect("intense")}
        className={cn(
          "bg-gradient-faded p-4 rounded-lg flex flex-col items-center justify-center cursor-pointer",
          {
            "bg-gradient text-white": selectedGoal === "intense",
          }
        )}
      >
        <Flame />
        <p>Intense</p>
        <small
          className={cn({
            "text-muted-foreground": selectedGoal !== "intense",
          })}
        >
          10h
        </small>
      </div>
    </div>
  );
}
