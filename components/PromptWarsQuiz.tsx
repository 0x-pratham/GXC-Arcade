"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Trophy,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { deductGameCredit, getGameLockState, submitScore } from "@/lib/actions";

const PROMPTWARS_GAME_ID = "a3f7c9e2-6b41-4d85-9a20-7c1f5e8b2d64";

const QUESTIONS = [
  { difficulty: "Easy", question: "What is vibe coding?", options: ["Writing every line of code manually", "Describing what you want in plain language and using AI to help create it", "Only copying code from GitHub", "Building apps without testing"], answer: 1, explanation: "Vibe coding means describing your goal in natural language, letting AI generate code, then reviewing, running and refining the result." },
  { difficulty: "Easy", question: "In the workshop analogy, who is the director and who is the camera crew?", options: ["AI is the director and you are the camera crew", "The browser is the director and Git is the camera crew", "You are the director and AI is the camera crew", "Gemini is the director and the user has no control"], answer: 2, explanation: "You decide what the product should become. AI helps execute your direction, just like a camera crew follows a director." },
  { difficulty: "Easy", question: "Which sequence best describes the vibe coding loop?", options: ["Prompt → Idea → Refine → Run → AI code", "Idea → Prompt → AI code → Run → Refine", "Run → Idea → Publish → Prompt → Delete", "AI code → Publish → Idea → Run → Stop"], answer: 1, explanation: "Start with an idea, describe it in a prompt, review the AI-generated code, run it, and refine it in small steps." },
  { difficulty: "Easy", question: "Why does the workshop recommend using small prompts?", options: ["Small prompts make the AI ignore constraints", "Small prompts remove the need to test", "Small prompts make every answer correct", "Small prompts make changes easier to understand and refine"], answer: 3, explanation: "Small, focused prompts make it easier to review changes and guide the AI without losing control of the project." },
  { difficulty: "Easy", question: "Which set contains all five parts of the prompt formula?", options: ["Role, Goal, Context, Constraints, Format", "Name, Password, Server, Port, Format", "Idea, Code, Push, Merge, Deploy", "Role, Budget, Colour, Speed, Launch"], answer: 0, explanation: "The five-part formula is Role, Goal, Context, Constraints and Format." },
  { difficulty: "Easy", question: "An AI tool says its code is 100% bug-free. What does that prove?", options: ["The code is perfect", "The AI tested every possible case", "Nothing; you still need to run and test it", "The code is automatically secure"], answer: 2, explanation: "AI can sound confident and still be wrong. Running the code and testing it is essential." },
  { difficulty: "Easy", question: "What should you do before presenting AI-generated code?", options: ["Trust the AI's confidence", "Read the code, run it and test the important features", "Delete the comments and publish immediately", "Assume the browser will fix errors"], answer: 1, explanation: "The workshop says to read the code, ask for explanations when needed, and test the result before presenting it." },
  { difficulty: "Easy", question: "What does DNS do when you visit a website?", options: ["Encrypts every file on your device", "Creates a Git branch", "Stores your browser passwords", "Translates a domain name into an IP address"], answer: 3, explanation: "DNS helps translate a human-readable domain name into the IP address used to reach a server." },
  { difficulty: "Easy", question: "What does HTTPS mainly provide for a connection?", options: ["Encryption while data travels between browser and website", "A guarantee that the website owner is honest", "A guarantee that every download is safe", "Protection from every type of phishing"], answer: 0, explanation: "HTTPS encrypts the connection, but it does not prove that the website itself is trustworthy." },
  { difficulty: "Easy", question: "Which website address should make you most cautious?", options: ["The exact official domain you typed yourself", "A bookmarked official website", "A lookalike domain with extra or misspelled characters", "A domain verified through the organisation's official website"], answer: 2, explanation: "Phishing sites often use lookalike domains or small spelling changes to impersonate trusted websites." },
  { difficulty: "Easy", question: "Which port is commonly associated with HTTPS?", options: ["21", "443", "25", "22"], answer: 1, explanation: "HTTPS commonly uses port 443. HTTP commonly uses port 80." },
  { difficulty: "Easy", question: "Which password is the strongest choice?", options: ["password123", "ved2006", "qwerty!@#", "A long, unique passphrase that is not reused"], answer: 3, explanation: "A long, unique passphrase is harder to guess. Avoid reused or predictable passwords and enable 2FA." },
  { difficulty: "Easy", question: "What is the difference between Git and GitHub?", options: ["Git is version control software; GitHub hosts and shares Git repositories online", "Git is a website; GitHub is a programming language", "They are exactly the same product", "GitHub replaces the need for commits"], answer: 0, explanation: "Git tracks changes locally. GitHub is an online platform where Git repositories can be hosted and shared." },
  { difficulty: "Easy", question: "What does the git add command do?", options: ["Uploads the project to a website", "Deletes the previous commit", "Stages selected changes for the next commit", "Creates a new GitHub account"], answer: 2, explanation: "git add stages a snapshot of selected changes. You then save that staged snapshot with git commit." },
  { difficulty: "Moderate", question: "You run git add file.txt, edit the file again, and then run git commit. Which version is included in that commit?", options: ["The latest edit, automatically", "The version that was staged when you ran git add", "Both versions as separate commits", "Neither version"], answer: 1, explanation: "git add stages the version at that moment. Edits made afterward remain unstaged until you run git add again." },
  { difficulty: "Moderate", question: "Why should a developer create a feature branch?", options: ["To permanently replace the main branch", "To hide all commits from teammates", "To automatically deploy unfinished code", "To work on a change separately while keeping the main branch stable"], answer: 3, explanation: "A branch is a safe place to experiment. Once the feature is ready and reviewed, it can be merged into the main branch." },
  { difficulty: "Moderate", question: "Two teammates edit the same line and Git reports a merge conflict. What should they do?", options: ["Delete the entire repository", "Keep every conflict marker in the final file", "Review both changes, choose or combine the correct content, remove markers and commit the resolution", "Rename the main branch and ignore the conflict"], answer: 2, explanation: "Resolve the conflict by deciding which changes to keep or combine, remove the conflict markers, then commit the resolved file." },
  { difficulty: "Moderate", question: "You accidentally push an API key to GitHub and delete it in the next commit. What should you do?", options: ["Treat the key as exposed, revoke or rotate it, and remove the secret from the repository history where appropriate", "Do nothing because the latest file no longer shows it", "Wait 24 hours and the key becomes safe", "Make the repository public so the key is easier to find"], answer: 0, explanation: "Deleting a secret in a later commit does not erase it from Git history. Treat it as compromised and rotate it immediately." },
  { difficulty: "Moderate", question: "You have two minutes to pitch your hackathon project. What should you show first?", options: ["A long list of technologies", "The problem you solve and a working demo", "A team photograph", "A detailed walkthrough of every source file"], answer: 1, explanation: "The workshop says judges remember a clear problem and something that works. Show the problem and live demo before deep technical details." },
  { difficulty: "Moderate", question: "Your hackathon team has limited time. Which plan best follows the workshop's advice?", options: ["Build ten features at once and skip testing", "Polish slides before choosing a problem", "Start coding without agreeing on the goal", "Choose one real problem, assign roles, build the core MVP, test it and prepare a short pitch"], answer: 3, explanation: "A focused MVP with a working demo is stronger than many unfinished features. Plan roles, build the core feature, polish and pitch." },
  { difficulty: "Hard", question: "Your AI-generated app crashes during rehearsal, and you discover an API key was committed to GitHub. The demo is soon. What is the safest response?", options: ["Ask the AI to claim the app is fixed and keep using the exposed key", "Delete the key from the latest file, skip testing and present every planned feature", "Revoke and replace the exposed key, test and fix the core demo flow, then present only what works", "Make the repository private and assume the old key is safe"], answer: 2, explanation: "A leaked key must be treated as compromised, even if deleted later. You own the generated code, so verify it and prioritise a small working demo." },
] as const;

