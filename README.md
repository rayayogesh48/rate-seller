# Rate seller dialog — developer handoff

A "rate the store" dialog (bottom sheet on phones) with a header and face that react to the rating, rating-aware tags, photo uploads, and a celebratory success state.

- **Stack:** Next.js 16 (App Router) · React 19 · Motion 15 (`motion/react`) · Tailwind CSS 4 · TypeScript
- **Design:** Figma › Playground › Review page › section **"Rate seller · Redesign — all states"** (12 states + components)

```bash
npm install
npm run dev     # http://localhost:3000, opens the dialog with mock upload + submit
```

## Use it

```tsx
import { RateSellerDialog } from "@/components/rate-seller";

<RateSellerDialog
  open={open}
  onClose={() => setOpen(false)}
  seller={{ name: "Himal Handloom", initials: "HH", verified: true, itemName: "Pashmina shawl", logoUrl }}
  uploadPhoto={async (file, onProgress) => {
    // e.g. presigned URL + XHR so you can report upload.onprogress
    return { url: storedUrl };
  }}
  onSubmit={async (review) => {
    // review: { rating: 1–5, tags: string[], message: string, photoUrls: string[] }
    await api.reviews.create(orderId, review); // reject → footer shows retry message
  }}
/>
```

The dialog is client-only (`"use client"`). Copy `src/components/rate-seller/` plus the tokens in `src/app/globals.css` (`@theme` block) and the two fonts in `src/app/layout.tsx`.

## Files

| File | What it does |
| --- | --- |
| `rate-seller-dialog.tsx` | Dialog or bottom-sheet shell, drag to dismiss, focus handling, form state, submit flow, footer |
| `use-media-query.ts` | `useMediaQuery` (sheet breakpoint) and `useIsClient` |
| `mood-header.tsx` | Gradient band (cross-fades per rating), waves, close button, face |
| `face.tsx` | SVG face: mouth morphs, cheeks, happy eyes, sad brows |
| `star-rating.tsx` | Radio group of 5 stars, hover preview, arrow keys, pop on pick |
| `tag-chips.tsx` | Toggle chips (`aria-pressed`) |
| `message-field.tsx` | Textarea with live 0/360 counter |
| `photo-field.tsx` | `usePhotoUploads` hook + empty upload area, tiles, add tile, errors |
| `success-view.tsx` | Rays, ring, confetti, check draw, posted review card |
| `constants.ts` | Copy, gradients, mouth paths, tags, limits, motion values |
| `types.ts` | `Seller`, `ReviewPayload`, `UploadPhoto`, `Photo` |

## Dialog on desktop, bottom sheet on phones

One component, two shells. Below 640px (Tailwind `sm`) it renders as a bottom sheet; from 640px up it's a centered dialog. Form state lives above the shell, so rotating a tablet or resizing the window keeps everything entered.

| | Dialog (≥ 640px) | Bottom sheet (< 640px) |
| --- | --- | --- |
| Position | Centered, max 560px wide | Pinned to the bottom, full width, 24px top corners |
| Height | Up to `100dvh − 80px`; body scrolls, footer pinned | Up to `100dvh − 12px`; body scrolls, footer pinned |
| Enter | Fade + scale 0.96 → 1, 280ms ease-out | Slide up from `translateY(100%)`, 500ms `cubic-bezier(0.32,0.72,0,1)` |
| Exit | Fade + scale 0.97, 150ms | Slide down, 300ms same curve |
| Dismiss | Close, Cancel, Escape, backdrop | Same, plus **drag the coloured header down** |
| Footer | Buttons hug their labels, right-aligned | Buttons share the width (Submit gets 2/3); padded above the home indicator |

**Drag to dismiss.** Only the coloured header starts a drag (`useDragControls`, `dragListener={false}`), so the form below scrolls normally. The sheet follows the finger 1:1 going down and barely moves going up (`dragElastic { top: 0.04, bottom: 1 }`). Release closes it past **120px** or on a flick faster than **500px/s**; otherwise it springs back. A grab handle shows on phones only.

