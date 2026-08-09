export type Theme = "lime" | "cyan" | "purple";
export type RunnerQuestion = {
  id: string;
  sentence: string;
  infinitive: string;
  options: [string, string];
  correctAnswer: string;
  correctTense: "present-simple" | "present-continuous";
  explanation: string;
};
export type MysteryQuestion = {
  id: string;
  prompt: string;
  options: string[];
  answer: string;
  clue: string;
  explanation: string;
};
export type TimelineQuestion = {
  id: string;
  context: string;
  earlier: string;
  later: string;
  earlierWrong: string;
  laterWrong: string;
  firstEvent: "earlier" | "later";
  finalSentence: string;
  explanation: string;
};
