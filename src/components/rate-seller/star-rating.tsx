"use client";

import { motion } from "motion/react";
import { useRef, type KeyboardEvent } from "react";
import { POP_SPRING, RATING_WORDS, STAR_STAGGER } from "./constants";
import type { Rating } from "./types";

const STAR = "M12 2.8l2.85 5.8 6.4.93-4.63 4.5 1.1 6.37L12 17.4l-5.72 3l1.1-6.37-4.63-4.5 6.4-.93z";

export function StarIcon({ filled, size = 28, className }: { filled: boolean; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <path
        d={STAR}
        className="transition-[fill,stroke] duration-200"
        fill={filled ? "var(--color-star)" : "#fff"}
        stroke={filled ? "var(--color-star)" : "var(--color-star-empty)"}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type Props = {
  value: Rating;
  /** Star count shown while hovering, 0 when not hovering. */
  preview: Rating;
  onChange: (value: Rating) => void;
  onPreview: (value: Rating) => void;
};

/**
 * Radio group of five stars. Click or arrow keys set the rating; hover previews it.
 * Each pick pops the filled stars with a spring, 28ms apart.
 */
export function StarRating({ value, preview, onChange, onPreview }: Props) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const shown = preview || value;

  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = Math.min(5, Math.max(1, (value || 0) + step)) as Rating;
    onChange(next);
    refs.current[next - 1]?.focus();
  };

  return (
    <div role="radiogroup" aria-label="Rating" className="flex gap-1 sm:gap-1.5" onMouseLeave={() => onPreview(0)} onKeyDown={onKeyDown}>
      {[1, 2, 3, 4, 5].map((n) => {
        const checked = value === n;
        const filled = n <= shown;
        return (
          <button
            key={n}
            ref={(el) => {
              refs.current[n - 1] = el;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={`${n} star${n > 1 ? "s" : ""}, ${RATING_WORDS[n]}`}
            tabIndex={checked || (value === 0 && n === 1) ? 0 : -1}
            onClick={() => onChange(n as Rating)}
            onMouseEnter={() => onPreview(n as Rating)}
            className="grid size-12 place-items-center sm:size-14 rounded-[14px] transition-transform duration-150 ease-out active:scale-[0.88] focus-visible:outline-2 focus-visible:outline-primary [@media(hover:hover)]:hover:-translate-y-0.5"
          >
            {/* Re-keying on the committed value replays the pop for every filled star on each pick. */}
            <motion.span
              key={n <= value ? `on-${value}` : "off"}
              className="block"
              initial={n <= value ? { scale: 0.8, rotate: 0 } : false}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ ...POP_SPRING, delay: (n - 1) * STAR_STAGGER }}
            >
              <StarIcon filled={filled} size={44} className="size-10 sm:size-11" />
            </motion.span>
          </button>
        );
      })}
    </div>
  );
}
