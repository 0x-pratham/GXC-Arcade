"use client";

import PromptWarsQuiz from "@/components/PromptWarsQuiz";
import GameAuthGuard from "@/components/GameAuthGuard";

export default function PromptWarsPage() {
  return (
    <GameAuthGuard gameName="GXC × PromptWars">
      <main className="min-h-screen bg-[#f4effc] px-4 py-10">
        <PromptWarsQuiz />
      </main>
    </GameAuthGuard>
  );
}
