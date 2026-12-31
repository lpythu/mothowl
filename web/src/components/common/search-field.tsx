import { cn } from "cn";
import { SearchIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Input } from "@/components/ui/input";

/** A list toolbar's search box: a magnifier, the query and its label. */
export function SearchField({
  value,
  onChange,
  label,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  className?: string;
}) {
  const [draft, setDraft] = useState(value);
  const composingRef = useRef(false);
  const lastCommittedRef = useRef(value);

  useEffect(() => {
    lastCommittedRef.current = value;
    if (!composingRef.current) {
      setDraft(value);
    }
  }, [value]);

  const commit = (next: string) => {
    if (next === lastCommittedRef.current) return;
    lastCommittedRef.current = next;
    onChange(next);
  };

  return (
    <label className={cn("relative min-w-44 flex-1 sm:max-w-72", className)}>
      <SearchIcon
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        value={draft}
        placeholder={label}
        aria-label={label}
        className="h-8 pl-8"
        onCompositionStart={() => {
          composingRef.current = true;
        }}
        onCompositionEnd={(e) => {
          composingRef.current = false;
          const next = e.currentTarget.value;
          setDraft(next);
          commit(next);
        }}
        onChange={(e) => {
          const next = e.target.value;
          setDraft(next);
          const isComposing =
            composingRef.current ||
            ("isComposing" in e.nativeEvent && Boolean((e.nativeEvent as InputEvent).isComposing));
          if (!isComposing) {
            commit(next);
          }
        }}
      />
    </label>
  );
}
