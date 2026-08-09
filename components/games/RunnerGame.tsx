"use client";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Check as CheckIcon, Gauge, Info, X as XIcon } from "lucide-react";
import { grammarRunnerQuestions } from "@/data/grammarRunnerQuestions";
import { sampleQuestions, updateSpeed } from "@/lib/gameLogic";
import { useSound } from "@/hooks/useSound";
import { useGameMusic } from "@/hooks/useGameMusic";
import { GameFrame, Result } from "./GameFrame";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { withBasePath } from "@/lib/basePath";

export function RunnerGame() {
  const [phase, setPhase] = useState<"playing" | "done">("playing"),
    [qs, setQs] = useState(() => sampleQuestions(grammarRunnerQuestions, 10)),
    [n, setN] = useState(0),
    [correct, setCorrect] = useState(0),
    [speed, setSpeed] = useState(1),
    [max, setMax] = useState(1),
    [runnerLane, setRunnerLane] = useState<"left" | "center" | "right">(
      "center",
    ),
    [feedback, setFeedback] = useState<{
      value: string;
      ok: boolean;
    } | null>(null);
  const snd = useSound(),
    timerSeconds = 13 - speed;
  useGameMusic("runner", phase === "playing");
  const start = () => {
    setQs(sampleQuestions(grammarRunnerQuestions, 10));
    setN(0);
    setCorrect(0);
    setSpeed(1);
    setMax(1);
    setRunnerLane("center");
    setFeedback(null);
    setPhase("playing");
    snd.play("gameStart");
  };
  const answer = useCallback(
    (value: string) => {
      if (phase !== "playing" || feedback) return;
      const ok = value === qs[n].correctAnswer,
        nextSpeed = updateSpeed(speed, ok);
      setRunnerLane(qs[n].options.indexOf(value) === 0 ? "left" : "right");
      if (ok) setCorrect((value) => value + 1);
      setSpeed(nextSpeed);
      setMax((value) => Math.max(value, nextSpeed));
      setFeedback({ value, ok });
      snd.play(ok ? "correct" : "wrong");
      setTimeout(() => {
        if (n === 9) {
          setPhase("done");
          snd.play("levelComplete");
          try {
            localStorage.setItem(
              "runnerBestCorrect",
              String(
                Math.max(
                  correct + (ok ? 1 : 0),
                  Number(localStorage.getItem("runnerBestCorrect") || 0),
                ),
              ),
            );
            localStorage.setItem("runnerBestFinalSpeed", String(nextSpeed));
            localStorage.setItem(
              "runnerBestMaxSpeed",
              String(Math.max(max, nextSpeed)),
            );
          } catch {}
        } else {
          setN((value) => value + 1);
          setFeedback(null);
        }
      }, 700);
    },
    [phase, feedback, qs, n, speed, correct, max, snd],
  );
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a")
        answer(qs[n]?.options[0]);
      if (event.key === "ArrowRight" || event.key.toLowerCase() === "d")
        answer(qs[n]?.options[1]);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [answer, qs, n]);
  return (
    <GameFrame
      theme="lime"
      title="PRESENT SIMPLE vs PRESENT CONTINUOUS"
      subtitle="GRAMMAR RUNNER"
      image="/assets/runner-track-v3.jpg"
      active={phase === "playing"}
    >
      {phase === "playing" && (
        <div className={`runner-scene speed-${speed}`}>
          <aside className="instructions">
            <Info />
            <h2>HOW TO PLAY</h2>
            <p>Choose the correct verb form. Use A / D or ← / →.</p>
            <p>
              <b>Present Simple</b> = habit
              <br />
              <em>Present Continuous</em> = happening now
            </p>
          </aside>
          <section className="play-area">
            <ProgressBar current={n} color="lime" />
            <div className="question">
              <span>
                {qs[n].sentence} <i>({qs[n].infinitive})</i>
              </span>
              <div
                key={`timer-${n}-${speed}`}
                className="timer"
                style={{ animationDuration: `${timerSeconds}s` }}
              />
            </div>
            <div className="lanes">
              {qs[n].options.map((option, index) => (
                <button key={option} onClick={() => answer(option)}>
                  <strong>{option}</strong>
                  <span>{index === 0 ? "← A" : "D →"}</span>
                  {feedback?.value === option && (
                    <i
                      className={`choice-feedback ${feedback.ok ? "correct" : "incorrect"}`}
                      aria-label={feedback.ok ? "Correct" : "Incorrect"}
                    >
                      {feedback.ok ? <CheckIcon /> : <XIcon />}
                    </i>
                  )}
                </button>
              ))}
            </div>
            <div
              className={`moving-runner lane-${runnerLane}`}
              aria-hidden="true"
            >
              <Image
                src={withBasePath("/assets/runner-sprite-v3.png")}
                alt=""
                width={1024}
                height={1536}
                priority
                unoptimized
              />
            </div>
          </section>
          <aside className="speed">
            <Gauge />
            <b>{speed}</b>
            <span>
              {["Slow", "Steady", "Fast", "Turbo", "Maximum"][speed - 1]}
            </span>
          </aside>
        </div>
      )}
      {phase === "done" && (
        <Result title="Level complete" onAgain={start}>
          <p className="big-stat">{correct * 10}%</p>
          <p>
            {correct} of 10 correct · Final speed {speed}/5 · Maximum {max}/5
          </p>
          <p>
            {correct === 10
              ? "Outstanding! You mastered the route."
              : correct >= 8
                ? "Great run! Your grammar is strong."
                : correct >= 6
                  ? "Good work! One more run will make it even better."
                  : "Keep practising. Try the route again."}
          </p>
        </Result>
      )}
    </GameFrame>
  );
}
