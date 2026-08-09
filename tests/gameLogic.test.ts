import { describe, expect, it } from "vitest";
import { grammarRunnerQuestions } from "../data/grammarRunnerQuestions";
import { mysteryStory } from "../data/mysteryStory";
import { timelineQuestions } from "../data/timelineQuestions";
import {
  mysteryFinished,
  runnerFinished,
  sampleQuestions,
  timelineFinished,
  timelineRound,
  updateSpeed,
} from "../lib/gameLogic";
describe("data", () => {
  it("has exact counts", () => {
    expect(grammarRunnerQuestions).toHaveLength(50);
    expect(timelineQuestions).toHaveLength(50);
    expect(mysteryStory).toHaveLength(10);
  });
  it("samples ten unique", () => {
    const q = sampleQuestions(grammarRunnerQuestions, 10);
    expect(q).toHaveLength(10);
    expect(new Set(q.map((x) => x.id)).size).toBe(10);
  });
  it("gives every Timeline event two distinct forms", () => {
    for (const question of timelineQuestions) {
      expect(question.earlier).not.toBe(question.earlierWrong);
      expect(question.later).not.toBe(question.laterWrong);
      expect(question.finalSentence).toMatch(/[.!?]$/);
    }
  });
});
describe("logic", () => {
  it("clamps runner speed", () => {
    expect(updateSpeed(1, false)).toBe(1);
    expect(updateSpeed(5, true)).toBe(5);
    expect(updateSpeed(2, true)).toBe(3);
  });
  it("finishes games", () => {
    expect(runnerFinished(10)).toBe(true);
    expect(mysteryFinished(5)).toBe(true);
    expect(timelineFinished(10, 2)).toBe(true);
    expect(timelineFinished(2, 0)).toBe(true);
  });
  it("scores timeline", () => {
    expect(timelineRound(0, 3, true)).toEqual({ score: 5, lives: 3 });
    expect(timelineRound(5, 3, false)).toEqual({ score: 5, lives: 2 });
    let s = 0,
      l = 3;
    for (let i = 0; i < 10; i++)
      ({ score: s, lives: l } = timelineRound(s, l, true));
    expect(s).toBe(50);
  });
});
