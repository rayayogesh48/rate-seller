"use client";

import { AnimatePresence, MotionConfig, motion, useDragControls, type PanInfo } from "motion/react";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { Button } from "./button";
import { EASE_OUT, RATING_HINTS, RATING_WORDS, WORD_PILL, tagTitleFor, tagsFor } from "./constants";
import { MessageField } from "./message-field";
import { MoodHeader } from "./mood-header";
import { PhotoField, usePhotoUploads } from "./photo-field";
import { StarRating } from "./star-rating";
import { SuccessView } from "./success-view";
import { TagChips } from "./tag-chips";
import type { Rating, ReviewPayload, Seller, UploadPhoto } from "./types";
import { SHEET_QUERY, useIsClient, useMediaQuery } from "./use-media-query";

type Props = {
  open: boolean;
  onClose: () => void;
  seller: Seller;
  /** Persist the review. Reject to show the retry message; resolve to celebrate. */
  onSubmit: (review: ReviewPayload) => Promise<void>;
  uploadPhoto: UploadPhoto;
};

type Step = "form" | "submitting" | "success";

/** iOS-like drawer curve (Ionic), used for the sheet's enter and exit. */
const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;
/** Close the sheet when dragged this far down, or flicked faster than this (px/s). */
const DISMISS_DISTANCE = 120;
const DISMISS_VELOCITY = 500;

const panelMotion = {
  sheet: {
    initial: { y: "100%" },
    animate: { y: 0, transition: { duration: 0.5, ease: EASE_DRAWER } },
    exit: { y: "100%", transition: { duration: 0.3, ease: EASE_DRAWER } },
  },
  dialog: {
    initial: { opacity: 0, scale: 0.96, y: 8 },
    animate: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.28, ease: EASE_OUT } },
    exit: { opacity: 0, scale: 0.97, transition: { duration: 0.15, ease: EASE_OUT } },
  },
};

/**
 * Centered dialog from 640px up; bottom sheet below it. Same content and state either way,
 * so rotating a tablet or resizing the window keeps everything the person entered.
 */
export function RateSellerDialog({ open, onClose, seller, onSubmit, uploadPhoto }: Props) {
  const isClient = useIsClient();
  if (!isClient) return null;
  return createPortal(
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{open && <DialogBody key="rate-seller" onClose={onClose} seller={seller} onSubmit={onSubmit} uploadPhoto={uploadPhoto} />}</AnimatePresence>
    </MotionConfig>,
    document.body,
  );
}

