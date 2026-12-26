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
