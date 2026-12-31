export interface TableGroupTabSpec {
  readonly id: string;
  readonly pinned?: boolean;
}

export interface TabMeasurements {
  readonly available: number;
  readonly widths: Readonly<Record<string, number>>;
  readonly trigger: number;
  readonly gap: number;
}

/** Pinned tabs stay first; overflow selections move right after pinned tabs while keeping relative order. */
export function orderTabs<T extends TableGroupTabSpec>(
  items: readonly T[],
  promoted: readonly string[],
): T[] {
  const fixed = items.filter((item) => item.pinned);
  const movable = items.filter((item) => !item.pinned);
  const selected = promoted.flatMap((id) => movable.filter((item) => item.id === id));
  return [...fixed, ...selected, ...movable.filter((item) => !promoted.includes(item.id))];
}

export function visibleTabCount<T extends TableGroupTabSpec>(
  items: readonly T[],
  sizes: TabMeasurements,
): number {
  const total =
    items.reduce((width, item) => width + (sizes.widths[item.id] ?? 0), 0) +
    Math.max(0, items.length - 1) * sizes.gap;
  if (total <= sizes.available) return items.length;
  const available = sizes.available - sizes.trigger - sizes.gap;
  let used = 0;
  let count = 0;
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item) continue;
    const itemWidth = sizes.widths[item.id] ?? 0;
    const nextUsed = used + (i > 0 ? sizes.gap : 0) + itemWidth;
    if (nextUsed > available) break;
    used = nextUsed;
    count += 1;
  }
  return count;
}

export function tabLayout<T extends TableGroupTabSpec>(options: {
  readonly items: readonly T[];
  readonly activeId: string;
  readonly sizes: TabMeasurements | null;
}): { visible: readonly T[]; overflow: readonly T[] } {
  const { items, activeId, sizes } = options;
  if (!sizes) return { visible: items, overflow: [] };
  const count = visibleTabCount(items, sizes);
  const activeHidden = items.slice(count).some((item) => item.id === activeId);
  const ordered = activeHidden ? orderTabs(items, [activeId]) : items;
  const visibleCount = visibleTabCount(ordered, sizes);
  return { visible: ordered.slice(0, visibleCount), overflow: ordered.slice(visibleCount) };
}
