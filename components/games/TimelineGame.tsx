"use client";
import { useMemo, useState } from "react";
import {
  Check as CheckIcon,
  Heart,
  Info,
  Move,
  Star,
  X as XIcon,
} from "lucide-react";
import { timelineQuestions } from "@/data/timelineQuestions";
import { TimelineQuestion } from "@/lib/gameTypes";
import { sampleQuestions } from "@/lib/gameLogic";
import { useSound } from "@/hooks/useSound";
import { useGameMusic } from "@/hooks/useGameMusic";
import { GameFrame, Result } from "./GameFrame";
import { ProgressBar } from "@/components/shared/ProgressBar";

type SlotName = "earlier" | "later";
type EventName = "earlier" | "later";
type EventCard = {
  id: string;
  text: string;
  event: EventName;
  tense: "simple" | "perfect";
  correct: boolean;
};

const irregular: Record<string, string> = {
  begun: "begin",
  broken: "break",
  bought: "buy",
  found: "find",
  gone: "go",
  heard: "hear",
  left: "leave",
  made: "make",
  read: "read",
  reached: "reach",
  sent: "send",
  sold: "sell",
  taken: "take",
  won: "win",
  written: "write",
  started: "start",
  submitted: "submit",
  departed: "depart",
  saved: "save",
  cooked: "cook",
  stopped: "stop",
  completed: "complete",
  booked: "book",
  tested: "test",
  closed: "close",
  appeared: "appear",
  uploaded: "upload",
  finished: "finish",
  prepared: "prepare",
  expired: "expire",
  ended: "end",
  moved: "move",
  learned: "learn",
  solved: "solve",
  blocked: "block",
  changed: "change",
  arrived: "arrive",
  damaged: "damage",
  rehearsed: "rehearse",
  approved: "approve",
  cancelled: "cancel",
  deleted: "delete",
  returned: "return",
  visited: "visit",
  fixed: "fix",
  ordered: "order",
  signed: "sign",
  removed: "remove",
  revised: "revise",
};
const infinitive = (word: string) =>
  irregular[word.toLowerCase()] ??
  (word.endsWith("ied")
    ? `${word.slice(0, -3)}y`
    : word.endsWith("ed")
      ? word.endsWith("eed")
        ? word.slice(0, -1)
        : word.slice(0, -2).endsWith("e")
          ? word.slice(0, -1)
          : word.slice(0, -2)
      : word);

const simplePast: Record<string, string> = {
  begin: "began",
  break: "broke",
  buy: "bought",
  come: "came",
  find: "found",
  go: "went",
  hear: "heard",
  leave: "left",
  lose: "lost",
  make: "made",
  meet: "met",
  read: "read",
  ring: "rang",
  sell: "sold",
  send: "sent",
  take: "took",
  wake: "woke",
  win: "won",
  write: "wrote",
};

function blankEvent(sentence: string, clause: string, alternate: string) {
  const perfectSource =
    /\bhad\s+(?:(?:already|just|never|yet|previously)\s+)?(?:been\s+)?([a-z]+)\b/i.exec(
      `${clause} ${alternate}`,
    );
  if (!perfectSource) return sentence;
  const form = perfectSource[1],
    base = infinitive(form);
  const perfectPattern = new RegExp(
    `had\\s+(?:(already|just|never|yet|previously)\\s+)?(?:been\\s+)?${form}`,
    "i",
  );
  if (perfectPattern.test(sentence))
    return sentence.replace(
      perfectPattern,
      (_, adverb: string | undefined) =>
        `${adverb ? `${adverb} ` : ""}___ (${base})`,
    );
  const pastForm = simplePast[base] ?? form;
  return sentence.replace(
    new RegExp(`\\b${pastForm}\\b`, "i"),
    `___ (${base})`,
  );
}

function promptSentence(question: TimelineQuestion) {
  const withEarlierBlank = blankEvent(
    question.finalSentence,
    question.earlier,
    question.earlierWrong,
  );
  return blankEvent(withEarlierBlank, question.later, question.laterWrong);
}

