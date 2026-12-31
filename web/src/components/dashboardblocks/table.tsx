// Adapted from Dashboard Blocks (MIT). See LICENSE.md in this directory.
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "cn";

type DataTableDensity = "default" | "compact";

interface DataTableProps extends ComponentProps<"table"> {
  /** Read by screen readers only, and names the table's scrolling region. */
  caption?: ReactNode;
  /** `'compact'` fits a small table inside a card block: rows `py-2.5`, no fixed row height. @default 'default' */
  density?: DataTableDensity;
  /** `false` leaves out the scrolling wrapper, for a parent that scrolls the table itself. @default true */
  scroll?: boolean;
}

function useOverflows() {
  const ref = useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const observer = new ResizeObserver(() => {
      container.style.setProperty(
        "--data-table-visible-width",
        `${container.clientWidth}px`,
      );
      setOverflows(container.scrollWidth > container.clientWidth);
    });
    observer.observe(container);
    if (container.firstElementChild) observer.observe(container.firstElementChild);
    return () => observer.disconnect();
  }, []);

  return [ref, overflows] as const;
}

/** Whether `ref` (the table's top edge) has scrolled above its scroll container, i.e. the header is stuck. */
function useStuck() {
  const ref = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const edge = ref.current;
    if (!edge) return;
    let root = edge.parentElement;
    while (root && !/(auto|scroll)/.test(getComputedStyle(root).overflowY)) {
      root = root.parentElement;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setStuck(entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0));
      },
      { root, threshold: [0, 1] },
    );
    observer.observe(edge);
    return () => observer.disconnect();
  }, []);

  return [ref, stuck] as const;
}

function DataTable({
  caption,
  children,
  className,
  density = "default",
  scroll = true,
  ...props
}: DataTableProps) {
  const captionId = useId();
  const [containerRef, overflows] = useOverflows();
  const [edgeRef, stuck] = useStuck();

  const table = (
    <table
      role="table"
      data-slot="data-table"
      className={cn(
        "w-full border-collapse text-sm",
        density === "compact" &&
          "[--data-table-cell-height:auto] [--data-table-cell-py:0.625rem] [--data-table-head-height:2rem]",
        className,
      )}
      {...props}
    >
      {caption && (
        <caption id={captionId} className="sr-only">
          {caption}
        </caption>
      )}
      {children}
    </table>
  );

  return (
    <div className="relative w-full">
      <div ref={edgeRef} aria-hidden className="h-0" />
      {stuck && !(scroll && overflows) ? (
        <div aria-hidden className="pointer-events-none sticky top-0 z-40 h-0">
          <div className="bg-card absolute top-0 left-0 size-2" />
          <div className="bg-card absolute top-0 right-0 size-2" />
          <div className="absolute inset-x-0 top-0 h-2.5 rounded-t-lg border-x border-t" />
        </div>
      ) : null}
      <div
        ref={scroll ? containerRef : undefined}
        data-slot="data-table-container"
        role={scroll && overflows && caption ? "region" : undefined}
        aria-labelledby={scroll && overflows && caption ? captionId : undefined}
        tabIndex={scroll && overflows ? 0 : undefined}
        className={cn(
          "bg-card relative isolate w-full rounded-lg border border-border",
          scroll && overflows
            ? "focus-visible:ring-ring/50 overflow-x-auto outline-none focus-visible:ring-3 focus-visible:ring-inset"
            : "overflow-clip",
        )}
      >
        {table}
      </div>
    </div>
  );
}

function DataTableHeader({ className, ...props }: ComponentProps<"thead">) {
  return <thead role="rowgroup" className={className} {...props} />;
}

function DataTableBody(props: ComponentProps<"tbody">) {
  return <tbody role="rowgroup" {...props} />;
}

interface DataTableRowProps extends ComponentProps<"tr"> {
  highlighted?: boolean;
}

const ROW_HOST =
  "has-data-[slot=data-table-row-trigger]:hover:bg-muted/50 has-data-[slot=data-table-row-trigger]:relative has-data-[slot=data-table-row-trigger]:[&_:is(a,button,input,select,textarea,[role=checkbox]):not([data-slot=data-table-row-trigger])]:relative has-data-[slot=data-table-row-trigger]:[&_:is(a,button,input,select,textarea,[role=checkbox]):not([data-slot=data-table-row-trigger])]:z-10 transition-colors";

