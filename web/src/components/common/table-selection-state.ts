/** Pure multi-select state transitions shared by DataTable and custom record tables. */

export type SelectionMap<TData> = Record<string, TData>;

export function computeSelectionSummary<TData>(
  selected: SelectionMap<TData>,
  visibleIds: readonly string[],
) {
  let visibleSelected = 0;
  for (const id of visibleIds) {
    if (Object.hasOwn(selected, id)) visibleSelected++;
  }
  const allVisibleSelected = visibleIds.length > 0 && visibleSelected === visibleIds.length;
  const someVisibleSelected = visibleSelected > 0 && !allVisibleSelected;
  return {
    visibleSelected,
    allVisibleSelected,
    someVisibleSelected,
  };
}

export function toggleRowSelection<TData>(
  current: SelectionMap<TData>,
  rows: readonly TData[],
  visibleIds: readonly string[],
  targetId: string,
  checked: boolean,
  anchorId: string | null,
  shiftKey: boolean,
): { next: SelectionMap<TData>; anchor: string } {
  const next: SelectionMap<TData> = { ...current };
  const targetIdx = visibleIds.indexOf(targetId);
  const anchorIdx = anchorId == null ? -1 : visibleIds.indexOf(anchorId);
  if (shiftKey && anchorIdx >= 0 && targetIdx >= 0) {
    const start = Math.min(anchorIdx, targetIdx);
    const end = Math.max(anchorIdx, targetIdx);
    for (let i = start; i <= end; i++) {
      const id = visibleIds[i];
      const row = rows[i];
      if (id === undefined || row === undefined) continue;
      if (checked) next[id] = row;
      else delete next[id];
    }
  } else if (targetIdx >= 0) {
    const row = rows[targetIdx];
    if (checked && row !== undefined) next[targetId] = row;
    else delete next[targetId];
  } else if (!checked) {
    delete next[targetId];
  }
  return { next, anchor: targetId };
}

export function toggleAllVisibleSelection<TData>(
  current: SelectionMap<TData>,
  rows: readonly TData[],
  visibleIds: readonly string[],
  checked: boolean,
): SelectionMap<TData> {
  const next: SelectionMap<TData> = { ...current };
  for (let i = 0; i < visibleIds.length; i++) {
    const id = visibleIds[i];
    const row = rows[i];
    if (id === undefined) continue;
    if (checked && row !== undefined) next[id] = row;
    else delete next[id];
  }
  return next;
}

export function reconcileSelection<TData>(
  current: SelectionMap<TData>,
  rows: readonly TData[],
  visibleIds: readonly string[],
  keepAcrossPages: boolean,
): SelectionMap<TData> {
  const currentKeys = Object.keys(current);
  if (currentKeys.length === 0) return current;
  const byId = new Map<string, TData>();
  for (let i = 0; i < visibleIds.length; i++) {
    const id = visibleIds[i];
    const row = rows[i];
    if (id !== undefined && row !== undefined) byId.set(id, row);
  }

  let changed = false;
  const next: SelectionMap<TData> = {};
  for (const id of currentKeys) {
    if (byId.has(id)) {
      const latest = byId.get(id) as TData;
      next[id] = latest;
      if (latest !== current[id]) changed = true;
    } else if (keepAcrossPages) {
      const kept = current[id];
      if (kept !== undefined) next[id] = kept;
    } else {
      changed = true;
    }
  }
  return changed ? next : current;
}

export function retainSelectionIds<TData>(
  current: SelectionMap<TData>,
  keepIds: readonly string[],
): SelectionMap<TData> {
  const keep = new Set(keepIds);
  const next: SelectionMap<TData> = {};
  for (const id of Object.keys(current)) {
    const row = current[id];
    if (keep.has(id) && row !== undefined) next[id] = row;
  }
  return next;
}
