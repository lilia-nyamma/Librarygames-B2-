"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { SoundToggle } from "@/components/shared/SoundToggle";
import { Modal } from "@/components/shared/Modal";
import { useSound } from "@/hooks/useSound";
import { withBasePath } from "@/lib/basePath";
export function GameFrame({
  theme,
  title,
  subtitle,
  image,
  active,
  children,
}: {
  theme: string;
  title: string;
  subtitle: string;
  image: string;
  active: boolean;
  children: React.ReactNode;
}) {
  const [leave, setLeave] = useState(false);
  const snd = useSound();
  return (
    <main
      className={`game ${theme}`}
      onClickCapture={(event) => {
        const target = event.target as HTMLElement;
        if (target.closest("button, a")) snd.play("uiClick");
      }}
      style={{
        backgroundImage: `linear-gradient(90deg,rgba(2,4,8,.52),rgba(2,4,8,.18)),url(${withBasePath(image)})`,
      }}
    >
      <div className="game-top">
        <button
          className="back"
          onClick={() =>
            active ? setLeave(true) : location.assign(withBasePath("/"))
          }
        >
          <ArrowLeft /> Library
        </button>
        <div className="game-title">
          <h1>{title}</h1>
          <span>{subtitle}</span>
        </div>
        <SoundToggle />
      </div>
      {children}
      {leave && (
        <Modal title="Leave the game?" onClose={() => setLeave(false)}>
          <p>Your current progress will be lost.</p>
          <div className="modal-actions">
            <button onClick={() => setLeave(false)}>Stay</button>
            <Link className="neon-link" href="/">
              Leave
            </Link>
          </div>
        </Modal>
      )}
    </main>
  );
}
export function Result({
  title,
  children,
  onAgain,
}: {
  title: string;
  children: React.ReactNode;
  onAgain: () => void;
}) {
  return (
    <section className="result">
      <span>♕</span>
      <h2>{title}</h2>
      {children}
      <div>
        <button onClick={onAgain}>Play again</button>
        <Link href="/">Back to library</Link>
      </div>
    </section>
  );
}
