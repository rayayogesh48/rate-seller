"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { EASE_OUT, PHOTO_MAX, PHOTO_MAX_BYTES, PHOTO_TYPES } from "./constants";
import type { Photo, UploadPhoto } from "./types";

/** Owns the photo list: validation, upload progress, removal and object-URL cleanup. */
export function usePhotoUploads(uploadPhoto: UploadPhoto) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const urls = useRef(new Set<string>());

  useEffect(() => {
    const all = urls.current;
    return () => all.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const patch = useCallback((id: string, next: Partial<Photo>) => {
    setPhotos((list) => list.map((p) => (p.id === id ? { ...p, ...next } : p)));
  }, []);

  const start = useCallback(
    (photo: Photo) => {
      uploadPhoto(photo.file, (progress) => patch(photo.id, { progress }))
        .then(({ url }) => patch(photo.id, { status: "uploaded", progress: 1, remoteUrl: url }))
        .catch((err: unknown) => patch(photo.id, { status: "error", error: err instanceof Error ? err.message : "Upload failed" }));
    },
    [uploadPhoto, patch],
  );

  const add = useCallback(
    (files: FileList | File[]) => {
      const room = PHOTO_MAX - photos.length;
      const incoming = Array.from(files).slice(0, Math.max(0, room));
      const created: Photo[] = incoming.map((file) => {
        const previewUrl = URL.createObjectURL(file);
        urls.current.add(previewUrl);
        const error = !PHOTO_TYPES.includes(file.type) ? "JPG or PNG only" : file.size > PHOTO_MAX_BYTES ? "Over 5 MB" : undefined;
        return { id: crypto.randomUUID(), file, previewUrl, status: error ? "error" : "uploading", progress: 0, error };
      });
      setPhotos((list) => [...list, ...created]);
      created.filter((p) => p.status === "uploading").forEach(start);
    },
    [photos.length, start],
  );

  const retry = useCallback(
    (id: string) => {
      const photo = photos.find((p) => p.id === id);
      if (!photo || photo.file.size > PHOTO_MAX_BYTES || !PHOTO_TYPES.includes(photo.file.type)) return;
      patch(id, { status: "uploading", progress: 0, error: undefined });
      start(photo);
    },
    [photos, patch, start],
  );

  const remove = useCallback((id: string) => {
    setPhotos((list) => {
      const gone = list.find((p) => p.id === id);
      if (gone) {
        URL.revokeObjectURL(gone.previewUrl);
        urls.current.delete(gone.previewUrl);
      }
      return list.filter((p) => p.id !== id);
    });
  }, []);

  return { photos, add, remove, retry, uploading: photos.some((p) => p.status === "uploading") };
}

function CloudIcon({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="var(--color-primary)" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M10.5 3.75a6 6 0 0 0-5.98 6.496A5.25 5.25 0 0 0 6.75 20.25H18a4.5 4.5 0 0 0 2.206-8.423 3.75 3.75 0 0 0-4.133-4.303A6.001 6.001 0 0 0 10.5 3.75Zm2.03 5.47a.75.75 0 0 0-1.06 0l-3 3a.75.75 0 1 0 1.06 1.06l1.72-1.72v4.94a.75.75 0 0 0 1.5 0v-4.94l1.72 1.72a.75.75 0 1 0 1.06-1.06l-3-3Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function Tile({ photo, onRemove, onRetry }: { photo: Photo; onRemove: () => void; onRetry: () => void }) {
  const name = photo.file.name;
  return (
    <motion.li
      layout
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.15 } }}
      transition={{ duration: 0.25, ease: EASE_OUT }}
      className="relative aspect-square w-full overflow-hidden rounded-xl"
    >
      {photo.status === "error" ? (
        <div className="flex size-full flex-col items-center justify-center gap-1 rounded-xl border-[1.5px] border-danger bg-[#FFF5F5] text-xs font-semibold">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="var(--color-danger)" strokeWidth="1.8" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7.5v5.5" strokeLinecap="round" />
            <circle cx="12" cy="16.5" r="1" fill="var(--color-danger)" />
          </svg>
          <span className="text-[#CE2C31]">{photo.error}</span>
          {photo.error === "Upload failed" ? (
            <button type="button" onClick={onRetry} className="text-primary hover:underline">
              Try again
            </button>
          ) : (
            <button type="button" onClick={onRemove} className="text-primary hover:underline">
              Remove
            </button>
          )}
        </div>
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
          <img src={photo.previewUrl} alt={name} className="size-full object-cover" />
          {photo.status === "uploading" && (
            <div className="absolute inset-0 grid place-items-center bg-black/45" role="progressbar" aria-label={`Uploading ${name}`} aria-valuenow={Math.round(photo.progress * 100)} aria-valuemin={0} aria-valuemax={100}>
              <span className="text-[13px] font-semibold text-white tabular-nums">{Math.round(photo.progress * 100)}%</span>
              <span className="absolute inset-x-3 bottom-3 h-1 sm:inset-x-4 sm:bottom-4 overflow-hidden rounded-full bg-white/35">
                <motion.span className="block h-full origin-left rounded-full bg-white" animate={{ scaleX: photo.progress }} transition={{ duration: 0.2, ease: "linear" }} />
              </span>
            </div>
          )}
        </>
      )}
      {photo.status !== "error" && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${name}`}
          className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full border-2 border-white bg-danger transition-transform after:absolute after:-inset-2 active:scale-90 sm:top-2 sm:right-2"
        >
          <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      )}
    </motion.li>
  );
}

export function PhotoField({ uploads }: { uploads: ReturnType<typeof usePhotoUploads> }) {
  const input = useRef<HTMLInputElement>(null);
  const { photos, add, remove, retry } = uploads;
  const failed = photos.filter((p) => p.status === "error").length;
  const pick = () => input.current?.click();

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <span id="rs-photos-label" className="text-sm leading-5 font-[650] tracking-[-0.1px] text-ink">
          Attach images <span className="font-normal text-muted">(Optional)</span>
        </span>
        {photos.length > 0 && (
          <span className={`text-xs leading-4 ${failed ? "text-[#CE2C31]" : "text-muted"}`} aria-live="polite">
            {failed ? `${failed} photo${failed > 1 ? "s" : ""} didn’t upload` : `${photos.length} of ${PHOTO_MAX} added`}
          </span>
        )}
      </div>

      <input
        ref={input}
        type="file"
        accept={PHOTO_TYPES.join(",")}
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files) add(e.target.files);
          e.target.value = "";
        }}
      />

      {photos.length === 0 ? (
        <button
          type="button"
          onClick={pick}
          aria-describedby="rs-photos-label"
          className="flex w-full items-center gap-2 rounded-xl border-[1.5px] border-dashed border-outline bg-white p-2 text-left transition-[border-color,background-color,transform] duration-150 active:scale-[0.99] hover:border-[#C9D5F7] hover:bg-[#FAFBFF] focus-visible:outline-2 focus-visible:outline-primary"
        >
          <span className="grid size-12 shrink-0 place-items-center rounded-[10px] bg-[#F0F4FF]">
            <CloudIcon />
          </span>
          <span className="flex flex-col gap-0.5 text-sm leading-5 tracking-[-0.1px]">
            <span className="font-[650] text-ink">Add images</span>
            <span className="font-[450] text-muted">JPG, PNG • Up to {PHOTO_MAX} photos, 5 MB each</span>
          </span>
        </button>
      ) : (
        <>
          <ul className="grid grid-cols-4 gap-2 pt-0.5 sm:gap-2.5" aria-labelledby="rs-photos-label">
            <AnimatePresence initial={false} mode="popLayout">
              {photos.map((p) => (
                <Tile key={p.id} photo={p} onRemove={() => remove(p.id)} onRetry={() => retry(p.id)} />
              ))}
              {photos.length < PHOTO_MAX && (
                <motion.li key="add" layout transition={{ duration: 0.25, ease: EASE_OUT }}>
                  <button
                    type="button"
                    onClick={pick}
                    aria-label="Add image"
                    className="flex aspect-square w-full flex-col items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-dashed border-outline bg-white transition-[border-color,background-color] hover:border-[#C9D5F7] hover:bg-[#FAFBFF] focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <CloudIcon />
                    <span className="hidden text-[13px] leading-[18px] font-semibold text-ink sm:block">Add image</span>
                    <span className="text-xs leading-4 text-muted">
                      {photos.length} of {PHOTO_MAX}
                    </span>
                  </button>
                </motion.li>
              )}
            </AnimatePresence>
          </ul>
          {photos.length >= PHOTO_MAX && !failed && <p className="text-xs leading-4 text-muted">That’s the maximum. Remove one to swap it.</p>}
          {failed > 0 && <p className="text-xs leading-4 text-muted">Photos must be JPG or PNG under 5 MB.</p>}
        </>
      )}
    </div>
  );
}
