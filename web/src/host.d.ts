declare module "*.css";

declare module "@acahti/host/session" {
  export type HostMe = {
    user: string;
    org: string;
    admin: boolean;
    site_admin?: boolean;
    git_name?: string;
    git_email?: string;
  };
  export function useSession(): {
    me: HostMe | null;
    ready: boolean;
    refresh: () => Promise<HostMe | null>;
    clear: () => void;
  };
}

declare module "@acahti/host/i18n" {
  export function useLocale(): "en" | "zh";
  export function useSetLocale(): (locale: "en" | "zh") => void;
}

declare module "@acahti/host/sidebar" {
  import type { ComponentProps, ReactElement } from "react";
  type Render = { render?: ReactElement };
  export function useSidebar(): {
    state: "expanded" | "collapsed";
    isMobile: boolean;
    setOpenMobile: (open: boolean) => void;
  };
  export function SidebarGroup(props: ComponentProps<"div">): ReactElement;
  export function SidebarGroupAction(props: ComponentProps<"button"> & Render): ReactElement;
  export function SidebarGroupContent(props: ComponentProps<"div">): ReactElement;
  export function SidebarGroupLabel(props: ComponentProps<"div"> & Render): ReactElement;
  export function SidebarMenu(props: ComponentProps<"ul">): ReactElement;
  export function SidebarMenuAction(
    props: ComponentProps<"button"> & Render & { showOnHover?: boolean },
  ): ReactElement;
  export function SidebarMenuBadge(props: ComponentProps<"div">): ReactElement;
  export function SidebarMenuButton(
    props: ComponentProps<"button"> &
      Render & {
        isActive?: boolean;
        tooltip?: string;
        size?: "default" | "sm" | "lg";
        variant?: "default" | "outline";
      },
  ): ReactElement;
  export function SidebarMenuItem(props: ComponentProps<"li">): ReactElement;
  export function SidebarMenuSkeleton(props: ComponentProps<"div"> & { showIcon?: boolean }): ReactElement;
  export function SidebarSeparator(props: ComponentProps<"div">): ReactElement;
  export function SidebarLoadState(props: { loading: boolean; error?: string }): ReactElement | null;
}

declare module "@acahti/host/people" {
  import type { ReactElement } from "react";
  export function UserPill(props: {
    login?: string;
    name?: string;
    avatar?: string;
    plain?: boolean;
    avatarOnly?: boolean;
    className?: string;
  }): ReactElement;
}

declare module "@acahti/host/track" {
  import type { ReactElement } from "react";
  export function Track(props: {
    id: string;
    orientation?: "horizontal" | "vertical";
    bare?: boolean;
    timeline?: boolean;
    className?: string;
  }): ReactElement;
  export function TrackSummary(props: { id: string; className?: string }): ReactElement;
}

declare module "@acahti/host/items" {
  export function itemRef(id: number | string): string;
  export function useItemPreview(): (itemId: number) => void;
  export const workItems: {
    list: (query?: Record<string, unknown>) => Promise<unknown>;
  };
}

declare module "@acahti/host/approvals" {
  import type { ReactElement } from "react";
  export type ApprovalStatus =
    | "draft"
    | "pending"
    | "approved"
    | "rejected"
    | "cancelled"
    | string;
  export function ApprovalStatusPill(props: { status: ApprovalStatus }): ReactElement;
  export const workApprovals: {
    request: (body: {
      item_id?: number;
      flow_key?: string;
      project?: string;
      title: string;
      summary?: string;
      subject_type?: string;
      subject_key?: string;
      subject_url?: string;
    }) => Promise<{ item: { id: number }; approval: { item_id?: number } | null }>;
  };
}

declare module "@acahti/host/events" {
  export type HubEvent = { type: string; at: number; data?: unknown };
  export const HUB_RESET: "hub.reset";
  export function useEvents(onEvent: (ev: HubEvent) => void): void;
}

declare module "@acahti/host/shell" {
  import type { ComponentProps, ReactElement, ReactNode } from "react";
  export function PageFrame(props: { children: ReactNode; className?: string }): ReactElement;
  export function PageSkeleton(): ReactElement;
  export function EmptyState(props: {
    title: string;
    description?: string;
    action?: ReactNode;
  }): ReactElement;
}

declare module "@acahti/host/aidy" {
  export function openAidy(threadId?: string | null): void;
  export function askAidy(prompt: string): void;
  export function useAidy(): {
    isOpen: boolean;
    open: (threadId?: string | null) => void;
    ask: (prompt: string) => void;
  };
}