function DialogBody({ onClose, seller, onSubmit, uploadPhoto }: Omit<Props, "open">) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const isSheet = useMediaQuery(SHEET_QUERY);
  const dragControls = useDragControls();

  const [rating, setRating] = useState<Rating>(0);
  const [preview, setPreview] = useState<Rating>(0);
  const [tags, setTags] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [step, setStep] = useState<Step>("form");
  const [error, setError] = useState<string | null>(null);
  const [posted, setPosted] = useState<ReviewPayload | null>(null);
  const uploads = usePhotoUploads(uploadPhoto);

  const shown = (preview || rating) as Rating;
  const options = tagsFor(rating);
  const canSubmit = rating > 0 && !uploads.uploading && step === "form";

  // Changing between the happy and unhappy groups swaps the tag list, so drop picks that no longer apply.
  const pickRating = (next: Rating) => {
    setRating(next);
    setTags((t) => t.filter((tag) => tagsFor(next).includes(tag)));
  };

  const submit = async () => {
    if (!canSubmit) return;
    const review: ReviewPayload = {
      rating: rating as ReviewPayload["rating"],
      tags,
      message: message.trim(),
      photoUrls: uploads.photos.filter((p) => p.status === "uploaded" && p.remoteUrl).map((p) => p.remoteUrl!),
    };
    setStep("submitting");
    setError(null);
    try {
      await onSubmit(review);
      setPosted(review);
      setStep("success");
    } catch {
      setError("Couldn’t post your review. Try again.");
      setStep("form");
    }
  };

  // Escape closes, Tab stays inside, page behind doesn't scroll.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const opener = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = prev;
      opener?.focus?.();
    };
  }, []);

  const onKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !panel.current) return;
      const f = panel.current.querySelectorAll<HTMLElement>('button:not([disabled]), textarea, input:not([hidden]), [tabindex="0"]');
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    },
    [onClose],
  );

  // Sheet only: the coloured header is the grab area. Content below keeps normal scrolling.
  const startDrag = isSheet ? (e: PointerEvent) => dragControls.start(e) : undefined;
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > DISMISS_DISTANCE || info.velocity.y > DISMISS_VELOCITY) onClose();
  };

  const photoPreviews = uploads.photos.filter((p) => p.status === "uploaded").map((p) => p.previewUrl);
  const m = isSheet ? panelMotion.sheet : panelMotion.dialog;

  return (
    <div className={`fixed inset-0 z-50 flex justify-center ${isSheet ? "items-end" : "items-center p-10"}`} onKeyDown={onKeyDown}>
      <motion.div
        className="fixed inset-0 bg-[#1C1A17]/45"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: isSheet ? 0.3 : 0.15 } }}
        transition={{ duration: isSheet ? 0.4 : 0.2 }}
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        key={isSheet ? "sheet" : "dialog"}
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        initial={m.initial}
        animate={m.animate}
        exit={m.exit}
        drag={isSheet ? "y" : false}
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.04, bottom: 1 }}
        dragMomentum={false}
        onDragEnd={isSheet ? onDragEnd : undefined}
        className={
          "relative flex w-full flex-col overflow-hidden bg-white font-sans text-ink outline-none " +
          (isSheet
            ? "max-h-[calc(100dvh-12px)] rounded-t-[24px] shadow-[0_-8px_32px_-12px_rgba(10,9,11,0.25)]"
            : "max-h-[calc(100dvh-80px)] max-w-[560px] rounded-[20px] shadow-[0_16px_24px_-6px_rgba(10,9,11,0.08),0_0_3px_-1px_rgba(10,9,11,0.04),0_0_0_1px_rgba(10,9,11,0.05)]")
        }
      >
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <AnimatePresence mode="wait" initial={false}>
            {step !== "success" ? (
              <motion.div key="form" exit={{ opacity: 0, filter: "blur(4px)" }} transition={{ duration: 0.18 }}>
                <MoodHeader mood={shown} onClose={onClose} onGrab={startDrag} />

                <div className="flex flex-col items-center px-5 pt-4 text-center sm:px-8">
                  <SellerLine seller={seller} />
                  <h2 id={titleId} className="mt-3 font-display text-[26px] leading-8 font-semibold tracking-[-0.02em] sm:text-[28px]">
                    How was your order?
                  </h2>
                  <p className="mt-1.5 text-[15px] leading-[22px] text-muted" aria-live="polite">
                    {RATING_HINTS[shown]}
                  </p>
                  <div className="mt-4">
                    <StarRating value={rating} preview={preview} onChange={pickRating} onPreview={setPreview} />
                  </div>
                  <span
                    className="mt-1.5 inline-flex h-7 items-center rounded-full px-3 text-[13px] font-semibold transition-colors duration-200"
                    style={{ background: WORD_PILL[shown].bg, color: WORD_PILL[shown].ink }}
                  >
                    {RATING_WORDS[shown]}
                  </span>
                </div>

                <div className="flex flex-col gap-5 px-5 pt-6 pb-6 sm:px-8">
                  <AnimatePresence initial={false}>
                    {rating > 0 && (
                      <motion.div
                        key={rating >= 4 ? "good" : "bad"}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, ease: EASE_OUT }}
                      >
                        <TagChips
                          title={tagTitleFor(rating)}
                          options={options}
                          selected={tags}
                          onToggle={(tag) => setTags((t) => (t.includes(tag) ? t.filter((x) => x !== tag) : [...t, tag]))}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <MessageField value={message} onChange={setMessage} />
                  <PhotoField uploads={uploads} />
                </div>
              </motion.div>
            ) : (
              posted && (
                <motion.div key="success" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
                  <h2 id={titleId} className="sr-only">
                    Review posted
                  </h2>
                  <SuccessView seller={seller} review={posted} photoPreviews={photoPreviews} onDone={onClose} onGrab={startDrag} />
                </motion.div>
              )
            )}
          </AnimatePresence>
        </div>

        <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-outline bg-footer p-4 pb-[max(16px,env(safe-area-inset-bottom))] sm:flex-nowrap">
          {step === "success" ? (
            <>
              <Button variant="outline" className="flex-1 sm:flex-none" onClick={() => setStep("form")}>
                Edit review
              </Button>
              <Button className="flex-1 sm:flex-none" onClick={onClose}>
                Done
              </Button>
            </>
          ) : (
            <>
              {error && (
                <p role="alert" className="basis-full text-[13px] text-[#CE2C31] sm:mr-auto sm:basis-auto">
                  {error}
                </p>
              )}
              <Button variant="outline" className="flex-1 sm:flex-none" onClick={onClose} disabled={step === "submitting"}>
                Cancel
              </Button>
              <Button className="flex-[2] sm:flex-none" onClick={submit} disabled={!canSubmit} loading={step === "submitting"}>
                {step === "submitting" ? "Posting…" : "Submit Review"}
              </Button>
            </>
          )}
        </footer>
      </motion.div>
    </div>
  );
}

function SellerLine({ seller }: { seller: Seller }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[13px] text-muted">
      {seller.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- seller logos come from your CDN
        <img src={seller.logoUrl} alt="" className="size-6 rounded-md object-cover" />
      ) : (
        <span className="grid size-6 place-items-center rounded-md bg-[#1E8C84] text-[10px] font-semibold text-white">{seller.initials}</span>
      )}
      <span className="font-semibold text-ink">{seller.name}</span>
      {seller.verified && (
        <svg viewBox="0 0 24 24" className="size-3.5" role="img" aria-label="Verified seller">
          <path d="M12 2l2.4 2.1 3.2-.3.8 3.1 2.8 1.6-1.2 3 1.2 3-2.8 1.6-.8 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.8-3.1-2.8-1.6 1.2-3-1.2-3 2.8-1.6.8-3.1 3.2.3z" fill="#2F6FE4" />
          <path d="M8.5 12.2l2.3 2.3 4.7-4.8" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {seller.itemName && (
        <>
          <span aria-hidden="true">·</span>
          <span>{seller.itemName}</span>
        </>
      )}
    </div>
  );
}
