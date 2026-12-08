"use client";

import { useState } from "react";
import { RateSellerDialog, type UploadPhoto } from "@/components/rate-seller";

/** Mock upload: reports progress over ~1.2s. Swap for your real endpoint (e.g. presigned URL + XHR progress). */
const mockUpload: UploadPhoto = (file, onProgress) =>
  new Promise((resolve) => {
    let p = 0;
    const timer = setInterval(() => {
      p = Math.min(1, p + 0.08 + Math.random() * 0.1);
      onProgress(p);
      if (p >= 1) {
        clearInterval(timer);
        resolve({ url: `https://cdn.example.com/reviews/${encodeURIComponent(file.name)}` });
      }
    }, 100);
  });

export function Demo() {
  const [open, setOpen] = useState(true);
  return (
    <main className="grid min-h-dvh place-items-center bg-[#ECE8E1] p-6">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="h-10 rounded-xl bg-primary px-4 text-sm font-[650] text-white transition-transform active:scale-[0.97]"
      >
        Rate seller
      </button>
      <RateSellerDialog
        open={open}
        onClose={() => setOpen(false)}
        seller={{ name: "Himal Handloom", initials: "HH", verified: true, itemName: "Pashmina shawl" }}
        uploadPhoto={mockUpload}
        onSubmit={async (review) => {
          await new Promise((r) => setTimeout(r, 900));
          console.info("Review payload", review);
        }}
      />
    </main>
  );
}
