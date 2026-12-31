import { SquareCheckIcon, XIcon } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/index.tsx";

/** Gap between the bar and what it sits against. */
const GAP = 8;

type Place = { left: number } & ({ top: number } | { bottom: number });

function scrollParent(el: HTMLElement) {
  let node = el.parentElement;
  while (node && !/(auto|scroll)/.test(getComputedStyle(node).overflowY)) node = node.parentElement;
  return node;
}

function textAt(el: Element, x: number, y: number) {
  const range = document.createRange();
  return [...el.childNodes].some((node) => {
    if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) return false;
    range.selectNodeContents(node);
    return [...range.getClientRects()].some(
      (r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom,
    );
  });
}

function occupied(xs: number[], y: number, scroller: HTMLElement | null, bar: HTMLElement | null) {
  return xs.some((x) => {
    const hit = document.elementsFromPoint(x, y).find((el) => !bar?.contains(el));
    for (let el: Element | null = hit ?? null; el && el !== scroller; el = el.parentElement) {
      if (/^(SECTION|ARTICLE|A|BUTTON|INPUT|SELECT|TEXTAREA|TABLE)$/.test(el.tagName)) return true;
      const style = getComputedStyle(el);
      if (parseFloat(style.borderTopWidth) > 0 || parseFloat(style.borderBottomWidth) > 0) return true;
      if (textAt(el, x, y)) return true;
    }
    return false;
  });
}

/** Bulk-action bar for a list selection; portals with data-acahti-plugin="mothowl" for scoped CSS. */
export function SelectionBar({
  count,
  note,
  onClear,
  children,
}: {
  count: number;
  note?: ReactNode;
  onClear: () => void;
  children?: ReactNode;
}) {
  const t = useT();
  const open = count > 0;
  const anchorRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<Place | null>(null);
  const [listBox, setListBox] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === "Escape" &&
        !e.defaultPrevented &&
        !document.querySelector("[role=dialog], [role=menu], [role=listbox]")
      ) {
        onClear();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClear]);

  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    if (!open || !anchor) return;
    const scroller = scrollParent(anchor);
    setListBox(anchor.parentElement);
    let frame = 0;
    const update = () => {
      frame = 0;
      const list = (anchor.nextElementSibling ?? anchor).getBoundingClientRect();
      const area = scroller?.getBoundingClientRect() ?? { top: 0, bottom: window.innerHeight };
      const height = barRef.current?.offsetHeight ?? 46;
      const width = barRef.current?.offsetWidth ?? 448;
      const left = list.left + list.width / 2;
      const top = list.top - GAP - height;
      const fits =
        top >= area.top &&
        !occupied(
          [left - width / 2 + 12, left, left + width / 2 - 12],
          top + height / 2,
          scroller,
          barRef.current,
        );
      setPlace(
        fits
          ? { left, top }
          : { left, bottom: window.innerHeight - Math.min(area.bottom, window.innerHeight) + GAP + 4 },
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    scroller?.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const resize = new ResizeObserver(schedule);
    resize.observe(anchor.parentElement ?? anchor);
    return () => {
      cancelAnimationFrame(frame);
      scroller?.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      resize.disconnect();
    };
  }, [open]);

  if (!open) return null;
  return (
    <>
      <div ref={anchorRef} aria-hidden className="h-0" />
      {listBox && place && "bottom" in place
        ? createPortal(<div aria-hidden data-acahti-plugin="mothowl" className="h-14" />, listBox)
        : null}
      {createPortal(
        <div data-acahti-plugin="mothowl" className="contents">
          <div
            ref={barRef}
            role="toolbar"
            aria-label={t("planSelected", { n: count })}
            style={place ? { ...place, visibility: "visible" } : { visibility: "hidden", top: 0, left: 0 }}
            className="fixed z-50 flex w-max max-w-[calc(100vw-2rem)] min-w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground shadow-lg animate-in fade-in"
          >
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
              <span className="flex items-center gap-2 font-medium tabular-nums">
                <SquareCheckIcon aria-hidden className="size-4 text-primary" />
                {t("planSelected", { n: count })}
              </span>
              {note ? <span className="text-xs text-muted-foreground">{note}</span> : null}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {children}
              <Button
                size="icon-sm"
                variant="ghost"
                aria-label={t("planClearSelection")}
                title={t("planClearSelection")}
                onClick={onClear}
              >
                <XIcon />
              </Button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
