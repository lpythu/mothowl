import type { ComponentProps, ReactNode } from "react";
import { cn } from "cn";
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon, FilterIcon } from "lucide-react";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const triggerClass =
  "-mx-2 inline-flex h-7 w-auto min-w-0 items-center gap-1.5 rounded-md border-0 bg-transparent px-2 text-xs font-medium text-muted-foreground shadow-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring dark:bg-transparent dark:hover:bg-muted";

/** A column header that filters its column; `multiple` picks several values at once. */
export function TableFilterHeader(
  props: {
    label: string;
    active: boolean;
    summary?: string;
    children: ReactNode;
  } & (
    | { multiple?: false; value: string; onValueChange: (value: string) => void }
    | { multiple: true; value: string[]; onValueChange: (value: string[]) => void }
  ),
) {
  const { label, active, summary, children } = props;
  const title = active && summary ? `${label}: ${summary}` : label;
  const body = (
    <>
      <SelectTrigger
        size="sm"
        className={cn(triggerClass, active && "bg-accent text-foreground")}
        aria-label={title}
        title={title}
        icon={<FilterIcon aria-hidden className={cn("size-3.5", active && "fill-current/20")} />}
      >
        <SelectValue>
          <span>{label}</span>
          {active && summary ? <span className="max-w-28 truncate font-normal">· {summary}</span> : null}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>{children}</SelectContent>
    </>
  );
  return props.multiple ? (
    <Select
      multiple
      value={props.value}
      onValueChange={(next) => props.onValueChange(Array.isArray(next) ? next.map(String) : [])}
    >
      {body}
    </Select>
  ) : (
    <Select
      value={props.value}
      onValueChange={(next) => {
        if (next != null) props.onValueChange(String(next));
      }}
    >
      {body}
    </Select>
  );
}

export type TableFilterOption = { value: string; label: string; icon?: ReactNode; count?: number };

const ALL = "__all__";

/** A column header that filters its column to one of `options`, or all of them; counts show beside each. */
export function TableOptionsFilter({
  label,
  allLabel,
  value,
  options,
  onChange,
}: {
  label: string;
  allLabel: string;
  value: string;
  options: TableFilterOption[];
  onChange: (value: string) => void;
}) {
  const current = options.find((option) => option.value === value);
  const shown = value && !current ? [...options, { value, label: value }] : options;
  return (
    <TableFilterHeader
      label={label}
      value={value || ALL}
      active={Boolean(value)}
      summary={current?.label ?? value}
      onValueChange={(next) => onChange(next === ALL ? "" : next)}
    >
      <SelectItem value={ALL}>{allLabel}</SelectItem>
      {shown.map((option) => (
        <SelectItem key={option.value} value={option.value}>
          {option.icon}
          <span className="min-w-0 flex-1 truncate">{option.label}</span>
          {option.count !== undefined ? (
            <span className="pl-3 text-xs text-muted-foreground tabular-nums">{option.count}</span>
          ) : null}
        </SelectItem>
      ))}
    </TableFilterHeader>
  );
}

export function TableSortHeader({
  label,
  direction,
  onToggle,
  ariaLabel,
  className,
}: {
  label: ReactNode;
  direction?: "asc" | "desc" | false;
  onToggle: ComponentProps<"button">["onClick"];
  className?: string;
  ariaLabel?: string;
}) {
  const Icon = direction === "asc" ? ArrowUpIcon : direction === "desc" ? ArrowDownIcon : ArrowUpDownIcon;
  return (
    <button
      type="button"
      className={cn(triggerClass, direction && "text-foreground", className)}
      onClick={onToggle}
      aria-label={ariaLabel}
    >
      {label}
      <Icon aria-hidden className={cn("size-3.5", !direction && "opacity-50")} />
    </button>
  );
}