**Phone details.** Stars are 48px targets (56px on desktop). Photos sit in a 4-column grid that scales with the width, the add tile drops its label, and the remove button's tap area extends 8px past its edge. The textarea uses 16px text so iOS doesn't zoom. `viewport-fit=cover` plus `env(safe-area-inset-bottom)` keeps the footer clear of the home bar. Tap highlight is off and buttons use `touch-action: manipulation`. The dialog renders through a portal on the client only, so the server render never guesses the screen size.

## States (match the Figma frames)

| # | State | Trigger |
| --- | --- | --- |
| 01 | Empty | Open. Submit disabled until a star is picked |
| 02–06 | 1–5 stars | Header gradient, face, hint, word pill and tag set follow the rating. 1–3 → "What went wrong?", 4–5 → "What stood out?" |
| 07 | Writing | Textarea focus ring, counter updates |
| 08 | Photos added | Tiles + "Add image · n of 3" |
| 09 | Uploading | Progress per tile. **Submit disabled while any photo uploads** |
| 10 | Photo error | Wrong type or over 5 MB is rejected on the client. A failed upload shows "Try again" |
| 11 | Submitting | Loading button "Posting…", Cancel disabled |
| 12 | Success | Celebration. Edit review returns to the form with everything kept |

Rules: max 3 photos (extra files are ignored), JPG/PNG, 5 MB each, 360-character message. Moving between the 1–3 and 4–5 groups clears tags that no longer apply.

## Motion spec

| Element | Animation | Values |
| --- | --- | --- |
| Dialog in / out | opacity + scale 0.96 → 1, y 8 → 0 | 280ms `cubic-bezier(.23,1,.32,1)`; exit 150ms |
| Sheet in / out | `translateY(100%)` → 0 | 500ms in, 300ms out, `cubic-bezier(.32,.72,0,1)` |
| Sheet drag | follows finger, springs back or closes | close at 120px or 500px/s |
| Header band | cross-fade between 6 gradient layers | 360ms ease-out |
| Face mouth | path morph (all paths share `M … Q …`) | 320ms ease-out |
| Cheeks / brows / eyes | opacity | 150–300ms |
| Stars on pick | filled stars pop scale 0.8 → 1 | spring 0.45s, bounce 0.5, **28ms stagger** |
| Star press | `active:scale-[0.88]` | 150ms |
| Tags appear | opacity + y 8 → 0 | 300ms ease-out |
| Photo tiles | opacity + scale 0.92 → 1, `layout` for reflow | 250ms; exit 150ms |
| Form → success | blur(4px) + fade out, fade in | 180ms / 200ms |
| Rays | scale 0.5 → 1, rotate −30° → 0 | 900ms ease-out, once |
| Ring pulse | scale 0.8 → 2.4, fade out | 900ms, 120ms delay |
| Confetti (26 pieces) | burst from the face to fixed spots, rest there | 900ms, 80–260ms delays |
| Face | spring in from scale 0.6 | spring 0.6s, bounce 0.45 |
| Check badge | `pathLength` 0 → 1 | 360ms, 520ms delay |
| Text + card | rise 10px, staggered | 460ms, 200 / 260 / 340 / 420ms |
| Posted stars | pop | spring, 70ms stagger from 400ms |

Nothing loops. Buttons and chips use `active:scale-[0.97]`. Hover lifts are gated behind `@media (hover:hover)`. `MotionConfig reducedMotion="user"` turns transform animations into instant changes for people with reduced motion on; opacity fades stay.

## Accessibility

- `role="dialog"` + `aria-modal`, labelled by the title. Focus moves into the dialog on open and returns to the trigger on close. Tab is trapped, Escape closes, and the page behind doesn't scroll.
- Stars are a `radiogroup`: arrow keys change the rating, and only the checked star is in the tab order. Each label says the count and word ("4 stars, Really good").
- Chips use `aria-pressed`. The hint and counters are `aria-live="polite"`. Upload progress is a `progressbar`, and submit errors use `role="alert"`.
- Icon-only buttons have `aria-label`s, and decorative SVGs are `aria-hidden`.

## To wire up

- **`uploadPhoto`:** your storage endpoint. The demo's `mockUpload` only simulates progress.
- **`onSubmit`:** create the review. Editing after success calls `onSubmit` again, so treat it as an upsert per order.
- **Copy:** words, hints and tags live in `constants.ts`. Translate there.
- **Seller logo:** pass `logoUrl`, or the initials tile is shown.
