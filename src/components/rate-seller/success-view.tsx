"use client";

import { motion } from "motion/react";
import { useMemo, type PointerEvent } from "react";
import { EASE_OUT, POP_SPRING, RATING_WORDS } from "./constants";
import { Face } from "./face";
import { CloseButton, GrabHandle, Waves } from "./mood-header";
import { StarIcon } from "./star-rating";
import type { Rating, ReviewPayload, Seller } from "./types";

const CONFETTI_COLORS = ["#FFFFFF", "#E9483B", "#2E9E6A", "#FFE9A8", "#7A3A06", "#FFFFFF"];

/** Deterministic burst so server and client renders match. Pieces settle scattered over the band. */
function useConfetti(count = 26) {
  return useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.17;
        const r = 120 + ((i * 53) % 110);
        const petal = i % 3 !== 0;
        return {
          x: Math.round(Math.cos(angle) * r * 1.5),
          y: Math.round(Math.sin(angle) * r * 0.55) - 8,
          rotate: (i * 47) % 360,
          w: petal ? 8 : 7,
          h: petal ? 14 : 7,
          radius: petal ? "6px 6px 6px 1px" : "4px",
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          delay: 0.08 + (i % 7) * 0.03,
        };
      }),
    [count],
  );
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.46, ease: EASE_OUT, delay },
});

export function SuccessView({
  seller,
  review,
  photoPreviews,
  onDone,
  onGrab,
}: {
  seller: Seller;
  review: ReviewPayload;
  photoPreviews: string[];
  onDone: () => void;
  onGrab?: (e: PointerEvent) => void;
}) {
  const confetti = useConfetti();
  return (
    <div>
      <div onPointerDown={onGrab} className={`relative h-[228px] overflow-hidden sm:h-[248px] ${onGrab ? "touch-none" : ""} bg-[linear-gradient(160deg,#FFD45C_0%,#FBA733_55%,#F2792A_100%)]`}>
        {/* Light rays: scale and turn in once, then rest. */}
        <motion.div
          aria-hidden="true"
          className="absolute top-[124px] left-1/2 sm:top-[136px] size-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[repeating-conic-gradient(from_0deg,rgba(255,255,255,0.16)_0deg_7deg,transparent_7deg_20deg)]"
          initial={{ opacity: 0, scale: 0.5, rotate: -30 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.9, ease: EASE_OUT }}
        />
        {/* One ring pulse from behind the face. */}
        <motion.div
          aria-hidden="true"
          className="absolute top-[124px] left-1/2 sm:top-[136px] size-[120px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white/80"
          initial={{ opacity: 0.8, scale: 0.8 }}
          animate={{ opacity: 0, scale: 2.4 }}
          transition={{ duration: 0.9, delay: 0.12, ease: EASE_OUT }}
        />
        {confetti.map((p, i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            className="absolute top-[124px] left-1/2 sm:top-[136px]"
            style={{ width: p.w, height: p.h, marginLeft: -p.w / 2, marginTop: -p.h / 2, borderRadius: p.radius, background: p.color }}
            initial={{ x: 0, y: 0, scale: 0.3, rotate: 0, opacity: 0 }}
            animate={{ x: p.x, y: p.y, scale: 1, rotate: p.rotate, opacity: 1 }}
            transition={{ duration: 0.9, delay: p.delay, ease: EASE_OUT }}
          />
        ))}
        <Waves className="h-12" />
        <GrabHandle />
        <CloseButton onClick={onDone} />

        <motion.div
          className="absolute top-[68px] left-1/2 -ml-14 size-28 sm:top-20 rounded-full bg-white p-1.5 shadow-[0_14px_30px_-12px_rgba(120,60,0,0.55)]"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", duration: 0.6, bounce: 0.45 }}
        >
          <Face mood={5} size={100} celebrate />
          <span className="absolute -right-1 -bottom-0.5 grid size-9 place-items-center rounded-full border-4 border-white bg-[#2E9E6A]">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.36, delay: 0.52, ease: EASE_OUT }} />
            </svg>
          </span>
        </motion.div>
      </div>

      <div className="flex flex-col items-center px-6 pt-4 text-center sm:px-10">
        <motion.h2 {...rise(0.2)} className="font-display text-[28px] leading-9 sm:text-[32px] font-semibold tracking-[-0.02em] text-ink">
          Review posted
        </motion.h2>
        <motion.p {...rise(0.26)} className="mt-2 max-w-[400px] text-[15px] leading-[22px] text-muted">
          Your {review.rating}-star review is live on {seller.name}’s store. It helps the next shopper buy with confidence.
        </motion.p>
      </div>

      <motion.article {...rise(0.34)} className="mx-5 mt-6 rounded-[20px] sm:mx-8 border border-ink/[0.06] bg-[#FBF7F0] p-5" aria-label="Your review">
        <div className="flex items-center justify-between">
          <div className="flex gap-0.5" aria-label={`${review.rating} out of 5 stars`} role="img">
            {[1, 2, 3, 4, 5].map((n) => (
              <motion.span key={n} initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={{ ...POP_SPRING, delay: 0.4 + n * 0.07 }}>
                <StarIcon filled={n <= review.rating} size={22} />
              </motion.span>
            ))}
          </div>
          <span className="text-xs text-muted">You · just now</span>
        </div>
        <p className="mt-2 font-display text-lg font-semibold text-ink">{RATING_WORDS[review.rating as Rating]}</p>
        {review.message && <p className="mt-1.5 text-sm leading-[21px] text-[#4D443A]">{review.message}</p>}
        {review.tags.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {review.tags.map((t) => (
              <li key={t} className="rounded-full border border-[#EFE6D6] bg-white px-2.5 py-1 text-xs font-medium text-[#6B3D06]">
                {t}
              </li>
            ))}
          </ul>
        )}
        {photoPreviews.length > 0 && (
          <ul className="mt-3 flex gap-1.5">
            {photoPreviews.map((src) => (
              <li key={src}>
                {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
                <img src={src} alt="" className="size-12 rounded-lg object-cover" />
              </li>
            ))}
          </ul>
        )}
      </motion.article>

      <motion.div {...rise(0.42)} className="mx-5 mt-4 mb-6 flex sm:mx-8 items-center gap-3 rounded-[14px] bg-[#EEF7F1] px-4 py-3">
        <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="#1F7A50" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4S6 14 6 9zM10 19a2 2 0 0 0 4 0" />
        </svg>
        <span className="text-sm leading-5 text-[#1F5A3D]">{seller.name} gets notified. Sellers often reply within a day.</span>
      </motion.div>

    </div>
  );
}

