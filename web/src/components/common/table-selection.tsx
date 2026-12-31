import { CopyIcon } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { toast } from "sonner";

import {
  computeSelectionSummary,
  reconcileSelection,
  retainSelectionIds,
  toggleAllVisibleSelection,
  toggleRowSelection,
  type SelectionMap,
} from "@/components/common/table-selection-state";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useT } from "@/i18n/index.tsx";

export interface TableSelectionController<TData> {
  selectedMap: SelectionMap<TData>;
  selectedIds: string[];
  selectedRows: TData[];
  count: number;
  rowSelectionState: Record<string, true>;
  allVisibleSelected: boolean;
  someVisibleSelected: boolean;
  isSelected: (id: string) => boolean;
  toggleRow: (id: string, checked: boolean, shiftKey?: boolean) => void;
  toggleAllVisible: (checked: boolean) => void;
  clear: () => void;
  retain: (ids: readonly string[]) => void;
}

export function useTableSelection<TData>({
  rows,
  getRowId,
  keepAcrossPages = false,
  resetKey,
}: {
  rows: readonly TData[];
  getRowId: (row: TData, index: number) => string;
  keepAcrossPages?: boolean;
  resetKey?: unknown;
}): TableSelectionController<TData> {
  const [selectedMap, setSelectedMap] = useState<SelectionMap<TData>>({});
  const anchorRef = useRef<string | null>(null);
  const lastResetRef = useRef<unknown>(resetKey);

  const visibleIds = useMemo(() => rows.map((row, idx) => getRowId(row, idx)), [rows, getRowId]);

  useEffect(() => {
    if (!Object.is(lastResetRef.current, resetKey)) {
      lastResetRef.current = resetKey;
      anchorRef.current = null;
      setSelectedMap({});
      return;
    }
    setSelectedMap((cur) => reconcileSelection(cur, rows, visibleIds, keepAcrossPages));
  }, [rows, visibleIds, keepAcrossPages, resetKey]);

  const selectedIds = useMemo(() => Object.keys(selectedMap), [selectedMap]);
  const selectedRows = useMemo(
    () => selectedIds.map((id) => selectedMap[id]).filter((row): row is TData => row !== undefined),
    [selectedIds, selectedMap],
  );
  const rowSelectionState = useMemo(() => {
    const out: Record<string, true> = {};
    for (const id of selectedIds) out[id] = true;
    return out;
  }, [selectedIds]);
  const { allVisibleSelected, someVisibleSelected } = useMemo(
    () => computeSelectionSummary(selectedMap, visibleIds),
    [selectedMap, visibleIds],
  );

  const isSelected = useCallback((id: string) => Object.hasOwn(selectedMap, id), [selectedMap]);

  const toggleRow = useCallback(
    (id: string, checked: boolean, shiftKey = false) => {
      setSelectedMap((cur) => {
        const res = toggleRowSelection(cur, rows, visibleIds, id, checked, anchorRef.current, shiftKey);
        anchorRef.current = res.anchor;
        return res.next;
      });
    },
    [rows, visibleIds],
  );

  const toggleAllVisible = useCallback(
    (checked: boolean) => {
      setSelectedMap((cur) => toggleAllVisibleSelection(cur, rows, visibleIds, checked));
    },
    [rows, visibleIds],
  );

  const clear = useCallback(() => {
    anchorRef.current = null;
    setSelectedMap({});
  }, []);

  const retain = useCallback((ids: readonly string[]) => {
    anchorRef.current = null;
    setSelectedMap((cur) => retainSelectionIds(cur, ids));
  }, []);

  return {
    selectedMap,
    selectedIds,
    selectedRows,
    count: selectedIds.length,
    rowSelectionState,
    allVisibleSelected,
    someVisibleSelected,
    isSelected,
    toggleRow,
    toggleAllVisible,
    clear,
    retain,
  };
}

export function TableSelectHead({
  checked,
  indeterminate,
  disabled,
  onToggle,
}: {
  checked: boolean;
  indeterminate: boolean;
  disabled?: boolean;
  onToggle: (checked: boolean) => void;
}) {
  const t = useT();
  return (
    <span className="inline-flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
      <Checkbox
        aria-label={t("planSelectPage")}
        checked={checked}
        indeterminate={indeterminate}
        disabled={disabled}
        onCheckedChange={(yes) => onToggle(yes === true)}
      />
    </span>
  );
}

export function TableSelectCell({
  id,
  checked,
  disabled,
  onToggle,
}: {
  id: string;
  checked: boolean;
  disabled?: boolean;
  onToggle: (checked: boolean, shiftKey: boolean) => void;
}) {
  const t = useT();
  const shiftRef = useRef(false);
  return (
    <span
      className="inline-flex items-center justify-center select-none"
      onMouseDown={(e) => {
        if (e.shiftKey) e.preventDefault();
      }}
      onPointerDown={(e) => {
        shiftRef.current = e.shiftKey;
      }}
      onClick={(e) => {
        shiftRef.current = e.shiftKey;
        e.stopPropagation();
      }}
    >
      <Checkbox
        aria-label={t("planSelectRow", { id })}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(yes) => {
          const shift = shiftRef.current;
          shiftRef.current = false;
          onToggle(yes === true, shift);
        }}
      />
    </span>
  );
}

function escapeAttr(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function readRowDomText(container: HTMLElement | null, id: string): string | null {
  if (!container) return null;
  const tr = container.querySelector<HTMLTableRowElement>(`tr[data-row-id="${escapeAttr(id)}"]`);
  if (!tr) return null;
  const parts: string[] = [];
  const cells = Array.from(tr.children);
  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    if (!cell) continue;
    if (i === 0 && cell.querySelector("[role='checkbox']")) continue;
    const text = (cell.textContent ?? "").replace(/\s+/g, " ").trim();
    if (!text) continue;
    parts.push(text);
  }
  return parts.length ? parts.join("\t") : null;
}

export function CopySelectedButton<TData>({
  rows,
  rowIds,
  containerRef,
  copyRow,
}: {
  rows: readonly TData[];
  rowIds: readonly string[];
  containerRef: RefObject<HTMLDivElement | null>;
  copyRow?: (row: TData) => string;
}) {
  const t = useT();
  async function handleCopy() {
    const lines = rows.map((row, idx) => {
      if (copyRow) return copyRow(row);
      const id = rowIds[idx] ?? "";
      return readRowDomText(containerRef.current, id) ?? id;
    });
    const payload = lines.filter(Boolean).join("\n");
    try {
      await navigator.clipboard.writeText(payload);
      toast.success(t("tableCopiedRows", { n: rows.length }));
    } catch {
      toast.error(t("loadError"));
    }
  }
  return (
    <Button type="button" size="sm" variant="outline" onClick={() => void handleCopy()}>
      <CopyIcon aria-hidden />
      {t("tableCopySelected")}
    </Button>
  );
}
