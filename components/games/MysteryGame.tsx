"use client";
import { useMemo, useState } from "react";
import {
  Check as CheckIcon,
  FileSearch,
  Footprints,
  X as XIcon,
} from "lucide-react";
import { mysteryStory } from "@/data/mysteryStory";
import { useSound } from "@/hooks/useSound";
import { useGameMusic } from "@/hooks/useGameMusic";
import { GameFrame, Result } from "./GameFrame";
import { ProgressBar } from "@/components/shared/ProgressBar";
/* seed deliberately reshuffles answer options for each new question/session. */
/* eslint-disable react-hooks/exhaustive-deps */
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

const mysteryVerbForms = [
  "was preparing",
  "were going",
  "was prepare",
  "prepared",
  "went",
  "was editing",
  "was carrying",
  "was edited",
  "edited",
  "carried",
  "was waiting",
  "was hearing",
  "was waited",
  "waited",
  "heard",
  "was falling",
  "was opening",
  "was fell",
  "opened",
  "fell",
  "was checking",
  "was noticing",
  "was checked",
  "checked",
  "noticed",
  "was pushing",
  "were flashing",
  "was pushed",
  "pushed",
  "flashed",
  "was recording",
  "was failing",
  "was recorded",
  "recorded",
  "failed",
  "was looking",
  "was finding",
  "was looked",
  "looked",
  "found",
  "was following",
  "was discovering",
  "was followed",
  "followed",
  "discovered",
  "was dripping",
  "was moving",
  "was moved",
  "moved",
  "dripped",
] as const;

const verbFormPattern = new RegExp(
  `(${[...mysteryVerbForms]
    .sort((a, b) => b.length - a.length)
    .map((form) => form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|")})`,
  "gi",
);
function VerbFormAnswer({ text }: { text: string }) {
  const forms = text.match(verbFormPattern) ?? [];
  return (
    <span className="answer-forms">
      <strong>{forms[0] ?? "—"};</strong>
      <strong>{forms[1] ?? "—"}</strong>
    </span>
  );
}

export function MysteryGame() {
  const [phase, setPhase] = useState<"playing" | "done" | "over">("playing"),
    [n, setN] = useState(0),
    [errors, setErrors] = useState(0),
    [clues, setClues] = useState<string[]>([]),
    [feedback, setFeedback] = useState<{
      value: string;
      ok: boolean;
    } | null>(null);
  const [seed, setSeed] = useState(0),
    snd = useSound();
  useGameMusic("mystery", phase === "playing");
  const opts = useMemo(
    () => shuffle(mysteryStory[n]?.options || []),
    [n, seed],
  );
  const start = () => {
    setN(0);
    setErrors(0);
    setClues([]);
    setFeedback(null);
    setSeed((x) => x + 1);
    setPhase("playing");
    snd.play("gameStart");
  };
  const answer = (v: string) => {
    if (feedback) return;
    const q = mysteryStory[n],
      ok = v === q.answer,
      ne = errors + (ok ? 0 : 1);
    if (ok) {
      setClues((c) => [...c, q.clue]);
      snd.play("correct");
    } else {
      setErrors(ne);
      snd.play("wrong");
    }
    setFeedback({ value: v, ok });
    setTimeout(() => {
      if (ne >= 5) {
        setPhase("over");
        snd.play("gameOver");
      } else if (n === 9) {
        setPhase("done");
        snd.play("levelComplete");
        try {
          localStorage.setItem("mysterySolved", "true");
          localStorage.setItem(
            "mysteryBestCorrect",
            String(
              Math.max(
                clues.length + (ok ? 1 : 0),
                Number(localStorage.getItem("mysteryBestCorrect") || 0),
              ),
            ),
          );
        } catch {}
      } else {
        setN((x) => x + 1);
        setSeed((x) => x + 1);
        setFeedback(null);
      }
    }, 1000);
  };
  return (
    <GameFrame
      theme="cyan"
      title="PAST SIMPLE vs PAST CONTINUOUS"
      subtitle="MYSTERY STORY · THE MISSING CAMERA"
      image="/assets/mystery-background.png"
      active={phase === "playing"}
    >
      {phase === "playing" && (
        <div className="mystery-scene">
          <aside className="case-file">
            <FileSearch />
            <h2>HOW TO PLAY</h2>
            <p>
              Read the mission and choose the correct full sentence. Each
              correct answer unlocks a new clue.
            </p>
            <p>
              <b>Past Continuous</b> = an action in progress in the past.
            </p>
            <p>
              <em>Past Simple</em> = a completed action that interrupted it.
            </p>
            <span>Mistakes: {errors} / 5</span>
          </aside>
          <section className="mystery-main">
            <ProgressBar current={n} color="cyan" />
            <div className="mission">
              <label>MISSION {n + 1}</label>
              <h2>{mysteryStory[n].prompt}</h2>
            </div>
            <div className="answers">
              {opts.map((o) => (
                <button onClick={() => answer(o)} key={o}>
                  <VerbFormAnswer text={o} />
                  {feedback?.value === o && (
                    <span
                      className={`choice-feedback ${feedback.ok ? "correct" : "incorrect"}`}
                      aria-label={feedback.ok ? "Correct" : "Incorrect"}
                    >
                      {feedback.ok ? <CheckIcon /> : <XIcon />}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </section>
          <aside className="evidence">
            <h2>EVIDENCE BOARD</h2>
            {clues.map((c, i) => (
              <div key={c}>
                <Footprints />
                <span>
                  #{i + 1} {c}
                </span>
              </div>
            ))}
            {!clues.length && <p>Answer correctly to reveal evidence.</p>}
          </aside>
        </div>
      )}
      {phase === "over" && (
        <Result title="Game over" onAgain={start}>
          <p>
            The investigation has reached a dead end. Try the story again and
            unlock more clues.
          </p>
          <p>Clues unlocked: {clues.length}/10</p>
        </Result>
      )}
      {phase === "done" && (
        <Result title="CASE SOLVED" onAgain={start}>
          <p>
            “The camera was not stolen. Mr Cole moved it to the basement
            storeroom to protect it from the leak.”
          </p>
          <p>
            {clues.length} correct · {errors} mistakes · {clues.length} clues
          </p>
          <ul>
            {clues.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </Result>
      )}
    </GameFrame>
  );
}