export function TimelineGame() {
  const [phase, setPhase] = useState<"playing" | "done" | "over">("playing"),
    [qs, setQs] = useState(() => sampleQuestions(timelineQuestions, 10)),
    [n, setN] = useState(0),
    [lives, setLives] = useState(3),
    [score, setScore] = useState(0),
    [slots, setSlots] = useState<Partial<Record<SlotName, EventCard>>>({}),
    [selected, setSelected] = useState<EventCard | null>(null),
    [feedback, setFeedback] = useState<Record<SlotName, boolean> | null>(null);
  const snd = useSound(),
    question = qs[n];
  useGameMusic("timeline", phase === "playing");
  const cards = useMemo<EventCard[]>(() => {
    const items: EventCard[] = [
      {
        id: `${question.id}-ec`,
        text: question.earlier,
        event: "earlier",
        tense: "perfect",
        correct: true,
      },
      {
        id: `${question.id}-ew`,
        text: question.earlierWrong,
        event: "earlier",
        tense: "simple",
        correct: false,
      },
      {
        id: `${question.id}-lc`,
        text: question.later,
        event: "later",
        tense: "simple",
        correct: true,
      },
      {
        id: `${question.id}-lw`,
        text: question.laterWrong,
        event: "later",
        tense: "perfect",
        correct: false,
      },
    ];
    return items;
  }, [question]);
  const columns = [
    cards.filter((card) => card.tense === "perfect"),
    cards.filter((card) => card.tense === "simple"),
  ];
  const context = promptSentence(question);

  const start = () => {
    setQs(sampleQuestions(timelineQuestions, 10));
    setN(0);
    setLives(3);
    setScore(0);
    setSlots({});
    setSelected(null);
    setFeedback(null);
    setPhase("playing");
    snd.play("gameStart");
  };
  const place = (slot: SlotName, card: EventCard) => {
    if (feedback) return;
    setSlots((current) => {
      const next = { ...current, [slot]: card };
      const other: SlotName = slot === "earlier" ? "later" : "earlier";
      if (next[other]?.id === card.id) delete next[other];
      return next;
    });
    setSelected(null);
    snd.play("dropSuccess");
  };
  const drop = (slot: SlotName, event: React.DragEvent) => {
    event.preventDefault();
    const card = cards.find(
      (item) => item.id === event.dataTransfer.getData("text/plain"),
    );
    if (card) place(slot, card);
  };
  const check = () => {
    if (feedback) return;
    if (!slots.earlier || !slots.later) {
      snd.play("dropError");
      return;
    }
    const earlierOk =
        slots.earlier.event === "earlier" && slots.earlier.correct,
      laterOk = slots.later.event === "later" && slots.later.correct,
      ok = earlierOk && laterOk,
      nextLives = lives - (ok ? 0 : 1),
      nextScore = score + (ok ? 5 : 0);
    setLives(nextLives);
    setScore(nextScore);
    setFeedback({ earlier: earlierOk, later: laterOk });
    snd.play(ok ? "correct" : "wrong");
    if (!ok) setTimeout(() => snd.play("lifeLost"), 170);
    setTimeout(() => {
      if (n === 9 || nextLives <= 0) {
        setPhase(nextLives <= 0 ? "over" : "done");
        snd.play(nextLives <= 0 ? "gameOver" : "levelComplete");
        try {
          localStorage.setItem(
            "timelineBestScore",
            String(
              Math.max(
                nextScore,
                Number(localStorage.getItem("timelineBestScore") || 0),
              ),
            ),
          );
        } catch {}
      } else {
        setN((value) => value + 1);
        setSlots({});
        setSelected(null);
        setFeedback(null);
      }
    }, 1500);
  };

  return (
    <GameFrame
      theme="purple"
      title="PAST SIMPLE vs PAST PERFECT"
      subtitle="TIMELINE CHALLENGE"
      image="/assets/timeline-background.png"
      active={phase === "playing"}
    >
      {phase === "playing" && (
        <div className="timeline-scene timeline-dnd">
          <aside className="timeline-help">
            <Info />
            <h2>HOW TO PLAY</h2>
            <p>
              Choose the correct verb forms. Drag one event into Earlier and one
              into Later, then check your answer.
            </p>
            <p>
              <b>Past Perfect</b> = the earlier completed action.
            </p>
            <p>
              <em>Past Simple</em> = the later action or event.
            </p>
          </aside>
          <section className="timeline-main">
            <div className="timeline-status">
              <ProgressBar current={n} color="purple" />
              <div aria-label={`${lives} lives`}>
                {[0, 1, 2].map((i) => (
                  <Heart key={i} className={i < lives ? "alive" : ""} />
                ))}
              </div>
            </div>
            <p className="context">{context}</p>
            <div className="timeline-line">
              {(["earlier", "later"] as const).map((slot, index) => (
                <div className="drop-wrap" key={slot}>
                  <button
                    className={`drop-slot ${slots[slot] ? "filled" : ""}`}
                    onClick={() => selected && place(slot, selected)}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => drop(slot, event)}
                    aria-label={`${slot}: ${slots[slot]?.text ?? "empty"}`}
                  >
                    <span>{slot.toUpperCase()}</span>
                    <strong>
                      {slots[slot]?.text ?? `${index + 1}. Drag an option`}
                    </strong>
                    {feedback && (
                      <span
                        className={`choice-feedback ${feedback[slot] ? "correct" : "incorrect"}`}
                        aria-label={feedback[slot] ? "Correct" : "Incorrect"}
                      >
                        {feedback[slot] ? <CheckIcon /> : <XIcon />}
                      </span>
                    )}
                  </button>
                  {index === 0 && <i>→</i>}
                </div>
              ))}
            </div>
            <div className="event-columns">
              {columns.map((column, columnIndex) => (
                <div className="event-column" key={columnIndex}>
                  {column.map((card) => (
                    <button
                      draggable
                      onDragStart={(event) => {
                        event.dataTransfer.setData("text/plain", card.id);
                        setSelected(card);
                        snd.play("dragStart");
                      }}
                      onClick={() => setSelected(card)}
                      className={`${selected?.id === card.id ? "selected" : ""} ${Object.values(slots).some((slot) => slot?.id === card.id) ? "placed" : ""}`}
                      key={card.id}
                    >
                      <Move />
                      {card.text}
                    </button>
                  ))}
                </div>
              ))}
            </div>
            <button className="check" onClick={check}>
              Check
            </button>
          </section>
          <aside className="score-board" aria-label={`Score: ${score} of 50`}>
            <Star />
            <span>SCORE</span>
            <b>{score}</b>
            <small>of 50</small>
          </aside>
        </div>
      )}
      {phase === "over" && (
        <Result title="Game over" onAgain={start}>
          <p className="big-stat">{score}/50</p>
          <p>All three lives are gone. Build the timeline again.</p>
        </Result>
      )}
      {phase === "done" && (
        <Result title="Level complete" onAgain={start}>
          <p className="big-stat">{score}/50</p>
          <p>
            {score / 5} correct · {lives} lives · {score * 2}%
          </p>
          <p>
            {score === 50
              ? "Perfect timeline! Every event is in its place."
              : score >= 40
                ? "Excellent work! You understand the sequence clearly."
                : score >= 30
                  ? "Good result. Review a few earlier actions."
                  : "Keep practising Past Perfect and try again."}
          </p>
        </Result>
      )}
    </GameFrame>
  );
}
