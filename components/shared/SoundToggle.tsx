"use client";
import { Volume2, VolumeX } from "lucide-react";
import { useSound } from "@/hooks/useSound";
export function SoundToggle() {
  const s = useSound();
  return (
    <div className="sound">
      <button
        aria-label={s.enabled ? "Mute sound" : "Enable sound"}
        onClick={s.toggle}
      >
        {s.enabled ? <Volume2 /> : <VolumeX />}
      </button>
      {s.enabled && (
        <input
          aria-label="Volume"
          type="range"
          min="0"
          max="100"
          value={s.volume}
          onChange={(e) => s.setVolume(+e.target.value)}
        />
      )}
    </div>
  );
}
