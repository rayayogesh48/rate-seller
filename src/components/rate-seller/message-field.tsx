import { useId } from "react";
import { MESSAGE_MAX } from "./constants";

export function MessageField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const id = useId();
  const countId = `${id}-count`;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm leading-5 font-semibold text-ink">
          Tell other shoppers more
        </label>
        <span id={countId} className="text-xs leading-4 text-muted tabular-nums" aria-live="polite">
          {value.length}/{MESSAGE_MAX}
        </span>
      </div>
      <textarea
        id={id}
        value={value}
        maxLength={MESSAGE_MAX}
        aria-describedby={countId}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Share details about product quality, packaging, or pickup…"
        className="min-h-[88px] w-full resize-none rounded-xl border border-outline bg-white px-3 py-2.5 text-base leading-6 sm:text-sm sm:leading-5 text-ink placeholder:text-muted transition-[border-color,box-shadow] duration-150 focus:border-primary focus:shadow-[0_0_0_3px_rgba(62,99,221,0.15)] focus:outline-none"
      />
    </div>
  );
}
