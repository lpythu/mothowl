import { Tabs } from "@base-ui/react/tabs";
import { cn } from "cn";
import { ChevronDownIcon } from "lucide-react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import {
  orderTabs,
  tabLayout,
  type TabMeasurements,
  type TableGroupTabSpec,
} from "@/components/common/table-group-tabs-layout";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useT } from "@/i18n/index.tsx";

const TAB_GAP = 4;

export interface TableGroupTabItem extends TableGroupTabSpec {
  readonly label: ReactNode;
  readonly title?: string;
  readonly icon?: ReactNode;
  readonly count?: number | string;
}

export interface TableGroupTabsProps {
  readonly items: readonly TableGroupTabItem[];
  readonly value: string;
  readonly onValueChange: (id: string) => void;
  readonly "aria-label"?: string;
  readonly className?: string;
}

function useTabMeasurements(items: readonly TableGroupTabItem[]) {
  const root = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [sizes, setSizes] = useState<TabMeasurements | null>(null);

  useLayoutEffect(() => {
    const container = root.current;
    const measurement = rail.current;
    if (!container || !measurement) return;
    let available = container.getBoundingClientRect().width;

    const measure = () => {
      const widths = Object.fromEntries(
        Array.from(
          measurement.querySelectorAll<HTMLElement>("[data-measure-tab]"),
          (el) => [el.dataset.measureTab!, Math.ceil(el.getBoundingClientRect().width)],
        ),
      );
      const overflowEl = measurement.querySelector<HTMLElement>("[data-measure-overflow]");
      const trigger = overflowEl ? Math.ceil(overflowEl.getBoundingClientRect().width) : 0;
      const next: TabMeasurements = { available, widths, trigger, gap: TAB_GAP };
      setSizes((prev) =>
        prev &&
        prev.available === next.available &&
        prev.trigger === next.trigger &&
        Object.keys(next.widths).length === Object.keys(prev.widths).length &&
        Object.entries(next.widths).every(([k, v]) => prev.widths[k] === v)
          ? prev
          : next,
      );
    };

    measure();
    const observer = new ResizeObserver((entries) => {
      const entry = entries.find((e) => e.target === container);
      if (entry) available = entry.contentRect.width;
      measure();
    });
    observer.observe(container);
    observer.observe(measurement);
    return () => observer.disconnect();
  }, [items]);

  return { root, rail, sizes };
}

const TAB_BASE_CLASS =
  "group/table-tab relative inline-flex max-w-52 shrink-0 cursor-pointer items-center gap-1.5 rounded-t-lg border border-b-0 px-3 text-xs font-medium whitespace-nowrap outline-none select-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-3.5 [&_svg]:shrink-0";

function TabInner({ item }: { item: TableGroupTabItem }) {
  return (
    <>
      {item.icon ? (
        <span className="inline-flex shrink-0 items-center text-muted-foreground group-data-active/table-tab:text-foreground">
          {item.icon}
        </span>
      ) : null}
      <span className="min-w-0 truncate">{item.label}</span>
      {item.count !== undefined ? (
        <span className="inline-flex h-4.5 min-w-4.5 shrink-0 items-center justify-center rounded-full bg-muted px-1.5 text-[11px] leading-none font-medium text-muted-foreground tabular-nums group-hover/table-tab:bg-background/80 group-data-active/table-tab:bg-primary/12 group-data-active/table-tab:text-primary">
          {item.count}
        </span>
      ) : null}
    </>
  );
}

/** Browser-style card tabs docked along the top edge of a DataTable. */
export function TableGroupTabs({
  items,
  value,
  onValueChange,
  "aria-label": ariaLabel,
  className,
}: TableGroupTabsProps) {
  const t = useT();
  const [promoted, setPromoted] = useState<readonly string[]>([]);
  const { root, rail, sizes } = useTabMeasurements(items);
  const ordered = orderTabs(items, promoted);
  const { visible, overflow } = tabLayout({ items: ordered, activeId: value, sizes });
  const moreLabel = t("tableMoreGroups");
  const label = ariaLabel || t("tableGroupTabs");

  if (items.length <= 1) return null;

  const selectOverflow = (id: string) => {
    setPromoted((prev) => [
      id,
      ...prev.filter((key) => key !== id && items.some((item) => item.id === key)),
    ]);
    onValueChange(id);
  };

  return (
    <div
      ref={root}
      data-slot="table-group-tabs"
      className={cn("relative z-10 -mb-px flex w-full min-w-0 items-end pl-2 pr-2", className)}
      style={{ gap: TAB_GAP }}
    >
      <Tabs.Root
        value={value}
        onValueChange={(next) => {
          if (next !== null && next !== undefined) onValueChange(String(next));
        }}
        className="min-w-0"
      >
        <Tabs.List
          activateOnFocus
          aria-label={label}
          className="flex min-w-0 items-end"
          style={{ gap: TAB_GAP }}
        >
          {visible.map((item) => (
            <Tabs.Tab
              key={item.id}
              value={item.id}
              title={item.title ?? (typeof item.label === "string" ? item.label : undefined)}
              className={cn(
                TAB_BASE_CLASS,
                "mb-px h-[31px] border-transparent bg-muted/45 text-muted-foreground hover:border-border/60 hover:bg-muted/80 hover:text-foreground",
                "data-active:z-20 data-active:mb-0 data-active:h-8 data-active:border-border data-active:bg-card data-active:text-foreground data-active:hover:border-border data-active:hover:bg-card",
                "data-active:after:pointer-events-none data-active:after:absolute data-active:after:inset-x-0 data-active:after:-bottom-[2px] data-active:after:h-[3px] data-active:after:bg-card",
              )}
            >
              <TabInner item={item} />
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs.Root>

      {overflow.length > 0 ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={moreLabel}
                title={moreLabel}
                className="mb-px h-[31px] shrink-0 gap-1 rounded-t-lg rounded-b-none border border-b-0 border-transparent bg-muted/45 px-2 text-xs text-muted-foreground hover:border-border/60 hover:bg-muted/80 hover:text-foreground"
              />
            }
          >
            <span className="tabular-nums">+{overflow.length}</span>
            <ChevronDownIcon className="size-3.5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuRadioGroup value={value} onValueChange={(id: string) => selectOverflow(id)}>
              {overflow.map((item) => (
                <DropdownMenuRadioItem key={item.id} value={item.id} closeOnClick>
                  {item.icon ? (
                    <span className="inline-flex shrink-0 items-center text-muted-foreground">
                      {item.icon}
                    </span>
                  ) : null}
                  <span className="min-w-0 truncate">{item.label}</span>
                  {item.count !== undefined ? (
                    <span className="ml-auto pl-4 text-xs text-muted-foreground tabular-nums">
                      {item.count}
                    </span>
                  ) : null}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}

      <div
        ref={rail}
        aria-hidden="true"
        inert
        className="pointer-events-none fixed top-0 left-0 flex w-max invisible"
        style={{ gap: TAB_GAP }}
      >
        {items.map((item) => (
          <span key={item.id} data-measure-tab={item.id} className={cn(TAB_BASE_CLASS, "h-8")}>
            <TabInner item={item} />
          </span>
        ))}
        <span
          data-measure-overflow=""
          className="inline-flex h-[31px] shrink-0 items-center gap-1 px-2 text-xs font-medium"
        >
          <span>+{items.length}</span>
          <ChevronDownIcon className="size-3.5" />
        </span>
      </div>
    </div>
  );
}
