import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@acahti/host/sidebar";
import {
  ActivityIcon,
  FileSearchIcon,
  MessageCircleIcon,
  BookOpenIcon,
  GitCompareArrowsIcon,
  RadarIcon,
  ShieldCheckIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";

import { MothowlDataProvider, useMothowlData } from "./context.tsx";
import { I18nProvider, useT } from "./i18n/index.tsx";
import "./plugin.css";
import { AgentsView } from "./views/agents.tsx";
import { GovernanceView } from "./views/governance.tsx";
import { LogsView } from "./views/logs.tsx";
import { OwlIcon } from "./views/owl-icon.tsx";
import { OverviewView } from "./views/overview.tsx";
import { ProbesView } from "./views/probes.tsx";
import { PlaybooksView } from "./views/playbooks.tsx";
import { ReposView } from "./views/repos.tsx";

export function Page() {
  return (
    <Routes>
      <Route path="/mothowl" element={<OverviewView />} />
      <Route path="/mothowl/agents" element={<AgentsView />} />
      <Route path="/mothowl/logs" element={<LogsView />} />
      <Route path="/mothowl/probes" element={<ProbesView />} />
      <Route path="/mothowl/repos" element={<ReposView />} />
      <Route path="/mothowl/playbooks" element={<PlaybooksView />} />
      <Route path="/mothowl/governance" element={<GovernanceView />} />
    </Routes>
  );
}

export function Sidebar() {
  const t = useT();
  const { pathname } = useLocation();
  const { setOpenMobile } = useSidebar();
  const { overview, agents } = useMothowlData();

  const openAnomalies = overview?.pipeline?.open_tasks ?? 0;
  const attention = agents?.needs_human_count ?? 0;
  const unexpectedLogs =
    (overview?.latest_inspection?.unexpected_clusters ?? 0) +
    (overview?.latest_inspection?.expired_clusters ?? 0);
  const failedProbes = overview?.latest_inspection?.fail_count ?? 0;

  const entries: Array<{ to: string; label: string; icon: ReactNode; badge: number; attention?: boolean }> = [
    { to: "/mothowl", label: t("navOverview"), icon: <RadarIcon />, badge: openAnomalies },
    {
      to: "/mothowl/agents",
      label: t("navAgents"),
      icon: <OwlIcon />,
      badge: attention || agents?.running_count || agents?.queued_count || 0,
      attention: attention > 0,
    },
    { to: "/mothowl/logs", label: t("navLogs"), icon: <FileSearchIcon />, badge: unexpectedLogs },
    { to: "/mothowl/probes", label: t("navProbes"), icon: <ActivityIcon />, badge: failedProbes },
    { to: "/mothowl/repos", label: t("navRepos"), icon: <GitCompareArrowsIcon />, badge: 0 },
    { to: "/mothowl/playbooks", label: t("navPlaybooks"), icon: <BookOpenIcon />, badge: 0 },
    { to: "/mothowl/governance", label: t("navGovernance"), icon: <ShieldCheckIcon />, badge: 0 },
  ];

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{t("navGroup")}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {entries.map((entry) => (
            <SidebarMenuItem key={entry.to}>
              <SidebarMenuButton
                tooltip={entry.label}
                isActive={pathname === entry.to}
                render={<Link to={entry.to} onClick={() => setOpenMobile(false)} />}
              >
                {entry.icon}
                <span className="min-w-0 flex-1 truncate">{entry.label}</span>
                {entry.badge > 0 && (
                  <SidebarMenuBadge
                    className={entry.attention ? "mothowl-attention-badge" : undefined}
                    title={entry.attention ? t("fleetAttentionTooltip", { count: entry.badge }) : undefined}
                    aria-label={entry.attention ? t("fleetAttentionTooltip", { count: entry.badge }) : undefined}
                  >
                    {entry.attention && <MessageCircleIcon size={12} aria-hidden="true" />}
                    {entry.badge}
                  </SidebarMenuBadge>
                )}
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

export function Provider({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <MothowlDataProvider>{children}</MothowlDataProvider>
    </I18nProvider>
  );
}
