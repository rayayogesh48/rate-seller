"use client";

import { AnimatePresence, motion } from "motion/react";
import { MOUTH_PATHS } from "./constants";
import type { Rating } from "./types";

const INK = "#4A2410";
const morph = { duration: 0.32, ease: [0.23, 1, 0.32, 1] } as const;

/**
 * The reactive face. Mouth morphs between ratings, cheeks fade in at 4+,
 * eyes close into smiles at 5, brows drop at 1. `celebrate` adds the tongue.
 */
export function Face({ mood, size = 92, celebrate = false }: { mood: Rating; size?: number | string; celebrate?: boolean }) {
  const happy = mood === 5;
  return (
    <svg viewBox="0 0 96 96" width={size} height={size} aria-hidden="true">
      <defs>
        <radialGradient id="rs-face" cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#FFE27A" />
          <stop offset="0.7" stopColor="#FFC233" />
          <stop offset="1" stopColor="#F29A1A" />
        </radialGradient>
      </defs>
      <circle cx="48" cy="48" r="46" fill="url(#rs-face)" />

      <motion.g initial={false} animate={{ opacity: mood >= 4 ? 0.55 : 0 }} transition={{ duration: 0.3 }}>
        <ellipse cx="27" cy="59" rx="8" ry="5" fill="#FF7A59" />
        <ellipse cx="69" cy="59" rx="8" ry="5" fill="#FF7A59" />
      </motion.g>

      <AnimatePresence initial={false} mode="popLayout">
        {happy ? (
          <motion.path
            key="happy-eyes"
            d="M28 42 Q34 34 40 42 M56 42 Q62 34 68 42"
            stroke={INK}
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          />
        ) : (
          <motion.g key="open-eyes" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            <ellipse cx="34" cy="40" rx="4.5" ry="6" fill={INK} />
            <ellipse cx="62" cy="40" rx="4.5" ry="6" fill={INK} />
          </motion.g>
        )}
      </AnimatePresence>

      <motion.path
        d="M25 30 L39 26 M71 30 L57 26"
        stroke={INK}
        strokeWidth="3.5"
        strokeLinecap="round"
        initial={false}
        animate={{ opacity: mood === 1 ? 1 : 0 }}
        transition={{ duration: 0.2 }}
      />

      <motion.path
        initial={false}
        animate={{ d: MOUTH_PATHS[mood], fill: happy ? "#5A2A12" : "rgba(90,42,18,0)" }}
        transition={morph}
        stroke={INK}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {celebrate && <path d="M38 68 Q48 74 58 68 Q54 76 48 76 Q42 76 38 68 Z" fill="#FF6B57" />}
    </svg>
  );
}
