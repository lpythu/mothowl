import { useCallback, useMemo, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";

import type { TableFilterOption } from "@/components/common/table-header";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/index.tsx";

export const ALL_STATUS_PARAM = "all";
export const OPEN_STATUS_VALUE = "open";

/**
 * URL-backed faceted filter state preserving unrelated params (e.g. `?item=<id>`).
 * The status column defaults to `"open"` when absent; `"all"` displays every row.
 */
export function useTableUrlFilters<K extends string>({
  keys,
  statusKey,
  prefix = "",
  defaultStatus = OPEN_STATUS_VALUE,
}: {
  keys: readonly K[];
  statusKey: K;
  prefix?: string;
  defaultStatus?: string;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const qParamName = `${prefix}q`;
  const q = searchParams.get(qParamName) ?? "";

  const filters = useMemo(() => {
    const out = {} as Record<K, string>;
    for (const key of keys) {
      const raw = searchParams.get(`${prefix}${key}`);
      if (key === statusKey) {
        out[key] = raw === null ? defaultStatus : raw === ALL_STATUS_PARAM ? "" : raw;
      } else {
        out[key] = raw ?? "";
      }
    }
    return out;
  }, [keys, statusKey, prefix, defaultStatus, searchParams]);

  const updateUrl = useCallback(
    (mutate: (next: URLSearchParams) => void) => {
      setSearchParams(
        (current) => {
          // React Router's updater can receive a stale closure between rapid updates;
          // read window.location.search so concurrent filter/item params never clobber.
          const next = new URLSearchParams(
            typeof window !== "undefined" ? window.location.search : current.toString(),
          );
          mutate(next);
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setQ = useCallback(
    (nextValue: string) => {
      updateUrl((next) => {
        if (nextValue) next.set(qParamName, nextValue);
        else next.delete(qParamName);
      });
    },
    [qParamName, updateUrl],
  );

  const setFilter = useCallback(
    (key: K, nextValue: string) => {
      const paramName = `${prefix}${key}`;
      updateUrl((next) => {
        if (key === statusKey) {
          if (!nextValue) next.set(paramName, ALL_STATUS_PARAM);
          else if (nextValue === defaultStatus) next.delete(paramName);
          else next.set(paramName, nextValue);
        } else {
          if (nextValue) next.set(paramName, nextValue);
          else next.delete(paramName);
        }
      });
    },
    [prefix, statusKey, defaultStatus, updateUrl],
  );

  const showAll = useCallback(() => {
    updateUrl((next) => {
      next.delete(qParamName);
      for (const key of keys) {
        const paramName = `${prefix}${key}`;
        if (key === statusKey) next.set(paramName, ALL_STATUS_PARAM);
        else next.delete(paramName);
      }
    });
  }, [keys, prefix, qParamName, statusKey, updateUrl]);

  const resetFilters = useCallback(
    (openCount?: number, totalCount?: number) => {
      updateUrl((next) => {
        next.delete(qParamName);
        for (const key of keys) {
          const paramName = `${prefix}${key}`;
          if (key === statusKey) {
            if (openCount === 0 && (totalCount ?? 0) > 0) {
              next.set(paramName, ALL_STATUS_PARAM);
            } else {
              next.delete(paramName);
            }
          } else {
            next.delete(paramName);
          }
        }
      });
    },
    [keys, prefix, qParamName, statusKey, updateUrl],
  );

  const hasOtherFilters =
    Boolean(q.trim()) || keys.some((key) => key !== statusKey && Boolean(filters[key]));
  const openOnlyActive = filters[statusKey] === defaultStatus && !hasOtherFilters;

  return {
    q,
    setQ,
    filters,
    setFilter,
    hasOtherFilters,
    openOnlyActive,
    showAll,
    resetFilters,
  };
}

export function tally(values: Iterable<string | null | undefined>): Map<string, number> {
  const counts = new Map<string, number>();
  for (const raw of values) {
    if (typeof raw !== "string") continue;
    const value = raw.trim();
    if (!value) continue;
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

export function optionsFromCounts(
  counts: Map<string, number>,
  labelOf: (value: string) => string = (value) => value,
  iconOf?: (value: string) => ReactNode,
): TableFilterOption[] {
  return [...counts.entries()]
    .map(([rawValue, count]) => {
      const value = String(rawValue);
      const rawLabel = labelOf(value);
      const label = typeof rawLabel === "string" ? rawLabel : String(rawLabel ?? value);
      return {
        value,
        label,
        count,
        ...(iconOf ? { icon: iconOf(value) } : {}),
      };
    })
    .sort((a, b) => a.label.localeCompare(b.label));
}

export function TableEmptyState({
  totalCount,
  openOnlyActive,
  emptyLabel,
  onShowAll,
  onReset,
}: {
  totalCount: number;
  openOnlyActive: boolean;
  emptyLabel: string;
  onShowAll: () => void;
  onReset: () => void;
}) {
  const t = useT();
  if (totalCount === 0) {
    return <span>{emptyLabel}</span>;
  }
  if (openOnlyActive) {
    return (
      <span className="inline-flex flex-col items-center gap-2 py-2">
        <span>{t("tableNoOpenRows", { total: totalCount })}</span>
        <Button type="button" variant="outline" size="sm" className="text-foreground" onClick={onShowAll}>
          {t("tableShowAll", { total: totalCount })}
        </Button>
      </span>
    );
  }
  return (
    <span className="inline-flex flex-col items-center gap-2 py-2">
      <span>{t("tableNoMatches")}</span>
      <Button type="button" variant="outline" size="sm" className="text-foreground" onClick={onReset}>
        {t("tableClearFilters")}
      </Button>
    </span>
  );
}
