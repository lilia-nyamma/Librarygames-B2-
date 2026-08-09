"use client";

import { useEffect } from "react";
import { MusicName, soundEngine } from "@/lib/soundEngine";

export function useGameMusic(name: MusicName, active: boolean) {
  useEffect(() => {
    if (active) soundEngine.startMusic(name);
    else soundEngine.stopMusic(name);

    return () => soundEngine.stopMusic(name);
  }, [active, name]);
}
