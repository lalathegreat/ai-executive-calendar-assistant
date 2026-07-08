"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, Home, Calendar, Inbox, Clock, Layers, Users, RefreshCw, Sliders, LayoutGrid, Settings, HelpCircle, MessageSquare } from "lucide-react";

interface SidebarNavProps {
  userName: string;
  userEmail: string;
}

export function SidebarNav({ userName, userEmail }: SidebarNavProps) {
  const pathname = usePathname();

  const isOverview = pathname === "/dashboard";
  const isMeetings = pathname === "/dashboard/meetings";
  const isInbox = pathname === "/dashboard/mock-inbox";
  const isPreferences = pathname === "/dashboard/preferences";
  const isEventTypes = pathname === "/dashboard/event-types";
  const isContacts = pathname === "/dashboard/contacts";
  const isAvailability = pathname === "/dashboard/availability";
  const isIntegrations = pathname === "/dashboard/integrations";
  const isSettings = pathname === "/dashboard/settings";

  return (
    <div className="flex flex-col justify-between h-full">
      <div className="space-y-6">
        {/* Logo */}
        <div className="flex items-center gap-2 px-2.5">
          <div className="h-6 w-6 text-indigo-500 flex items-center justify-center">
            <Sparkles className="h-5 w-5 fill-current" />
          </div>
          <span className="text-base font-semibold tracking-tight text-[var(--foreground)]">MeetAI</span>
        </div>

        {/* New Event Button */}
        <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold py-2.5 px-4 rounded-lg flex items-center justify-between shadow-sm active:scale-[0.98] transition">
          <span>+ New Event / Request</span>
          <span className="text-[10px] opacity-80">▼</span>
        </button>

        {/* Nav Items */}
        <nav className="space-y-0.5">
          <Link
            href="/dashboard"
            className={`flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition ${
              isOverview
                ? "bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-950/50"
                : "text-neutral-400 hover:text-[var(--foreground)] hover:bg-[var(--card-hover-bg)]"
            }`}
          >
            <Home className="h-4 w-4 shrink-0" />
            <span>Overview</span>
          </Link>
          <Link
            href="/dashboard/meetings"
            className={`flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition ${
              isMeetings
                ? "bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-950/50"
                : "text-neutral-400 hover:text-[var(--foreground)] hover:bg-[var(--card-hover-bg)]"
            }`}
          >
            <Calendar className="h-4 w-4 shrink-0" />
            <span>Meetings & Drafts</span>
          </Link>
          <Link
            href="/dashboard/mock-inbox"
            className={`flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition ${
              isInbox
                ? "bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-950/50"
                : "text-neutral-400 hover:text-[var(--foreground)] hover:bg-[var(--card-hover-bg)]"
            }`}
          >
            <div className="flex items-center gap-3">
              <Inbox className="h-4 w-4 shrink-0" />
              <span>Agent Inbox</span>
            </div>
            <span className="bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 text-[9px] rounded font-semibold">3</span>
          </Link>
          <Link
            href="/dashboard/availability"
            className={`flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition ${
              isAvailability
                ? "bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-950/50"
                : "text-neutral-400 hover:text-[var(--foreground)] hover:bg-[var(--card-hover-bg)]"
            }`}
          >
            <Clock className="h-4 w-4 shrink-0" />
            <span>Availability</span>
          </Link>
          <Link
            href="/dashboard/event-types"
            className={`flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition ${
              isEventTypes
                ? "bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-950/50"
                : "text-neutral-400 hover:text-[var(--foreground)] hover:bg-[var(--card-hover-bg)]"
            }`}
          >
            <Layers className="h-4 w-4 shrink-0" />
            <span>Event Types</span>
          </Link>
          <Link
            href="/dashboard/contacts"
            className={`flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition ${
              isContacts
                ? "bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-950/50"
                : "text-neutral-400 hover:text-[var(--foreground)] hover:bg-[var(--card-hover-bg)]"
            }`}
          >
            <Users className="h-4 w-4 shrink-0" />
            <span>Contacts</span>
          </Link>
          <Link
            href="/dashboard"
            className="flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg text-neutral-400 hover:text-[var(--foreground)] hover:bg-[var(--card-hover-bg)] transition"
          >
            <RefreshCw className="h-4 w-4 shrink-0" />
            <span>Calendar Sync</span>
          </Link>
          <Link
            href="/dashboard/preferences"
            className={`flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition ${
              isPreferences
                ? "bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-950/50"
                : "text-neutral-400 hover:text-[var(--foreground)] hover:bg-[var(--card-hover-bg)]"
            }`}
          >
            <Sliders className="h-4 w-4 shrink-0" />
            <span>Preferences</span>
          </Link>
          <Link
            href="/dashboard/integrations"
            className={`flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition ${
              isIntegrations
                ? "bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-950/50"
                : "text-neutral-400 hover:text-[var(--foreground)] hover:bg-[var(--card-hover-bg)]"
            }`}
          >
            <LayoutGrid className="h-4 w-4 shrink-0" />
            <span>Integrations</span>
          </Link>
          <Link
            href="/dashboard/settings"
            className={`flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition ${
              isSettings
                ? "bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-950/50"
                : "text-neutral-400 hover:text-[var(--foreground)] hover:bg-[var(--card-hover-bg)]"
            }`}
          >
            <Settings className="h-4 w-4 shrink-0" />
            <span>Settings</span>
          </Link>
        </nav>
      </div>

      {/* Footer Area with Profiler & Agent Info */}
      <div className="space-y-4 border-t border-[var(--border-color)] pt-4">
        {/* AI Agent Status widget */}
        <div className="bg-[var(--card-bg)] rounded-xl border border-[var(--border-color)] p-3 space-y-1">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-semibold text-[var(--foreground)] flex items-center gap-1.5">
              <MessageSquare className="h-3 w-3 text-indigo-500" />
              AI Agent
            </span>
            <span className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-[8px] text-emerald-600 font-semibold uppercase tracking-wider">Active</span>
            </span>
          </div>
          <p className="text-[9px] text-[var(--muted-text)] font-light">Negotiating on your behalf</p>
          <Link href="/dashboard/mock-inbox" className="text-[9px] text-indigo-600 dark:text-indigo-400 hover:underline block font-medium pt-1">
            View recent activity →
          </Link>
        </div>

        {/* This week summary card */}
        <div className="bg-[var(--card-bg)] rounded-xl border border-[var(--border-color)] p-3 space-y-2">
          <span className="text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold block">This week</span>
          <div className="grid grid-cols-3 gap-1 text-center">
            <div>
              <span className="text-xs font-semibold text-[var(--foreground)] block">8</span>
              <span className="text-[8px] text-[var(--muted-text)] font-light uppercase">Meetings</span>
            </div>
            <div>
              <span className="text-xs font-semibold text-[var(--foreground)] block">12.5</span>
              <span className="text-[8px] text-[var(--muted-text)] font-light uppercase">Hours</span>
            </div>
            <div>
              <span className="text-xs font-semibold text-[var(--foreground)] block">3</span>
              <span className="text-[8px] text-[var(--muted-text)] font-light uppercase">Conflicts</span>
            </div>
          </div>
          <div className="text-[8px] text-emerald-600 font-semibold flex items-center justify-center gap-1">
            <span>↑ 25%</span>
            <span className="text-[7px] text-[var(--muted-text)] font-light normal-case">vs last week</span>
          </div>
        </div>

        {/* User profile card */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="h-8 w-8 rounded-full bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-xs font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
              {userName.split(" ").map(w => w[0]).join("")}
            </div>
            <div className="overflow-hidden">
              <div className="text-[11px] font-medium text-[var(--foreground)] truncate">{userName}</div>
              <div className="text-[9px] text-[var(--muted-text)] truncate max-w-[120px]">{userEmail}</div>
            </div>
          </div>
          <Link
            href="/api/auth/signout"
            className="text-[9px] uppercase tracking-wider text-red-500 hover:text-red-400 font-bold ml-1"
          >
            Exit
          </Link>
        </div>

        {/* Support links */}
        <div className="flex gap-4 text-[10px] text-neutral-500 dark:text-neutral-600 px-1 pt-1.5">
          <Link href="#" className="hover:underline flex items-center gap-1"><HelpCircle className="h-3 w-3" /> Help</Link>
          <Link href="#" className="hover:underline">Feedback</Link>
        </div>
      </div>
    </div>
  );
}
