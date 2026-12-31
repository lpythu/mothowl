// Adapted from Dashboard Blocks (MIT). See LICENSE.md in this directory.
"use client";

import {
  type CellData,
  type Column,
  type ColumnDef,
  type Header,
  type ReactTable,
  type RowData,
  type TableOptions,
  columnFacetingFeature,
  columnFilteringFeature,
  columnVisibilityFeature,
  constructFilterFn,
  createFacetedRowModel,
  createFacetedUniqueValues,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFns,
  globalFilteringFeature,
  metaHelper,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { cn } from "cn";
import type { ComponentProps, ReactNode } from "react";

import { TableSortHeader } from "@/components/common/table-header";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  type DataTableCellProps,
  DataTableHead,
  type DataTableHeadProps,
  DataTableHeader,
  type DataTableProps,
  DataTableRow,
  DataTableRowHead,
} from "@/components/dashboardblocks/table";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/index.tsx";

interface DataTableColumnMeta {
  /** @default 'start' */
  align?: DataTableCellProps["align"];
  cellClassName?: string;
  cellProps?: DataTableCellProps;
  headerProps?: DataTableHeadProps;
  rowHeader?: boolean;
  headerClassName?: string;
  /** A narrow mono `#id` column. */
  idColumn?: boolean;
  label?: string;
  primary?: boolean;
  truncate?: boolean;
}

const filterFn_oneOf = constructFilterFn({
  autoRemove: (value: unknown[] | undefined) => !value?.length,
  filter: (dataValue: unknown, filterValue: unknown[]) => {
    const wanted = new Set(filterValue.map(String));
    return Array.isArray(dataValue)
      ? dataValue.some((value) => wanted.has(String(value)))
      : wanted.has(String(dataValue));
  },
});

const dataTableFeatures = tableFeatures({
  columnFacetingFeature,
  columnFilteringFeature,
  columnMeta: metaHelper<DataTableColumnMeta>(),
  columnVisibilityFeature,
  facetedRowModel: createFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
  filterFns: { ...filterFns, oneOf: filterFn_oneOf },
  filteredRowModel: createFilteredRowModel(),
  globalFilteringFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFns,
  sortedRowModel: createSortedRowModel(),
});

type DataTableFeatures = typeof dataTableFeatures;

type DataTableInstance<TData extends RowData> = ReactTable<
  DataTableFeatures,
  TData
>;

/** Render callbacks return content; keep state and hooks in the components they return. */
type DataTableColumnDef<
  TData extends RowData,
  TValue extends CellData = CellData,
> = ColumnDef<DataTableFeatures, TData, TValue>;

type DataTableColumn<TData extends RowData> = Column<
  DataTableFeatures,
  TData,
  CellData
>;

type UseDataTableOptions<TData extends RowData> = Omit<
  TableOptions<DataTableFeatures, TData>,
  "features"
> & {
  pageSize?: number;
};

function useDataTable<TData extends RowData>({
  initialState,
  pageSize,
  ...options
}: UseDataTableOptions<TData>): DataTableInstance<TData> {
  const paginated =
    pageSize !== undefined ||
    initialState?.pagination !== undefined ||
    options.state?.pagination !== undefined;

  return useTable({
    enableSortingRemoval: false,
    globalFilterFn: "includesString",
    manualPagination: !paginated,
    ...options,
    defaultColumn: { filterFn: "oneOf", ...options.defaultColumn },
    features: dataTableFeatures,
    initialState:
      pageSize === undefined
        ? initialState
        : {
            ...initialState,
            pagination: { pageIndex: 0, ...initialState?.pagination, pageSize },
          },
  });
}

function getColumnLabel<TData extends RowData>(column: DataTableColumn<TData>) {
  const { header, meta } = column.columnDef;
  return meta?.label ?? (typeof header === "string" ? header : column.id);
}

const SORT_DIRECTION = { asc: "ascending", desc: "descending" } as const;

interface DataTableSortButtonProps<TData extends RowData> {
  className?: string;
  column: DataTableColumn<TData>;
}

function DataTableSortButton<TData extends RowData>({
  className,
  column,
}: DataTableSortButtonProps<TData>) {
  "use no memo";
  const sorted = column.getIsSorted();
  return (
    <TableSortHeader
      label={getColumnLabel(column)}
      direction={sorted}
      onToggle={column.getToggleSortingHandler()}
      className={className}
    />
  );
}

interface DataTableColumnHeadProps<TData extends RowData>
  extends Omit<DataTableHeadProps, "align" | "children"> {
  header: Header<DataTableFeatures, TData, CellData>;
}

function DataTableColumnHead<TData extends RowData>({
  className,
  header,
  ...props
}: DataTableColumnHeadProps<TData>) {
  "use no memo";
  const { column } = header;
  const { meta } = column.columnDef;
  const canSort = column.getCanSort();
  const sorted = column.getIsSorted();
  const custom = typeof column.columnDef.header === "function";

  return (
    <DataTableHead
      align={meta?.align}
      aria-sort={
        canSort ? (sorted ? SORT_DIRECTION[sorted] : "none") : undefined
      }
      colSpan={header.colSpan}
      {...meta?.headerProps}
      className={cn(
        meta?.idColumn && ID_COLUMN,
        meta?.headerClassName,
        meta?.headerProps?.className,
        className,
      )}
      {...props}
    >
      {header.isPlaceholder ? null : canSort && !custom ? (
        <DataTableSortButton column={column} />
      ) : typeof column.columnDef.header === "function" ? (
        column.columnDef.header(header.getContext())
      ) : (
        column.columnDef.header
      )}
    </DataTableHead>
  );
}