function shuffleQuestions() {
  const shuffled = [...QUESTIONS];

  // Fisher-Yates shuffle: each play gets a fresh question order.
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

export default function PromptWarsQuiz() {
  const [questionOrder, setQuestionOrder] = useState(() => shuffleQuestions());
  const [isStarting, setIsStarting] = useState(true);
  const [hasRestored, setHasRestored] = useState(false);
  const [activeUserId, setActiveUserId] = useState<string | null>(null);
  const [creditError, setCreditError] = useState("");
  const chargedAttemptRef = useRef<number | null>(null);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const [attemptId, setAttemptId] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(10);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function restoreProgress() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (cancelled) return;

        if (!user) {
          setCreditError("Please log in before playing.");
          setIsStarting(false);
          setHasRestored(true);
          return;
        }

        setActiveUserId(user.id);
        const storageKey = `gxc-promptwars-quiz-progress:${user.id}`;
        const raw = window.localStorage.getItem(storageKey);

        let restoredActiveAttempt = false;
        if (raw) {
          try {
            const saved = JSON.parse(raw);
            const validOrder = Array.isArray(saved.questionOrder)
              && saved.questionOrder.length === QUESTIONS.length
              && saved.questionOrder.every((index: unknown) =>
                Number.isInteger(index) && Number(index) >= 0 && Number(index) < QUESTIONS.length
              )
              && new Set(saved.questionOrder).size === QUESTIONS.length;

            if (saved.version === 1 && validOrder && saved.creditCharged === true) {
              restoredActiveAttempt = true;
              setQuestionOrder(saved.questionOrder.map((index: number) => QUESTIONS[index]));
              setCurrent(Math.min(Math.max(Number(saved.current) || 0, 0), QUESTIONS.length - 1));
              setSelected(saved.selected === null || Number.isInteger(saved.selected) ? saved.selected : null);
              setScore(Math.max(0, Math.min(Number(saved.score) || 0, QUESTIONS.length)));
              setFinished(saved.finished === true);
              setTimedOut(saved.timedOut === true);
              setRemainingSeconds(Math.max(0, Math.min(Number(saved.remainingSeconds) || 0, 20)));
              setSaved(saved.saved === true);
              setSaveMessage(typeof saved.saveMessage === "string" ? saved.saveMessage : "");
              setAttemptId(Math.max(0, Number(saved.attemptId) || 0));
              chargedAttemptRef.current = Math.max(0, Number(saved.attemptId) || 0);
            }
          } catch (parseError) {
            console.warn("Could not restore saved PromptWars quiz progress:", parseError);
          }
        }

        // A saved, unfinished attempt began before any later lock and may
        // continue. Without one, a locked game cannot begin a fresh attempt.
        if (!restoredActiveAttempt) {
          const lockState = await getGameLockState(PROMPTWARS_GAME_ID);
          if (lockState.locked && !cancelled) {
            setCreditError(lockState.message || "GXC × PromptWars is temporarily locked by an admin.");
          }
        }
      } catch (restoreError) {
        console.error("Could not check PromptWars quiz progress:", restoreError);
      } finally {
        if (!cancelled) setHasRestored(true);
      }
    }

    restoreProgress();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hasRestored || !activeUserId || creditError) return;

    const storageKey = `gxc-promptwars-quiz-progress:${activeUserId}`;
    const order = questionOrder.map((item) =>
      QUESTIONS.findIndex((candidate) => candidate.question === item.question)
    );

    try {
      window.localStorage.setItem(storageKey, JSON.stringify({
        version: 1,
        questionOrder: order,
        current,
        selected,
        score,
        finished,
        timedOut,
        remainingSeconds,
        saved,
        saveMessage,
        attemptId,
        creditCharged: chargedAttemptRef.current === attemptId,
      }));
    } catch (storageError) {
      console.warn("Could not save PromptWars quiz progress locally:", storageError);
    }
  }, [hasRestored, activeUserId, questionOrder, current, selected, score, finished, timedOut, remainingSeconds, saved, saveMessage, attemptId, creditError]);

  useEffect(() => {
    // Charge once per quiz attempt, including Play Again. The ref prevents
    // React Strict Mode's development effect replay from charging twice.
    if (!hasRestored) return;
    if (chargedAttemptRef.current === attemptId) {
      setIsStarting(false);
      return;
    }
    chargedAttemptRef.current = attemptId;
    let cancelled = false;

    async function startAttempt() {
      setIsStarting(true);
      setCreditError("");

      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          throw new Error("Please log in before playing.");
        }

        const lockState = await getGameLockState(PROMPTWARS_GAME_ID);
        if (lockState.locked) {
          throw new Error(lockState.message || "GXC × PromptWars is temporarily locked by an admin.");
        }

        const result = await deductGameCredit(user.id, PROMPTWARS_GAME_ID);
        if (!result.success) {
          throw new Error(
            result.message || "You don't have enough credits to play."
          );
        }

        if (!cancelled) setIsStarting(false);
      } catch (error) {
        if (!cancelled) {
          setCreditError(
            error instanceof Error
              ? error.message
              : "Couldn't deduct a game credit. Please try again."
          );
          setIsStarting(false);
        }
      }
    }

    startAttempt();
    return () => {
      cancelled = true;
    };
  }, [attemptId, hasRestored]);

  const question = questionOrder[current];
  const progress = ((current + 1) / QUESTIONS.length) * 100;
  const accuracy = Math.round((score / QUESTIONS.length) * 100);
  const timeLimit = question.difficulty === "Easy" ? 10 : question.difficulty === "Moderate" ? 15 : 20;

  useEffect(() => {
    if (isStarting || creditError || finished || selected !== null) return;
    setRemainingSeconds(timeLimit);
    setTimedOut(false);
    const timer = window.setInterval(() => {
      setRemainingSeconds((previous) => Math.max(0, previous - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [current, finished, selected, attemptId, timeLimit, isStarting, creditError]);

  useEffect(() => {
    if (remainingSeconds === 0 && selected === null && !finished) {
      setTimedOut(true);
      setSelected(-1);
    }
  }, [remainingSeconds, selected, finished]);

  function handleAnswer(index: number) {
    if (selected !== null) return;

    setSelected(index);

    if (index === question.answer) {
      setScore((previous) => previous + 1);
    }
  }

  async function nextQuestion() {
    if (current !== QUESTIONS.length - 1) {
      const nextIndex = current + 1;
      const nextQuestion = questionOrder[nextIndex];
      const nextTimeLimit =
        nextQuestion.difficulty === "Easy"
          ? 10
          : nextQuestion.difficulty === "Moderate"
            ? 15
            : 20;

      // Reset the timer before rendering the next unanswered question.
      // Otherwise the timeout effect can see the previous question's 0s
      // while selected is null and immediately time out the new question.
      setCurrent(nextIndex);
      setSelected(null);
      setTimedOut(false);
      setRemainingSeconds(nextTimeLimit);
      return;
    }

    // Calculate the final score without relying on asynchronous state updates.
    const finalScore =
      score + (selected === question.answer ? 1 : 0);

    setScore(finalScore);
    setFinished(true);
    setSaving(true);
    setSaveMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setSaveMessage("Log in to save your score to the leaderboard.");
        return;
      }

      await submitScore(PROMPTWARS_GAME_ID, user.id, finalScore);

      setSaved(true);
      setSaveMessage("Your score has been saved to GXC × PromptWars!");
    } catch (error) {
      console.error("PromptWars quiz score submission failed:", error);
      setSaveMessage(
        "We couldn't save your score. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  function restartQuiz() {
    setQuestionOrder(shuffleQuestions());
    chargedAttemptRef.current = null;
    setIsStarting(true);
    setCreditError("");
    setCurrent(0);
    setSelected(null);
    setTimedOut(false);
    setRemainingSeconds(10);
    setScore(0);
    setFinished(false);
    setSaving(false);
    setSaveMessage("");
    setSaved(false);
    setAttemptId((previous) => previous + 1);
  }

  return (
    <section className="mx-auto w-full max-w-3xl">
      <div className="mb-8 text-center">
        <span className="text-sm font-bold uppercase tracking-[0.3em] text-[#5f2396]">
          GXC Arcade
        </span>

        <h1 className="mt-3 text-4xl font-black tracking-tight text-[#220849] md:text-5xl">
          GXC × PromptWars
        </h1>

        <p className="mt-3 text-[#220849]/60">
          Test your today’s workshop knowledge. Prove your skills.
        </p>
      </div>

      {isStarting ? (
        <div className="rounded-3xl border border-[#c7a6f3]/40 bg-white p-10 text-center shadow-xl">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#e2d4f8] border-t-[#5f2396]" />
          <p className="mt-4 font-semibold text-[#5f2396]">Checking credits and starting your game...</p>
        </div>
      ) : creditError ? (
        <div className="rounded-3xl border border-red-200 bg-white p-8 text-center shadow-xl">
          <h2 className="text-2xl font-black text-[#220849]">Unable to start game</h2>
          <p role="alert" className="mt-3 text-red-700">{creditError}</p>
          <p className="mt-2 text-sm text-[#220849]/60">One credit is required for each play. No quiz questions have been started.</p>
          <button
            onClick={restartQuiz}
            className="mt-6 rounded-xl bg-[#5f2396] px-6 py-3 font-bold text-white transition hover:bg-[#220849]"
          >
            Try Again
          </button>
        </div>
      ) : finished ? (
        <motion.div
          key={`result-${attemptId}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-[#c7a6f3]/40 bg-white p-8 text-center shadow-xl md:p-12"
        >
          <Trophy className="mx-auto h-16 w-16 text-[#5f2396]" />

          <h2 className="mt-5 text-3xl font-black text-[#220849]">
            {accuracy >= 80
              ? "PromptWars Champion!"
              : accuracy >= 50
                ? "Good Effort!"
                : "Keep Learning!"}
          </h2>

          <p className="mt-3 text-[#220849]/60">
            You completed the GXC × PromptWars.
          </p>

          <div className="my-8 rounded-2xl bg-[#f4effc] p-6">
            <p className="text-sm font-bold uppercase tracking-widest text-[#5f2396]">
              Final Score
            </p>

            <p className="mt-2 text-5xl font-black text-[#220849]">
              {score}/{QUESTIONS.length}
            </p>

            <p className="mt-2 font-semibold text-[#5f2396]">
              {accuracy}% accuracy
            </p>
          </div>

          <p
            role="status"
            className={`mb-5 text-sm font-semibold ${
              saved ? "text-green-700" : "text-[#5f2396]"
            }`}
          >
            {saving ? "Saving your score..." : saveMessage}
          </p>

          {!saving && !saved && saveMessage.includes("couldn't") && (
            <button
              onClick={() => {
                setFinished(false);
                setSelected(QUESTIONS.length - 1);
                setCurrent(QUESTIONS.length - 1);
              }}
              className="mb-4 mr-3 rounded-xl border border-[#5f2396] px-5 py-3 font-bold text-[#5f2396]"
            >
              Return to final question
            </button>
          )}

          <button
            onClick={restartQuiz}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5f2396] px-6 py-4 font-bold text-white transition hover:bg-[#220849] disabled:opacity-50"
          >
            <RotateCcw size={18} />
            Play Again
          </button>
        </motion.div>
      ) : (
        <motion.div
          key={`${attemptId}-${current}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-[#c7a6f3]/40 bg-white p-6 shadow-xl md:p-10"
        >
          <div className="mb-6 flex items-center justify-between gap-4">
            <span className="text-sm font-bold text-[#5f2396]">
              QUESTION {current + 1} / {QUESTIONS.length}
            </span>

            <span
              className={`rounded-full px-4 py-2 text-xs font-black uppercase ${
                question.difficulty === "Easy"
                  ? "bg-green-100 text-green-700"
                  : question.difficulty === "Moderate"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-red-100 text-red-700"
              }`}
            >
              {question.difficulty}
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-[#f4effc]">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#5f2396] to-[#c7a6f3]"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          <div className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-[#f4effc] px-4 py-3">
            <span className="text-sm font-bold text-[#5f2396]">Time remaining</span>
            <span role="timer" aria-live="polite" className={`text-lg font-black tabular-nums ${remainingSeconds <= 5 ? "text-red-600" : "text-[#220849]"}`}>
              {remainingSeconds}s / {timeLimit}s
            </span>
          </div>

          <h2 className="mb-8 mt-8 text-xl font-bold leading-relaxed text-[#220849] md:text-2xl">
            {question.question}
          </h2>

          <div className="space-y-3">
            {question.options.map((option, index) => {
              const isSelected = selected === index;
              const isCorrect = index === question.answer;

              let optionStyle =
                "border-[#c7a6f3]/40 bg-white hover:border-[#5f2396] hover:bg-[#f4effc]";

              if (selected !== null && isCorrect) {
                optionStyle = "border-green-500 bg-green-50 text-green-800";
              } else if (isSelected && !isCorrect) {
                optionStyle = "border-red-500 bg-red-50 text-red-800";
              }

              return (
                <button
                  key={option}
                  onClick={() => handleAnswer(index)}
                  disabled={selected !== null}
                  className={`flex w-full items-center gap-4 rounded-2xl border-2 p-4 text-left font-semibold transition ${optionStyle}`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f4effc] text-sm font-black text-[#5f2396]">
                    {String.fromCharCode(65 + index)}
                  </span>

                  <span className="flex-1">{option}</span>

                  {selected !== null && selected >= 0 && isCorrect && (
                    <CheckCircle2 className="shrink-0 text-green-600" />
                  )}

                  {isSelected && !isCorrect && (
                    <XCircle className="shrink-0 text-red-600" />
                  )}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-6 rounded-2xl p-5 ${
                selected === question.answer
                  ? "bg-green-50 text-green-800"
                  : "bg-red-50 text-red-800"
              }`}
            >
              <p className="font-black">
                {timedOut ? "Time’s up!" : selected === question.answer ? "Correct! 🎉" : "Not quite!"}
              </p>

              <p className="mt-2 text-sm leading-relaxed">
                {timedOut ? "You ran out of time for this question. " : ""}{question.explanation}
              </p>
            </motion.div>
          )}

          <div className="mt-8 flex items-center justify-between gap-4">
            <p className="text-sm font-semibold text-[#220849]/60">
              Score: {score}/{current + (selected !== null ? 1 : 0)}
            </p>

            <button
              onClick={nextQuestion}
              disabled={selected === null || saving}
              className="rounded-xl bg-[#5f2396] px-6 py-3 font-bold text-white transition hover:bg-[#220849] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {current === QUESTIONS.length - 1
                ? "See Results"
                : "Next Question →"}
            </button>
          </div>
        </motion.div>
      )}
    </section>
  );
}