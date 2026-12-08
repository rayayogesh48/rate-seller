import type { Rating } from "./types";

/** Copy and visual tokens that change with the selected rating (index 0 = not rated). */
export const RATING_WORDS = ["Not rated yet", "Not good", "Could be better", "It was okay", "Really good", "Loved it"] as const;

export const RATING_HINTS = [
  "Tap a star. Your rating shows on the store page",
  "Sorry to hear that. What went wrong?",
  "Thanks for being honest. What could improve?",
  "Fair enough. Anything stand out?",
  "Nice. What did they get right?",
  "Wonderful. What made it great?",
] as const;

/** Header band gradient per mood. Success reuses index 5 with an extra middle stop. */
export const MOOD_GRADIENTS = [
  "linear-gradient(160deg,#F1EDE6,#E2DCD2)",
  "linear-gradient(160deg,#D7DEE8,#A9B7CB)",
  "linear-gradient(160deg,#E2DDEB,#BDB3D3)",
  "linear-gradient(160deg,#F8EDC6,#EBCF7F)",
  "linear-gradient(160deg,#FFE18A,#F9B13F)",
  "linear-gradient(160deg,#FFD45C,#FBA733 55%,#F2792A)",
] as const;

export const WORD_PILL = [
  { bg: "#F3EFE8", ink: "#6E6457" },
  { bg: "#E6ECF4", ink: "#3A4E6B" },
  { bg: "#EDE9F4", ink: "#4E4470" },
  { bg: "#FBF1D6", ink: "#6B5310" },
  { bg: "#FFF0CF", ink: "#6B4206" },
  { bg: "#FFE6C2", ink: "#7A3A06" },
] as const;

/** Mouth paths share one command structure (M … Q …) so Motion can morph between them. */
export const MOUTH_PATHS = [
  "M34 64 Q48 64 62 64",
  "M32 70 Q48 54 64 70",
  "M34 67 Q48 60 62 67",
  "M34 63 Q48 66 62 63",
  "M32 58 Q48 74 64 58",
  "M28 56 Q48 84 68 56",
] as const;

export const POSITIVE_TAGS = ["Well packed", "Arrived on time", "As described", "Friendly seller", "Great value"];
export const NEGATIVE_TAGS = ["Late delivery", "Poor packaging", "Not as described", "Slow to reply", "Overpriced"];

export const tagsFor = (rating: Rating) => (rating >= 4 ? POSITIVE_TAGS : NEGATIVE_TAGS);
export const tagTitleFor = (rating: Rating) => (rating >= 4 ? "What stood out?" : "What went wrong?");

export const MESSAGE_MAX = 360;
export const PHOTO_MAX = 3;
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const PHOTO_TYPES = ["image/jpeg", "image/png"];

/** Shared motion values. One ease-out curve for entrances, springs for playful pops. */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const POP_SPRING = { type: "spring", duration: 0.45, bounce: 0.5 } as const;
export const STAR_STAGGER = 0.028; // 28ms, per the Figma star-rating spec