function DataTableRow({ className, highlighted, ...props }: DataTableRowProps) {
  return (
    <tr
      role="row"
      data-highlighted={highlighted || undefined}
      className={cn(
        "group/data-table-row data-[state=selected]:bg-muted/50 data-highlighted:bg-muted/50 hover:bg-muted/40 border-b border-border last:border-b-0",
        ROW_HOST,
        className,
      )}
      {...props}
    />
  );
}

type Align = "start" | "center" | "end";

const EDGES =
  "first:ps-[var(--data-table-inset,0.75rem)] last:pe-[var(--data-table-inset,0.75rem)]";

const STICKY =
  "sticky start-0 z-10 bg-[var(--data-table-surface,var(--color-background))] transition-colors group-data-highlighted/data-table-row:bg-[color-mix(in_oklab,var(--color-muted)_50%,var(--data-table-surface,var(--color-background)))] group-data-[state=selected]/data-table-row:bg-[color-mix(in_oklab,var(--color-muted)_50%,var(--data-table-surface,var(--color-background)))] group-hover/data-table-row:bg-[color-mix(in_oklab,var(--color-muted)_50%,var(--data-table-surface,var(--color-background)))]";

const ALIGN: Record<Align, string> = {
  center: "text-center",
  end: "text-end",
  start: "text-start",
};

interface DataTableHeadProps extends Omit<ComponentProps<"th">, "align"> {
  /** @default 'start' */
  align?: Align;
  /** Keeps the column in view while the table scrolls sideways. */
  sticky?: boolean;
}

function DataTableHead({
  align = "start",
  className,
  sticky = false,
  ...props
}: DataTableHeadProps) {
  return (
    <th
      role="columnheader"
      scope="col"
      className={cn(
        "text-muted-foreground bg-card sticky top-0 z-20 h-[var(--data-table-head-height,2.25rem)] px-3 align-middle text-xs font-medium whitespace-nowrap shadow-[inset_0_-1px_0_var(--color-border)]",
        EDGES,
        ALIGN[align],
        sticky && cn(STICKY, "z-30 bg-card"),
        className,
      )}
      {...props}
    />
  );
}

interface DataTableCellProps extends Omit<ComponentProps<"td">, "align"> {
  /** @default 'start' */
  align?: Align;
  primary?: boolean;
  /** Cuts long text with an ellipsis and gives the column the room the others leave. */
  truncate?: boolean;
}

function cellClassName({
  align = "start",
  primary = false,
  truncate = false,
}: Pick<DataTableCellProps, "align" | "primary" | "truncate">) {
  return cn(
    "h-[var(--data-table-cell-height,2.75rem)] whitespace-nowrap px-3 py-[var(--data-table-cell-py,0.5rem)] align-middle",
    EDGES,
    ALIGN[align],
    align === "end" && "whitespace-nowrap tabular-nums",
    truncate && "w-full max-w-0 min-w-32 truncate",
    primary && "font-medium",
  );
}

function DataTableCell({
  align,
  className,
  primary,
  truncate,
  ...props
}: DataTableCellProps) {
  return (
    <td
      role="cell"
      className={cn(cellClassName({ align, primary, truncate }), className)}
      {...props}
    />
  );
}

interface DataTableRowHeadProps extends Omit<ComponentProps<"th">, "align" | "scope"> {
  /** @default 'start' */
  align?: Align;
  primary?: boolean;
  /** Keeps the column in view while the table scrolls sideways. */
  sticky?: boolean;
  /** Cuts long text with an ellipsis and gives the column the room the others leave. */
  truncate?: boolean;
}

function DataTableRowHead({
  align,
  className,
  primary,
  sticky = false,
  truncate,
  ...props
}: DataTableRowHeadProps) {
  return (
    <th
      role="rowheader"
      scope="row"
      className={cn(
        "font-normal",
        cellClassName({ align, primary, truncate }),
        sticky && STICKY,
        className,
      )}
      {...props}
    />
  );
}

export {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableRow,
  DataTableRowHead,
};
export type {
  DataTableCellProps,
  DataTableHeadProps,
  DataTableProps,
  DataTableRowProps,
};
