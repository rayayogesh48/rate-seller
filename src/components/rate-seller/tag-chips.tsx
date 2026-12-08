export function TagChips({
  title,
  options,
  selected,
  onToggle,
}: {
  title: string;
  options: string[];
  selected: string[];
  onToggle: (tag: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm leading-5 font-semibold text-ink">{title}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((tag) => {
          const on = selected.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(tag)}
              className={
                "h-9 rounded-[10px] border px-3 text-[13px] leading-[18px] transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary " +
                (on
                  ? "border-primary bg-primary/[0.09] font-semibold text-primary"
                  : "border-outline bg-white font-medium text-ink [@media(hover:hover)]:hover:border-[#D4D4D4]")
              }
            >
              {tag}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
