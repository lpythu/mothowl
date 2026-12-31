// Adapted from Dashboard Blocks data-table-06 (MIT). See ../dashboardblocks/LICENSE.md.
import type { RowData } from "@tanstack/react-table";
import { useCallback, useMemo, useRef, type ComponentProps, type ReactNode } from "react";

import { SelectionBar } from "@/components/common/selection-bar";
import { TableGroupTabs, type TableGroupTabsProps } from "@/components/common/table-group-tabs";
import {
  CopySelectedButton,
  TableSelectCell,
  TableSelectHead,
  useTableSelection,
} from "@/components/common/table-selection";
import {
  DataTableContent,
  useDataTable,
  type DataTableColumnDef,
  type UseDataTableOptions,
} from "@/components/dashboardblocks/data-table";
import type { DataTableProps as TableStyleProps } from "@/components/dashboardblocks/table";

interface DataTableSelectionContext<TData extends RowData> {
  selectedRows: TData[];
  selectedIds: string[];
  clear: () => void;
  retain: (ids: readonly string[]) => void;
}

interface DataTableProps<TData extends RowData> extends Omit<TableStyleProps, "children"> {
  columns: DataTableColumnDef<TData>[];
  data: TData[];
  empty?: ReactNode;
  getRowId?: UseDataTableOptions<TData>["getRowId"];
  headerProps?: ComponentProps<"thead">;
  /** Highlighted row id. */
  highlightedRowId?: string | null;
  /** Initial table state, e.g. default sorting column. */
  initialState?: UseDataTableOptions<TData>["initialState"];
  /** Optional click handler invoked when clicking a non-interactive area of a row. */
  onRowClick?: (row: TData) => void;
  rowClassName?: string | ((row: TData) => string | undefined);
  /** Render Column-0 multi-select checkboxes and SelectionBar. @default true */
  selectable?: boolean;
  /** Keep selected rows when data changes across server pages. @default false */
  keepSelectionAcrossPages?: boolean;
  /** Clear selection whenever this key changes. */
  selectionResetKey?: unknown;
  /** Optional hint rendered in the SelectionBar beside the selection count. */
  selectionNote?: (rows: TData[]) => ReactNode;
  /** Domain bulk actions rendered inside the SelectionBar before Copy. */
  selectionActions?: (ctx: DataTableSelectionContext<TData>) => ReactNode;
  /** Formats one selected row for the default Copy Selected action. */
  copyRow?: (row: TData) => string;
  /** Hide the default TSV Copy Selected button when custom actions suffice. @default false */
  hideCopyAction?: boolean;
  /** Optional Chrome-style group tabs docked along the table's top border. */
  groupTabs?: TableGroupTabsProps;
}

function DataTable<TData extends RowData>({
  columns,
  data,
  getRowId,
  initialState,
  selectable = true,
  keepSelectionAcrossPages = false,
  selectionResetKey,
  selectionNote,
  selectionActions,
  copyRow,
  hideCopyAction = false,
  groupTabs,
  ...props
}: DataTableProps<TData>) {
  const boxRef = useRef<HTMLDivElement>(null);
  const hasManualSelect = columns.some((col) => col.id === "select");
  const enableSelect = selectable && !hasManualSelect;

  const resolveId = useCallback(
    (row: TData, index: number) => (getRowId ? getRowId(row, index) : String(index)),
    [getRowId],
  );

  const selection = useTableSelection({
    rows: data,
    getRowId: resolveId,
    keepAcrossPages: keepSelectionAcrossPages,
    resetKey: selectionResetKey,
  });

  const finalColumns = useMemo<DataTableColumnDef<TData>[]>(() => {
    if (!enableSelect) return columns;
    const selectCol: DataTableColumnDef<TData> = {
      id: "select",
      enableSorting: false,
      enableHiding: false,
      header: () => (
        <TableSelectHead
          checked={selection.allVisibleSelected}
          indeterminate={selection.someVisibleSelected}
          disabled={data.length === 0}
          onToggle={selection.toggleAllVisible}
        />
      ),
      cell: ({ row }) => (
        <TableSelectCell
          id={row.id}
          checked={selection.isSelected(row.id)}
          onToggle={(checked, shiftKey) => selection.toggleRow(row.id, checked, shiftKey)}
        />
      ),
      meta: {
        headerClassName: "w-10 pr-1",
        cellClassName: "w-10 pr-1",
      },
    };
    return [selectCol, ...columns];
  }, [enableSelect, columns, data.length, selection]);

  const table = useDataTable({
    columns: finalColumns,
    data,
    getRowId,
    initialState,
    enableRowSelection: enableSelect,
    ...(enableSelect ? { state: { rowSelection: selection.rowSelectionState } } : {}),
  });

  const bar = enableSelect ? (
    <SelectionBar
      count={selection.count}
      note={selection.count > 0 ? selectionNote?.(selection.selectedRows) : undefined}
      onClear={selection.clear}
    >
      {selection.count > 0
        ? selectionActions?.({
            selectedRows: selection.selectedRows,
            selectedIds: selection.selectedIds,
            clear: selection.clear,
            retain: selection.retain,
          })
        : null}
      {!hideCopyAction && selection.count > 0 ? (
        <CopySelectedButton
          rows={selection.selectedRows}
          rowIds={selection.selectedIds}
          containerRef={boxRef}
          copyRow={copyRow}
        />
      ) : null}
    </SelectionBar>
  ) : null;

  const tabs = groupTabs ? <TableGroupTabs {...groupTabs} /> : null;

  if (!enableSelect && !tabs) {
    return <DataTableContent table={table} {...props} />;
  }

  return (
    <div ref={boxRef} className="relative w-full">
      {bar}
      {tabs}
      <DataTableContent table={table} {...props} />
    </div>
  );
}

export { DataTable, type DataTableProps, type DataTableSelectionContext };
