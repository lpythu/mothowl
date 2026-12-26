import { AlertTriangleIcon, CheckCircle2Icon, ShieldAlertIcon, ShieldCheckIcon, ShieldOffIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { useT } from "../i18n/index.tsx";

export function StatusBadge({ status }: { status: string }) {
  const t = useT();
  const norm = status.toLowerCase();
  if (norm === "pass" || norm === "approved" || norm === "ok") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
        <CheckCircle2Icon className="size-3" />
        {norm === "approved" ? t("statusApproved") : t("statusPass")}
      </span>
    );
  }
  if (norm === "fail" || norm === "rejected" || norm === "error") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-destructive/12 px-2 py-0.5 text-[11px] font-medium text-destructive">
        <AlertTriangleIcon className="size-3" />
        {norm === "rejected" ? t("statusRejected") : t("statusFail")}
      </span>
    );
  }
  if (norm === "pending") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
        {t("statusPending")}
      </span>
    );
  }
  if (norm === "cancelled") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
        {t("statusCancelled")}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
      {t("statusSkip")}
    </span>
  );
}

export function TierBadge({ level }: { level: string }) {
  const norm = level.toUpperCase();
  if (norm === "BLOCKED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-destructive/30 bg-destructive/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-destructive">
        <ShieldOffIcon className="size-3" />
        BLOCKED
      </span>
    );
  }
  if (norm === "L3_HUMAN_APPROVAL") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/35 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-amber-700 dark:text-amber-300">
        <ShieldAlertIcon className="size-3" />
        L3
      </span>
    );
  }
  if (norm === "L2_GITOPS_PR") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-primary/30 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-primary">
        L2
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
      <ShieldCheckIcon className="size-3" />
      {norm === "L1_SAFE_HEAL" ? "L1" : "L0"}
    </span>
  );
}

export function ItemLink({ itemId }: { itemId: number | null | undefined }) {
  const t = useT();
  if (!itemId) return <span className="text-xs text-muted-foreground">—</span>;
  return (
    <Link
      to={`/items/${itemId}`}
      aria-label={t("itemLinkLabel", { id: itemId })}
      className="inline-flex items-center rounded-md border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-xs font-medium text-foreground hover:border-ring hover:bg-accent"
    >
      I-{itemId}
    </Link>
  );
}

export function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground transition-colors hover:bg-accent disabled:opacity-50"
    >
      {children}
    </button>
  );
}
