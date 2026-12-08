"use client";

import { motion } from "motion/react";
import { MOOD_GRADIENTS, RATING_WORDS } from "./constants";
import { Face } from "./face";
import type { Rating } from "./types";

export function Waves({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 60" preserveAspectRatio="none" aria-hidden="true" className={`absolute inset-x-0 -bottom-px h-[60px] w-full ${className}`}>
      <path d="M0 34 C 90 6, 170 58, 280 30 S 470 4, 560 30 L560 60 L0 60 Z" fill="#fff" fillOpacity="0.35" />
      <path d="M0 44 C 120 20, 200 64, 300 42 S 480 22, 560 44 L560 60 L0 60 Z" fill="#fff" />
    </svg>
  );
}

export function CloseButton({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Close"
      className="group absolute top-3.5 right-3.5 grid size-9 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-primary"
    >
      <span className="grid size-6 place-items-center rounded-full bg-[#F1F1F1] transition-colors group-hover:bg-[#E6E6E6]">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="#202020" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </span>
    </button>
  );
}

/** Gradient band that cross-fades per mood, with the face sitting on its lower edge. */
export function MoodHeader({ mood, onClose }: { mood: Rating; onClose?: () => void }) {
  return (
    <div className="relative h-[212px]">
      <div className="absolute inset-x-0 top-0 h-[168px] overflow-hidden">
        {MOOD_GRADIENTS.map((bg, i) => (
          <motion.div
            key={i}
            className="absolute inset-0"
            style={{ background: bg }}
            initial={false}
            animate={{ opacity: i === mood ? 1 : 0 }}
            transition={{ duration: 0.36, ease: "easeOut" }}
          />
        ))}
        <Waves />
        <div className="absolute top-5 left-6 flex items-center gap-2 text-[13px] font-semibold text-ink/70">
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 9l1.5-5h15L21 9M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 13v7h14v-7" />
          </svg>
          Rate the store
        </div>
        <CloseButton onClick={onClose} />
      </div>
      <div
        className="absolute top-[108px] left-1/2 size-[104px] -translate-x-1/2 rounded-full bg-white p-1.5 shadow-[0_10px_24px_-10px_rgba(140,80,10,0.45)]"
        role="img"
        aria-label={`Mood: ${RATING_WORDS[mood]}`}
      >
        <Face mood={mood} />
      </div>
    </div>
  );
}
