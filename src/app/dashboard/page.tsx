"use client";

import { useState } from "react";
import { trpc } from "@/utils/trpc";
import dayjs from "dayjs";
import Link from "next/link";
import { Search, Bell, Sparkles, Calendar, Clock, CheckCircle, ShieldAlert, ChevronDown, MoreVertical, Video, Mail, ArrowRight, Check, X } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function OverviewPage() {
  const { data: bookings, isLoading } = trpc.bookings.list.useQuery();
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // States for period dropdowns
  const [trendPeriod, setTrendPeriod] = useState<"week" | "month" | "year">("week");
  const [statusPeriod, setStatusPeriod] = useState<"week" | "month" | "year">("week");
  const [typesPeriod, setTypesPeriod] = useState<"week" | "month" | "year">("week");

  // Show dropdown states
  const [showTrendDropdown, setShowTrendDropdown] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showTypesDropdown, setShowTypesDropdown] = useState(false);

  // Modal states for "View more" (>50 entries)
  const [showAllUpcomingModal, setShowAllUpcomingModal] = useState(false);
  const [showAllDraftsModal, setShowAllDraftsModal] = useState(false);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 text-neutral-500 font-light text-sm">
        Loading overview...
      </div>
    );
  }

  const allBookings = bookings || [];

  // Helper to filter bookings by date periods
  const getFilteredBookings = (period: "week" | "month" | "year") => {
    const now = dayjs();
    return allBookings.filter((b) => {
      const date = dayjs(b.startTime);
      if (period === "week") {
        return date.isSame(now, "week");
      } else if (period === "month") {
        return date.isSame(now, "month");
      } else {
        return date.isSame(now, "year");
      }
    });
  };

  // Top stats: Calculate live numbers based on database
  const totalMeetings = allBookings.length;
  const confirmedMeetings = allBookings.filter(b => b.status === "ACCEPTED").length;
  const hoursScheduled = (totalBookingsForStats("year") * 45) / 60; // scale based on all bookings

  function totalBookingsForStats(period: "week" | "month" | "year") {
    return getFilteredBookings(period).length;
  }

  // Group bookings by date for trend chart calculation
  const getTrendDataPoints = (period: "week" | "month" | "year") => {
    const filtered = getFilteredBookings(period);
    if (period === "week") {
      // 7 points: Mon to Sun
      const counts = [0, 0, 0, 0, 0, 0, 0]; // Mon=0, ..., Sun=6
      filtered.forEach((b) => {
        const day = dayjs(b.startTime).day();
        const mondayFirstIndex = day === 0 ? 6 : day - 1;
        counts[mondayFirstIndex]++;
      });
      return { labels: ["Mon 6", "Tue 7", "Wed 8", "Thu 9", "Fri 10", "Sat 11", "Sun 12"], values: counts };
    } else if (period === "month") {
      // 4 points: Week 1, 2, 3, 4
      const counts = [0, 0, 0, 0];
      filtered.forEach((b) => {
        const date = dayjs(b.startTime).date();
        const weekIndex = Math.min(Math.floor((date - 1) / 7), 3);
        counts[weekIndex]++;
      });
      return { labels: ["Week 1", "Week 2", "Week 3", "Week 4"], values: counts };
    } else {
      // 12 points: Jan to Dec
      const counts = Array(12).fill(0);
      filtered.forEach((b) => {
        const month = dayjs(b.startTime).month();
        counts[month]++;
      });
      return { labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], values: counts };
    }
  };

  // Get status breakdown for donut chart
  const getStatusBreakdown = (period: "week" | "month" | "year") => {
    const filtered = getFilteredBookings(period);
    const total = filtered.length;
    const confirmed = filtered.filter(b => b.status === "ACCEPTED").length;
    const tentative = filtered.filter(b => b.status === "PENDING").length;
    const cancelled = filtered.filter(b => b.status === "CANCELLED").length;
    const rejected = filtered.filter(b => b.status === "REJECTED").length;

    const confPct = total > 0 ? (confirmed / total) * 100 : 0;
    const tentPct = total > 0 ? (tentative / total) * 100 : 0;
    const penPct = total > 0 ? (rejected / total) * 100 : 0;
    const cancPct = total > 0 ? (cancelled / total) * 100 : 0;

    return { total, confirmed, tentative, pending: rejected, cancelled, confPct, tentPct, penPct, cancPct };
  };

  // Get top meeting types breakdown
  const getMeetingTypesBreakdown = (period: "week" | "month" | "year") => {
    const filtered = getFilteredBookings(period);
    const total = filtered.length;
    
    const counts = { discovery: 0, strategy: 0, design: 0, client: 0, other: 0 };
    filtered.forEach((b) => {
      const title = b.title.toLowerCase();
      if (title.includes("discovery")) counts.discovery++;
      else if (title.includes("strategy")) counts.strategy++;
      else if (title.includes("design")) counts.design++;
      else if (title.includes("client")) counts.client++;
      else counts.other++;
    });

    const getPct = (c: number) => (total > 0 ? (c / total) * 100 : 0);

    return [
      { name: "Discovery Call", count: counts.discovery, pct: getPct(counts.discovery), color: "bg-indigo-600" },
      { name: "Strategy Session", count: counts.strategy, pct: getPct(counts.strategy), color: "bg-blue-500" },
      { name: "Design Review", count: counts.design, pct: getPct(counts.design), color: "bg-emerald-500" },
      { name: "Client Check-in", count: counts.client, pct: getPct(counts.client), color: "bg-amber-500" },
      { name: "Other", count: counts.other, pct: getPct(counts.other), color: "bg-neutral-400" },
    ];
  };

  // Lists upcoming meetings & drafts
  const upcomingMeetings = allBookings.filter(b => b.status === "ACCEPTED" || b.status === "PENDING");
  const upcomingDisplay = upcomingMeetings.slice(0, 4); // Display 3-4 normally

  // Briefs & Followups
  const briefings = allBookings.filter(b => b.briefing).map(b => ({
    id: `brief-${b.id}`,
    type: "Pre-meeting" as const,
    title: `Pre-meeting brief: ${b.attendeeName}`,
    subtitle: `${b.title} • ${dayjs(b.startTime).format("MMM D, LT")}`,
    body: b.briefing?.contextSummary || "",
  }));

  const followUpDrafts = allBookings.filter(b => b.followUpDraft).map(b => ({
    id: `draft-${b.id}`,
    type: "Follow-up" as const,
    title: `Follow-up: ${b.title} with ${b.attendeeName}`,
    subtitle: `${b.title} • Completed`,
    body: b.followUpDraft?.emailBody || "",
  }));

  const allDrafts = [...briefings, ...followUpDrafts];
  const draftsDisplay = allDrafts.slice(0, 4); // Display 3-4 normally

  const trendData = getTrendDataPoints(trendPeriod);
  const statusData = getStatusBreakdown(statusPeriod);
  const typesData = getMeetingTypesBreakdown(typesPeriod);

  // SVG Chart Polyline generator
  const getSvgPoints = (values: number[], width: number, height: number) => {
    const maxVal = Math.max(...values, 5);
    const pointsCount = values.length;
    const stepX = width / (pointsCount - 1);
    
    return values.map((val, idx) => {
      const x = idx * stepX;
      const y = height - (val / maxVal) * (height - 20) - 10;
      return { x, y };
    });
  };

  const trendPoints = getSvgPoints(trendData.values, 500, 120);
  const polylineString = trendPoints.map(p => `${p.x},${p.y}`).join(" ");
  const gradientPathString = `M 0,140 ${trendPoints.map(p => `L ${p.x},${p.y}`).join(" ")} L 500,140 Z`;

  return (
    <div className="flex-1 flex flex-col p-6 space-y-6 max-w-7xl w-full mx-auto relative">
      {/* Header bar */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-color)] pb-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--foreground)] flex items-center gap-2">
            Overview <span className="text-lg">👋</span>
          </h1>
          <p className="text-xs text-[var(--muted-text)] font-light mt-0.5">
            Here's your scheduling and productivity overview.
          </p>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-3 self-end md:self-auto">
          <div className="relative w-60">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search meetings, people, drafts... ⌘K"
              className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg pl-9 pr-8 py-1.5 text-xs text-[var(--foreground)] placeholder-neutral-400 outline-none focus:border-neutral-700 transition"
            />
            <span className="absolute right-2.5 top-2 px-1 border border-[var(--border-color)] rounded text-[8px] font-mono text-neutral-400">⌘K</span>
          </div>

          <ThemeToggle />

          <button className="relative p-2 rounded-lg border border-[var(--border-color)] hover:bg-[var(--card-hover-bg)] text-neutral-400 hover:text-[var(--foreground)] transition">
            <Bell className="h-4 w-4" />
            <span className="absolute top-1 right-1 h-2 w-2 bg-indigo-600 rounded-full border border-[var(--background)] animate-pulse" />
          </button>

          <div className="flex items-center gap-2 px-2.5 py-1.5 border border-[var(--border-color)] rounded-lg bg-[var(--card-bg)] hover:bg-[var(--card-hover-bg)] transition cursor-pointer">
            <div className="h-5.5 w-5.5 rounded-full bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
              AM
            </div>
            <div className="text-left shrink-0">
              <span className="text-[10px] font-medium text-[var(--foreground)] block leading-none">Arjun Mehta</span>
              <span className="text-[8px] text-[var(--muted-text)] font-light">Pro Plan</span>
            </div>
            <ChevronDown className="h-3 w-3 text-neutral-400" />
          </div>
        </div>
      </header>

      {/* Date Range Selector */}
      <div className="flex justify-end items-center gap-2">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg text-[10px] font-medium text-[var(--foreground)] shadow-sm">
          <Calendar className="h-3.5 w-3.5 text-neutral-400" />
          <span>May 6 – May 12, 2025</span>
        </div>
      </div>

      {/* Top 5 Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {/* Card 1 */}
        <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-4 space-y-3 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold block">Total Meetings</span>
              <span className="text-xl font-bold text-[var(--foreground)] block mt-0.5">{totalMeetings}</span>
            </div>
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <Calendar className="h-4 w-4" />
            </div>
          </div>
          <span className="text-[9px] text-emerald-600 font-semibold block">↑ 33% <span className="text-neutral-400 font-light">vs last week</span></span>
        </div>

        {/* Card 2 */}
        <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-4 space-y-3 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold block">Hours Scheduled</span>
              <span className="text-xl font-bold text-[var(--foreground)] block mt-0.5">{hoursScheduled.toFixed(1)}</span>
            </div>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <span className="text-[9px] text-emerald-600 font-semibold block">↑ 18% <span className="text-neutral-400 font-light">vs last week</span></span>
        </div>

        {/* Card 3 */}
        <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-4 space-y-3 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold block">Agent Negotiations</span>
              <span className="text-xl font-bold text-[var(--foreground)] block mt-0.5">15</span>
            </div>
            <div className="p-2 bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400 rounded-lg">
              <Sparkles className="h-4 w-4" />
            </div>
          </div>
          <span className="text-[9px] text-emerald-600 font-semibold block">↑ 50% <span className="text-neutral-400 font-light">vs last week</span></span>
        </div>

        {/* Card 4 */}
        <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-4 space-y-3 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold block">Confirmed Meetings</span>
              <span className="text-xl font-bold text-[var(--foreground)] block mt-0.5">{confirmedMeetings}</span>
            </div>
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <CheckCircle className="h-4 w-4" />
            </div>
          </div>
          <span className="text-[9px] text-emerald-600 font-semibold block">↑ 20% <span className="text-neutral-400 font-light">vs last week</span></span>
        </div>

        {/* Card 5 */}
        <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-4 space-y-3 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold block">Conflicts Avoided</span>
              <span className="text-xl font-bold text-[var(--foreground)] block mt-0.5">3</span>
            </div>
            <div className="p-2 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-lg">
              <ShieldAlert className="h-4 w-4" />
            </div>
          </div>
          <span className="text-[9px] text-emerald-600 font-semibold block">↑ 25% <span className="text-neutral-400 font-light">vs last week</span></span>
        </div>
      </div>

      {/* Row 2: Trend Chart, Donut Chart, Meeting Types with dropdown filters */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Trend line chart */}
        <div className="lg:col-span-6 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-5 space-y-4 shadow-sm relative">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--muted-text)]">Meetings Trend</h3>
              <p className="text-[10px] text-[var(--muted-text)] font-light mt-0.5">Number of meetings</p>
            </div>
            
            <div className="relative">
              <button
                onClick={() => setShowTrendDropdown(!showTrendDropdown)}
                className="px-2.5 py-1 bg-[var(--background)] border border-[var(--border-color)] rounded-lg text-[9px] font-semibold flex items-center gap-1 cursor-pointer hover:bg-[var(--card-hover-bg)] transition text-[var(--foreground)]"
              >
                <span>{trendPeriod === "week" ? "This week" : trendPeriod === "month" ? "This month" : "This year"}</span>
                <ChevronDown className="h-3 w-3 text-neutral-400" />
              </button>

              {showTrendDropdown && (
                <div className="absolute right-0 mt-1 w-28 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg shadow-xl py-1 z-30 text-[10px] font-light">
                  {["week", "month", "year"].map((period) => (
                    <button
                      key={period}
                      onClick={() => {
                        setTrendPeriod(period as any);
                        setShowTrendDropdown(false);
                      }}
                      className="w-full text-left px-3 py-1.5 hover:bg-[var(--card-hover-bg)] text-[var(--foreground)] capitalize"
                    >
                      This {period}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="relative h-44 w-full pt-4">
            <svg viewBox="0 0 500 150" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <line x1="0" y1="120" x2="500" y2="120" stroke="var(--border-color)" strokeWidth="0.5" strokeDasharray="4 4" />
              <line x1="0" y1="80" x2="500" y2="80" stroke="var(--border-color)" strokeWidth="0.5" strokeDasharray="4 4" />
              <line x1="0" y1="40" x2="500" y2="40" stroke="var(--border-color)" strokeWidth="0.5" strokeDasharray="4 4" />
              
              <path d={gradientPathString} fill="url(#chartGrad)" />
              <path d={`M ${polylineString}`} fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" />
              
              {trendPoints.map((p, idx) => (
                <circle key={idx} cx={p.x} cy={p.y} r="4" fill="#6366f1" stroke="var(--card-bg)" strokeWidth="1.5" />
              ))}
            </svg>
            <div className="flex justify-between text-[8px] text-[var(--muted-text)] font-light px-1 pt-2">
              {trendData.labels.map((l, idx) => (
                <span key={idx}>{l}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Meeting Status Donut Chart */}
        <div className="lg:col-span-3 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-5 space-y-4 shadow-sm flex flex-col justify-between relative">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--muted-text)]">Meeting Status</h3>
            
            <div className="relative">
              <button
                onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                className="p-1 text-neutral-400 hover:text-[var(--foreground)] transition cursor-pointer"
              >
                <ChevronDown className="h-4 w-4" />
              </button>

              {showStatusDropdown && (
                <div className="absolute right-0 mt-1 w-28 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg shadow-xl py-1 z-30 text-[10px] font-light">
                  {["week", "month", "year"].map((period) => (
                    <button
                      key={period}
                      onClick={() => {
                        setStatusPeriod(period as any);
                        setShowStatusDropdown(false);
                      }}
                      className="w-full text-left px-3 py-1.5 hover:bg-[var(--card-hover-bg)] text-[var(--foreground)] capitalize"
                    >
                      This {period}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-2">
            <div className="relative h-24 w-24 shrink-0">
              <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="var(--border-color)" strokeWidth="3" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" strokeWidth="3.2" strokeDasharray={`${statusData.confPct} ${100 - statusData.confPct}`} strokeDashoffset="0" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" strokeWidth="3.2" strokeDasharray={`${statusData.tentPct} ${100 - statusData.tentPct}`} strokeDashoffset={`-${statusData.confPct}`} />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#3b82f6" strokeWidth="3.2" strokeDasharray={`${statusData.penPct} ${100 - statusData.penPct}`} strokeDashoffset={`-${statusData.confPct + statusData.tentPct}`} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-base font-bold text-[var(--foreground)]">{statusData.total}</span>
                <span className="text-[7px] text-[var(--muted-text)] uppercase tracking-wider font-light">Total</span>
              </div>
            </div>

            <div className="space-y-1 text-[9px] font-light w-full">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 bg-emerald-500 rounded-full" />Confirmed</span>
                <span className="text-[var(--foreground)] font-medium">{statusData.confirmed}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 bg-amber-500 rounded-full" />Tentative</span>
                <span className="text-[var(--foreground)] font-medium">{statusData.tentative}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 bg-blue-500 rounded-full" />Pending</span>
                <span className="text-[var(--foreground)] font-medium">{statusData.pending}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 bg-rose-500 rounded-full" />Cancelled</span>
                <span className="text-[var(--foreground)] font-medium">{statusData.cancelled}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Top Meeting Types */}
        <div className="lg:col-span-3 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-5 space-y-4 shadow-sm flex flex-col justify-between relative">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--muted-text)]">Meeting Types</h3>
            
            <div className="relative">
              <button
                onClick={() => setShowTypesDropdown(!showTypesDropdown)}
                className="p-1 text-neutral-400 hover:text-[var(--foreground)] transition cursor-pointer"
              >
                <ChevronDown className="h-4 w-4" />
              </button>

              {showTypesDropdown && (
                <div className="absolute right-0 mt-1 w-28 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg shadow-xl py-1 z-30 text-[10px] font-light">
                  {["week", "month", "year"].map((period) => (
                    <button
                      key={period}
                      onClick={() => {
                        setTypesPeriod(period as any);
                        setShowTypesDropdown(false);
                      }}
                      className="w-full text-left px-3 py-1.5 hover:bg-[var(--card-hover-bg)] text-[var(--foreground)] capitalize"
                    >
                      This {period}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3.5 py-1">
            {typesData.map((type, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-[9.5px] font-medium text-[var(--foreground)]">
                  <span>{type.name}</span>
                  <span>{type.pct.toFixed(1)}% ({type.count})</span>
                </div>
                <div className="h-1.5 w-full bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                  <div className={`h-full ${type.color} rounded-full`} style={{ width: `${type.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Bottom Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Upcoming Meetings Card (Normally shows 3-4, expandable to 50+) */}
        <div className="lg:col-span-5 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-5 space-y-4 shadow-sm">
          <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-2.5">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--muted-text)]">Upcoming Meetings</h3>
            <button
              onClick={() => setShowAllUpcomingModal(true)}
              className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              View all ({upcomingMeetings.length})
            </button>
          </div>

          <div className="space-y-3">
            {upcomingDisplay.map((booking) => {
              const isTentative = booking.status === "PENDING";
              return (
                <div key={booking.id} className="flex justify-between items-start gap-4 p-2.5 hover:bg-[var(--card-hover-bg)] rounded-lg transition duration-150 relative">
                  <div className="flex gap-3.5 items-start">
                    <div className="w-10 text-center shrink-0 pt-0.5">
                      <span className="text-xs font-semibold text-[var(--foreground)] block">
                        {dayjs(booking.startTime).format("h:mm")}
                      </span>
                      <span className="text-[8px] text-[var(--muted-text)] font-light uppercase">
                        {dayjs(booking.startTime).format("A")}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-xs font-medium text-[var(--foreground)] leading-tight">{booking.title}</h4>
                      <p className="text-[9px] text-[var(--muted-text)] font-light">with {booking.attendeeName}</p>
                      
                      <div className="flex items-center gap-2.5 pt-0.5 text-[8.5px] text-[var(--muted-text)] font-light">
                        <span className="flex items-center gap-1"><Clock className="h-2.5 w-2.5" /> 30 min</span>
                        <span className="flex items-center gap-1"><Video className="h-2.5 w-2.5" /> Google Meet</span>
                      </div>
                    </div>
                  </div>

                  <span className={`text-[8px] px-1.5 py-0.5 rounded font-bold ${
                    isTentative
                      ? "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-500"
                      : "bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400"
                  }`}>
                    {isTentative ? "Tentative" : "Confirmed"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Drafts Card (Normally shows 3-4, expandable to 50+) */}
        <div className="lg:col-span-4 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-5 space-y-4 shadow-sm">
          <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-2.5">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--muted-text)]">Recent Drafts</h3>
            <button
              onClick={() => setShowAllDraftsModal(true)}
              className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              View all ({allDrafts.length})
            </button>
          </div>

          <div className="space-y-3">
            {draftsDisplay.map((draft) => {
              const isPreMeeting = draft.type === "Pre-meeting";
              return (
                <div key={draft.id} className="p-2.5 hover:bg-[var(--card-hover-bg)] rounded-lg transition duration-150 space-y-1.5">
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-10px font-semibold text-[var(--foreground)] truncate">{draft.title}</span>
                    <span className={`text-[7px] uppercase tracking-wider px-1.5 py-0.5 rounded font-bold shrink-0 ${
                      isPreMeeting ? "bg-purple-100/50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400" : "bg-emerald-100/50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                    }`}>
                      {isPreMeeting ? "Pre-meeting" : "Follow-up"}
                    </span>
                  </div>
                  <p className="text-[9.5px] text-[var(--muted-text)] font-light leading-normal line-clamp-2">{draft.body}</p>
                </div>
              );
            })}
          </div>

          <div className="pt-2.5 text-center border-t border-[var(--border-color)]">
            <button
              onClick={() => setShowAllDraftsModal(true)}
              className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Go to Drafts <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Right side activity stats */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-5 space-y-4 shadow-sm">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--muted-text)]">Agent Activity</h3>
              <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse" />
            </div>

            <div className="space-y-3.5 text-[10px] font-light">
              <div className="flex justify-between items-center">
                <span className="text-[var(--foreground)] font-medium">Negotiating</span>
                <span className="text-[var(--muted-text)]">3 conversations</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[var(--foreground)] font-medium">Proposing</span>
                <span className="text-[var(--muted-text)]">2 options</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[var(--foreground)] font-medium">Awaiting Reply</span>
                <span className="text-[var(--muted-text)]">1 conversation</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[var(--foreground)] font-medium">Scheduled</span>
                <span className="text-[var(--muted-text)]">2 this week</span>
              </div>
            </div>

            <div className="pt-2.5 border-t border-[var(--border-color)] text-center">
              <Link href="/dashboard/mock-inbox" className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                Open Agent Inbox →
              </Link>
            </div>
          </div>

          <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-5 space-y-4 shadow-sm">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--muted-text)]">Calendar Connections</h3>
              <Link href="/dashboard/preferences" className="text-[9.5px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                Manage
              </Link>
            </div>

            <div className="space-y-3.5">
              <div className="flex justify-between items-center gap-2">
                <div className="overflow-hidden">
                  <span className="text-[10.5px] font-semibold text-[var(--foreground)] block leading-none">Google Calendar</span>
                  <span className="text-[8.5px] text-[var(--muted-text)] font-light truncate block mt-0.5">arjun.mehta@gmail.com</span>
                </div>
                <span className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-500 border border-emerald-100 dark:border-emerald-900/30 px-2 py-0.5 text-[8.5px] rounded font-semibold shrink-0">
                  Connected
                </span>
              </div>

              <div className="flex justify-between items-center gap-2">
                <div className="overflow-hidden">
                  <span className="text-[10.5px] font-semibold text-[var(--foreground)] block leading-none">Outlook Calendar</span>
                  <span className="text-[8.5px] text-[var(--muted-text)] font-light truncate block mt-0.5">arjun@acme.com</span>
                </div>
                <span className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-500 border border-emerald-100 dark:border-emerald-900/30 px-2 py-0.5 text-[8.5px] rounded font-semibold shrink-0">
                  Connected
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL 1: Displaying 50+ Upcoming Meetings */}
      {showAllUpcomingModal && (
        <div className="fixed inset-0 bg-neutral-950/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-2xl border border-[var(--border-color)] bg-[var(--card-bg)] rounded-xl p-6 space-y-4 shadow-2xl flex flex-col max-h-[85vh]">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-3 shrink-0">
              <h3 className="text-sm font-semibold text-[var(--foreground)]">All Upcoming Meetings ({upcomingMeetings.length})</h3>
              <button
                onClick={() => setShowAllUpcomingModal(false)}
                className="text-neutral-400 hover:text-[var(--foreground)]"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-color)] pr-1">
              {upcomingMeetings.map((booking, idx) => {
                const isTentative = booking.status === "PENDING";
                return (
                  <div key={booking.id} className="flex justify-between items-center gap-4 py-3 hover:bg-[var(--card-hover-bg)] px-2 rounded-lg transition duration-150">
                    <div className="flex gap-4 items-center">
                      <span className="text-[10px] text-neutral-400 font-mono w-6 shrink-0">#{idx + 1}</span>
                      <div className="w-20 text-center shrink-0">
                        <span className="text-xs font-semibold text-[var(--foreground)] block">
                          {dayjs(booking.startTime).format("h:mm A")}
                        </span>
                        <span className="text-[8.5px] text-[var(--muted-text)] font-light">
                          {dayjs(booking.startTime).format("MMM D")}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-semibold text-[var(--foreground)]">{booking.title}</h4>
                        <p className="text-[9.5px] text-[var(--muted-text)] font-light">with {booking.attendeeName} ({booking.attendeeEmail})</p>
                      </div>
                    </div>

                    <span className={`text-[8.5px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                      isTentative
                        ? "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-500"
                        : "bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400"
                    }`}>
                      {isTentative ? "Tentative" : "Confirmed"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Displaying 50+ Recent Drafts */}
      {showAllDraftsModal && (
        <div className="fixed inset-0 bg-neutral-950/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-2xl border border-[var(--border-color)] bg-[var(--card-bg)] rounded-xl p-6 space-y-4 shadow-2xl flex flex-col max-h-[85vh]">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-3 shrink-0">
              <h3 className="text-sm font-semibold text-[var(--foreground)]">All Briefings & Drafts ({allDrafts.length})</h3>
              <button
                onClick={() => setShowAllDraftsModal(false)}
                className="text-neutral-400 hover:text-[var(--foreground)]"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-color)] pr-1">
              {allDrafts.map((draft, idx) => {
                const isPreMeeting = draft.type === "Pre-meeting";
                return (
                  <div key={draft.id} className="py-3 hover:bg-[var(--card-hover-bg)] px-2 rounded-lg transition duration-150 space-y-1">
                    <div className="flex justify-between items-center gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-neutral-400 font-mono">#{idx + 1}</span>
                        <h4 className="text-xs font-semibold text-[var(--foreground)]">{draft.title}</h4>
                      </div>
                      <span className={`text-[7px] uppercase tracking-wider px-1.5 py-0.5 rounded font-bold shrink-0 ${
                        isPreMeeting ? "bg-purple-100/50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400" : "bg-emerald-100/50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                      }`}>
                        {isPreMeeting ? "Pre-meeting" : "Follow-up"}
                      </span>
                    </div>
                    <span className="text-[8.5px] text-[var(--muted-text)] font-mono block">{draft.subtitle}</span>
                    <p className="text-[10px] text-[var(--muted-text)] font-light leading-relaxed whitespace-pre-wrap pt-0.5">{draft.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