const ID_COLUMN = "w-16 font-mono tabular-nums text-muted-foreground";

interface DataTableContentProps<TData extends RowData>
  extends Omit<DataTableProps, "children"> {
  /** Read by screen readers only. */
  caption?: ReactNode;
  /** Shown when there are no rows. */
  empty?: ReactNode;
  /** The id of a row to highlight. */
  highlightedRowId?: string | null;
  /** Called when a user clicks a non-interactive part of a row. */
  onRowClick?: (row: TData) => void;
  table: DataTableInstance<TData>;
  headerProps?: ComponentProps<"thead">;
  rowClassName?: string | ((row: TData) => string | undefined);
}

function DataTableContent<TData extends RowData>({
  caption,
  empty,
  highlightedRowId,
  onRowClick,
  headerProps,
  rowClassName,
  table,
  ...props
}: DataTableContentProps<TData>) {
  "use no memo";
  const rows = table.getRowModel().rows;
  const columns = table.getVisibleLeafColumns();

  return (
    <DataTable
      {...props}
      caption={caption}
      className={cn(
        "focus-visible:ring-ring/50 outline-none focus-visible:ring-3 focus-visible:ring-inset",
        props.className,
      )}
    >
      <DataTableHeader {...headerProps}>
        {table.getHeaderGroups().map((group) => (
          <DataTableRow key={group.id}>
            {group.headers.map((header) => (
              <DataTableColumnHead key={header.id} header={header} />
            ))}
          </DataTableRow>
        ))}
      </DataTableHeader>
      <DataTableBody>
        {rows.length > 0 ? (
          rows.map((row) => (
            <DataTableRow
              key={row.id}
              className={typeof rowClassName === "function" ? rowClassName(row.original) : rowClassName}
              data-row-id={row.id}
              data-state={row.getIsSelected() ? "selected" : undefined}
              highlighted={row.id === highlightedRowId}
              onClick={
                onRowClick
                  ? (event) => {
                      const target = event.target as Element | null;
                      if (target?.closest("a,button,input,select,textarea,[role=checkbox]")) return;
                      onRowClick(row.original);
                    }
                  : undefined
              }
            >
              {row.getVisibleCells().map((cell) => {
                const { meta } = cell.column.columnDef;
                const Cell = meta?.rowHeader ? DataTableRowHead : DataTableCell;
                return (
                  <Cell
                    key={cell.id}
                    align={meta?.align}
                    primary={meta?.primary}
                    truncate={meta?.truncate}
                    {...meta?.cellProps}
                    className={cn(
                      meta?.idColumn && ID_COLUMN,
                      meta?.cellClassName,
                      meta?.cellProps?.className,
                    )}
                  >
                    {typeof cell.column.columnDef.cell === "function"
                      ? cell.column.columnDef.cell(cell.getContext())
                      : cell.column.columnDef.cell}
                  </Cell>
                );
              })}
            </DataTableRow>
          ))
        ) : (
          <DataTableRow>
            <DataTableCell
              colSpan={columns.length}
              className="text-muted-foreground h-24 text-center whitespace-normal"
            >
              {empty ?? <DataTableEmpty table={table} />}
            </DataTableCell>
          </DataTableRow>
        )}
      </DataTableBody>
    </DataTable>
  );
}

function getIsFiltered<TData extends RowData>(table: DataTableInstance<TData>) {
  return (
    Boolean(table.state.globalFilter) || table.state.columnFilters.length > 0
  );
}

function resetFilters<TData extends RowData>(table: DataTableInstance<TData>) {
  table.resetGlobalFilter(true);
  table.resetColumnFilters(true);
}

function focusTableNear(control: Element) {
  const block = control.closest("[data-slot='card'], section");
  for (
    let parent = control.parentElement;
    parent;
    parent = parent.parentElement
  ) {
    const table = parent.querySelector<HTMLElement>("[data-slot='data-table']");
    if (table) {
      table.tabIndex = -1;
      table.addEventListener("blur", () => table.removeAttribute("tabindex"), {
        once: true,
      });
      table.focus();
      return;
    }
    if (parent === block) return;
  }
}

function DataTableEmpty<TData extends RowData>({
  table,
}: {
  table: DataTableInstance<TData>;
}) {
  "use no memo";
  const t = useT();
  if (!getIsFiltered(table)) return <span>{t("tableNoMatches")}</span>;
  return (
    <span className="inline-flex flex-col items-center gap-2">
      {t("tableNoMatches")}
      <Button
        variant="outline"
        size="sm"
        className="text-foreground"
        onClick={(event) => {
          focusTableNear(event.currentTarget);
          resetFilters(table);
        }}
      >
        {t("tableClearFilters")}
      </Button>
    </span>
  );
}

export {
  DataTableColumnHead,
  DataTableContent,
  dataTableFeatures,
  DataTableSortButton,
  getColumnLabel,
  useDataTable,
};

export type {
  DataTableColumn,
  DataTableColumnDef,
  DataTableColumnMeta,
  DataTableContentProps,
  DataTableFeatures,
  DataTableInstance,
  UseDataTableOptions,
};
