"use client";
import Link from "next/link";
import { useState } from "react";
import { HelpCircle, Play } from "lucide-react";
import { Modal } from "@/components/shared/Modal";
import { SoundToggle } from "@/components/shared/SoundToggle";
import { withBasePath } from "@/lib/basePath";

const games = [
  {
    slug: "grammar-runner",
    theme: "lime",
    title: "Present Simple",
    versus: "Present Continuous",
    name: "GRAMMAR RUNNER",
    image: "/assets/card-runner-v2.jpg",
    help: "Choose the correct verb form and guide the runner into the right lane. Correct answers increase your speed, while mistakes slow you down. The game has 10 challenges.",
  },
  {
    slug: "mystery-story",
    theme: "cyan",
    title: "Past Simple",
    versus: "Past Continuous",
    name: "MYSTERY STORY",
    image: "/assets/card-mystery-v2.jpg",
    help: "Choose the correct Past Simple and Past Continuous forms. Every correct answer unlocks a new clue. Solve the mystery before you make five mistakes.",
  },
  {
    slug: "timeline-challenge",
    theme: "purple",
    title: "Past Simple",
    versus: "Past Perfect",
    name: "TIMELINE CHALLENGE",
    image: "/assets/card-timeline-v2.jpg",
    help: "Choose the correct verb forms and arrange the events from Earlier to Later. A correct answer earns 5 points. The game ends after three mistakes.",
  },
] as const;

export function HomeLibrary() {
  const [help, setHelp] = useState<(typeof games)[number] | null>(null);
  return (
    <main
      className="home"
      style={{
        backgroundImage: `linear-gradient(#02030555, #020305bb), url('${withBasePath("/assets/home-background.png")}')`,
      }}
    >
      <SoundToggle />
      <section className="cabinet">
        <header>
          <h1>
            <b>ENGLISH</b>
            <small>GAME LIBRARY</small>
          </h1>
        </header>
        <div className="game-grid">
          {games.map((game) => (
            <article
              className={`game-card reference-card ${game.theme}`}
              key={game.slug}
              aria-label={`${game.title} vs ${game.versus}, ${game.name}`}
              style={{
                backgroundImage: `url('${withBasePath(game.image)}')`,
              }}
            >
              <div className="card-copy">
                <h2>
                  {game.title}
                  <i>vs</i>
                  {game.versus}
                </h2>
                <h3>{game.name}</h3>
              </div>
              <Link
                className="card-play-overlay"
                href={`/games/${game.slug}`}
                aria-label={`Play ${game.name}`}
              >
                Play <Play />
              </Link>
              <footer>
                <button aria-label="How to play" onClick={() => setHelp(game)}>
                  <HelpCircle />
                </button>
              </footer>
            </article>
          ))}
        </div>
        <div className="soon">NEW GAMES COMING SOON</div>
      </section>
      {help && (
        <Modal title={help.name} onClose={() => setHelp(null)}>
          <p>{help.help}</p>
          <Link className="neon-link" href={`/games/${help.slug}`}>
            Play
          </Link>
        </Modal>
      )}
    </main>
  );
}
