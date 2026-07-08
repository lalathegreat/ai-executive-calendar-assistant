"use client";

import { useState } from "react";
import { trpc } from "@/utils/trpc";
import dayjs from "dayjs";
import localizedFormat from "dayjs/plugin/localizedFormat";
import { Search, Bell, Sparkles, Filter, MoreVertical, Calendar, Video, Clock, MessageSquare, CheckCircle, Mail, RotateCw, FileText, Send, User, ChevronLeft, ChevronRight, X } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import Link from "next/link";

dayjs.extend(localizedFormat);

export default function MeetingsPage() {
  const { data: bookings, isLoading, refetch } = trpc.bookings.list.useQuery();
  const [selectedBriefing, setSelectedBriefing] = useState<any>(null);
  const [selectedDraft, setSelectedDraft] = useState<any>(null);
  const [draftBody, setDraftBody] = useState("");
  const [activeDraftTab, setActiveDraftTab] = useState<"All" | "Pre-meeting" | "Follow-ups" | "Outbound">("All");

  // View state: list vs calendar
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  // Calendar month state
  const [calendarMonth, setCalendarMonth] = useState(dayjs());
  // Selected day for detailed calendar view modal
  const [selectedDayEvents, setSelectedDayEvents] = useState<{ day: dayjs.Dayjs; events: any[] } | null>(null);

  // Drafts Modal state to show 50+ drafts
  const [showAllDraftsModal, setShowAllDraftsModal] = useState(false);

  // Interactive copilot state
  const [showCopilot, setShowCopilot] = useState(false);
  const [copilotInput, setCopilotInput] = useState("");
  const [copilotResponse, setCopilotResponse] = useState<string | null>(null);

  // Active popover card ID for meeting card action menus
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const sendDraftMutation = trpc.bookings.sendFollowUpDraft.useMutation({
    onSuccess: () => {
      setSelectedDraft(null);
      refetch();
    },
  });

  const handleOpenDraft = (booking: any) => {
    setSelectedDraft(booking.followUpDraft || { bookingId: booking.id, emailSubject: `Follow-up: ${booking.title}`, emailBody: `Hi ${booking.attendeeName || booking.attendeeEmail},\n\nThank you for your time...` });
    setDraftBody(booking.followUpDraft?.emailBody || "");
  };

  const handleSendDraft = async () => {
    if (!selectedDraft) return;
    await sendDraftMutation.mutateAsync({ bookingId: selectedDraft.bookingId });
  };

  const handleCopilotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!copilotInput.trim()) return;
    setCopilotResponse("Thinking...");
    setTimeout(() => {
      setCopilotResponse(
        `I've analyzed your schedule. Based on your rules, I found 3 open slots next Tuesday afternoon to offer to Sarah Chen. Proposing now...`
      );
    }, 1200);
    setCopilotInput("");
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 text-neutral-500 font-light text-sm">
        Loading workspace...
      </div>
    );
  }

  const allBookings = bookings || [];

  // Group upcoming bookings for List View
  const upcomingBookings = allBookings.filter((b) => b.status === "ACCEPTED" || b.status === "PENDING");
  const groupedUpcoming: { [dateStr: string]: any[] } = {};
  upcomingBookings.forEach((b) => {
    const dateLabel = dayjs(b.startTime).isSame(dayjs(), "day")
      ? `Today • ${dayjs(b.startTime).format("MMMM D, YYYY")}`
      : dayjs(b.startTime).isSame(dayjs().add(1, "day"), "day")
      ? `Tomorrow • ${dayjs(b.startTime).format("MMMM D, YYYY")}`
      : dayjs(b.startTime).format("ddd, MMMM D, YYYY");
      
    if (!groupedUpcoming[dateLabel]) {
      groupedUpcoming[dateLabel] = [];
    }
    groupedUpcoming[dateLabel].push(b);
  });

  // Extract briefings and drafts for Drafts column
  const briefings = allBookings.filter(b => b.briefing).map(b => ({
    id: `brief-${b.id}`,
    type: "Pre-meeting" as const,
    title: `Pre-meeting brief: ${b.attendeeName || b.attendeeEmail}`,
    subtitle: `${b.title} • ${dayjs(b.startTime).format("MMM D, LT")}`,
    body: b.briefing?.contextSummary || "",
    fullData: b.briefing,
    timestamp: dayjs(b.updatedAt).format("h:m A"),
  }));

  const followUpDrafts = allBookings.filter(b => b.followUpDraft).map(b => ({
    id: `draft-${b.id}`,
    type: "Follow-up" as const,
    title: `Follow-up: ${b.title} with ${b.attendeeName || b.attendeeEmail}`,
    subtitle: `${b.title} • Completed`,
    body: b.followUpDraft?.emailBody || "",
    fullData: b,
    sent: b.followUpDraft?.sent,
    timestamp: dayjs(b.updatedAt).format("h:m A"),
  }));

  const outboundDrafts = [
    {
      id: "out-1",
      type: "Outbound" as const,
      title: "Intro email draft: Potential Partnership to Alex Morgan",
      subtitle: "Outbound Prospecting",
      body: "Hi Alex, I'd love to explore how we can collaborate on our scheduling AI solution...",
      timestamp: "Yesterday",
    }
  ];

  const allDrafts = [...briefings, ...followUpDrafts, ...outboundDrafts];
  const filteredDrafts = allDrafts.filter(d => {
    if (activeDraftTab === "All") return true;
    if (activeDraftTab === "Pre-meeting" && d.type === "Pre-meeting") return true;
    if (activeDraftTab === "Follow-ups" && d.type === "Follow-up") return true;
    if (activeDraftTab === "Outbound" && d.type === "Outbound") return true;
    return false;
  });

  // Generate Month Grid dates
  const startOfMonth = calendarMonth.startOf("month");
  const endOfMonth = calendarMonth.endOf("month");
  const startOfWeek = startOfMonth.startOf("week");
  const endOfWeek = endOfMonth.endOf("week");

  const calendarDays: dayjs.Dayjs[] = [];
  let dayPointer = startOfWeek;
  while (dayPointer.isBefore(endOfWeek) || calendarDays.length < 35) {
    calendarDays.push(dayPointer);
    dayPointer = dayPointer.add(1, "day");
  }

  return (
    <div className="flex-1 flex flex-col p-6 space-y-6 max-w-7xl w-full mx-auto relative">
      {/* Header bar */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-color)] pb-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--foreground)] flex items-center gap-2">
            Meetings & Drafts <span className="text-lg">👋</span>
          </h1>
          <p className="text-xs text-[var(--muted-text)] font-light mt-0.5">
            AI negotiates, you focus. Meetings scheduled, briefs ready.
          </p>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search meetings, drafts, people... ⌘K"
              className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg pl-9 pr-8 py-1.5 text-xs text-[var(--foreground)] placeholder-neutral-400 outline-none focus:border-neutral-700 transition"
            />
            <span className="absolute right-2.5 top-2 px-1 border border-[var(--border-color)] rounded text-[8px] font-mono text-neutral-400">⌘K</span>
          </div>

          <ThemeToggle />

          <button className="relative p-2 rounded-lg border border-[var(--border-color)] hover:bg-[var(--card-hover-bg)] text-neutral-400 hover:text-[var(--foreground)] transition">
            <Bell className="h-4 w-4" />
            <span className="absolute top-1 right-1 h-2 w-2 bg-indigo-600 rounded-full border border-[var(--background)] animate-pulse" />
          </button>

          <button className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4.5 py-2 rounded-lg active:scale-[0.98] transition">
            + New
          </button>
        </div>
      </header>

      {/* Main Double Column Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: List / Calendar (Span 7) */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between pb-1">
            <h2 className="text-xs font-bold uppercase tracking-widest text-[var(--muted-text)] flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-indigo-500" /> Upcoming Meetings
            </h2>
            <div className="flex items-center gap-2">
              <div className="bg-[var(--card-bg)] p-0.5 rounded-lg border border-[var(--border-color)] flex gap-0.5">
                <button
                  onClick={() => setViewMode("list")}
                  className={`px-2.5 py-1 text-[10px] font-medium rounded-md transition ${
                    viewMode === "list"
                      ? "bg-[var(--card-hover-bg)] text-[var(--foreground)] shadow-sm"
                      : "text-neutral-400 hover:text-[var(--foreground)]"
                  }`}
                >
                  List
                </button>
                <button
                  onClick={() => setViewMode("calendar")}
                  className={`px-2.5 py-1 text-[10px] font-medium rounded-md transition ${
                    viewMode === "calendar"
                      ? "bg-[var(--card-hover-bg)] text-[var(--foreground)] shadow-sm"
                      : "text-neutral-400 hover:text-[var(--foreground)]"
                  }`}
                >
                  Calendar
                </button>
              </div>
              <button className="p-1 text-neutral-400 hover:text-[var(--foreground)] transition">
                <MoreVertical className="h-4 w-4" />
              </button>
            </div>
          </div>

          {viewMode === "list" ? (
            /* LIST VIEW */
            <div className="space-y-6">
              {Object.keys(groupedUpcoming).length > 0 ? (
                Object.keys(groupedUpcoming).map((dateLabel) => (
                  <div key={dateLabel} className="space-y-3">
                    <h3 className="text-[10px] uppercase tracking-wider text-[var(--muted-text)] font-bold px-1">
                      {dateLabel}
                    </h3>
                    
                    <div className="space-y-2.5">
                      {groupedUpcoming[dateLabel].map((booking) => {
                        const isTentative = booking.status === "PENDING";
                        return (
                          <div
                            key={booking.id}
                            className="bg-[var(--card-bg)] border border-[var(--border-color)] hover:border-neutral-400 dark:hover:border-neutral-700 rounded-xl p-4 flex justify-between gap-4 transition duration-150 relative"
                          >
                            <div className="flex gap-4 items-start">
                              <div className="w-14 text-center shrink-0 pt-0.5">
                                <span className="text-xs font-semibold text-[var(--foreground)] block">
                                  {dayjs(booking.startTime).format("h:mm")}
                                </span>
                                <span className="text-[9px] text-[var(--muted-text)] font-light uppercase">
                                  {dayjs(booking.startTime).format("A")}
                                </span>
                              </div>

                              <div className="space-y-1.5">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h4 className="text-xs font-medium text-[var(--foreground)]">{booking.title}</h4>
                                  <span className={`text-[9px] px-2 py-0.5 rounded-full font-semibold ${
                                    isTentative
                                      ? "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-500 border border-amber-100 dark:border-amber-900/30"
                                      : "bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-950/30"
                                  }`}>
                                    {isTentative ? "Tentative" : "Confirmed"}
                                  </span>
                                </div>
                                <p className="text-[10px] text-[var(--muted-text)] font-light">
                                  with {booking.attendeeName || booking.attendeeEmail}
                                </p>
                                
                                <div className="flex items-center gap-3.5 pt-0.5 flex-wrap">
                                  <span className="text-[9px] text-[var(--muted-text)] flex items-center gap-1.5">
                                    <Clock className="h-3 w-3" /> 45 min
                                  </span>
                                  <span className="text-[9px] text-[var(--muted-text)] flex items-center gap-1.5">
                                    <Video className="h-3 w-3" /> Google Meet
                                  </span>
                                </div>

                                <div className="flex items-center gap-1.5 pt-2">
                                  <div className="h-5.5 w-5.5 rounded-full bg-neutral-200 dark:bg-neutral-800 border border-[var(--background)] flex items-center justify-center text-[9px] font-bold text-neutral-600 dark:text-neutral-400">
                                    SC
                                  </div>
                                  <div className="h-5.5 w-5.5 rounded-full bg-neutral-200 dark:bg-neutral-800 border border-[var(--background)] flex items-center justify-center text-[9px] font-bold text-neutral-600 dark:text-neutral-400">
                                    AM
                                  </div>
                                  <span className="text-[8px] text-[var(--muted-text)] font-light">+2</span>
                                </div>
                              </div>
                            </div>

                            <div className="relative">
                              <button
                                onClick={() => setActiveMenuId(activeMenuId === booking.id ? null : booking.id)}
                                className="p-1 hover:bg-[var(--card-hover-bg)] rounded-lg text-neutral-400 hover:text-[var(--foreground)] transition shrink-0"
                              >
                                <MoreVertical className="h-3.5 w-3.5" />
                              </button>

                              {activeMenuId === booking.id && (
                                <div className="absolute right-0 mt-1 w-36 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg shadow-xl py-1 z-30 text-[11px] font-light">
                                  <button
                                    onClick={() => {
                                      if (booking.briefing) setSelectedBriefing(booking.briefing);
                                      setActiveMenuId(null);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-[var(--card-hover-bg)] text-[var(--foreground)]"
                                  >
                                    View details
                                  </button>
                                  <button className="w-full text-left px-3 py-1.5 hover:bg-[var(--card-hover-bg)] text-[var(--foreground)]">
                                    Reschedule
                                  </button>
                                  <button className="w-full text-left px-3 py-1.5 hover:bg-[var(--card-hover-bg)] text-[var(--foreground)]">
                                    Share meeting
                                  </button>
                                  <button className="w-full text-left px-3 py-1.5 hover:bg-[var(--card-hover-bg)] text-red-500 border-t border-[var(--border-color)]">
                                    Cancel meeting
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              ) : (
                <div className="border border-dashed border-[var(--border-color)] rounded-xl p-10 text-center text-[var(--muted-text)] font-light text-xs">
                  No upcoming meetings in queue.
                </div>
              )}
            </div>
          ) : (
            /* MONTH-WISE CALENDAR VIEW */
            <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-5 shadow-sm space-y-4">
              {/* Calendar controls */}
              <div className="flex justify-between items-center pb-2 border-b border-[var(--border-color)]">
                <span className="text-sm font-semibold text-[var(--foreground)]">
                  {calendarMonth.format("MMMM YYYY")}
                </span>
                <div className="flex gap-1.5 text-neutral-400">
                  <button
                    onClick={() => setCalendarMonth(calendarMonth.subtract(1, "month"))}
                    className="p-1.5 border border-[var(--border-color)] rounded-lg hover:bg-[var(--card-hover-bg)] hover:text-[var(--foreground)] transition cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setCalendarMonth(dayjs())}
                    className="px-2.5 py-1 border border-[var(--border-color)] rounded-lg hover:bg-[var(--card-hover-bg)] hover:text-[var(--foreground)] text-[10px] font-semibold transition cursor-pointer"
                  >
                    Today
                  </button>
                  <button
                    onClick={() => setCalendarMonth(calendarMonth.add(1, "month"))}
                    className="p-1.5 border border-[var(--border-color)] rounded-lg hover:bg-[var(--card-hover-bg)] hover:text-[var(--foreground)] transition cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Grid Header */}
              <div className="grid grid-cols-7 text-center text-[9px] font-bold uppercase tracking-wider text-[var(--muted-text)]">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
                  <span key={d} className="py-1">{d}</span>
                ))}
              </div>

              {/* Grid Cells */}
              <div className="grid grid-cols-7 border-t border-l border-[var(--border-color)]">
                {calendarDays.map((day, idx) => {
                  const dayEvents = allBookings.filter((b) => dayjs(b.startTime).isSame(day, "day"));
                  const isCurrentMonth = day.isSame(calendarMonth, "month");
                  const isToday = day.isSame(dayjs(), "day");

                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        if (dayEvents.length > 0) {
                          setSelectedDayEvents({ day, events: dayEvents });
                        }
                      }}
                      className={`min-h-[85px] p-2 border-r border-b border-[var(--border-color)] transition cursor-pointer flex flex-col justify-between ${
                        isCurrentMonth ? "bg-[var(--card-bg)]" : "bg-neutral-50/20 dark:bg-neutral-900/10 text-neutral-400"
                      } ${isToday ? "bg-indigo-50/30 dark:bg-indigo-950/10 border-indigo-400" : "hover:bg-[var(--card-hover-bg)]"}`}
                    >
                      <div className="flex justify-between items-center">
                        <span className={`text-[10px] font-bold ${isToday ? "bg-indigo-600 text-white h-4.5 w-4.5 rounded-full flex items-center justify-center" : "text-[var(--foreground)]"}`}>
                          {day.date()}
                        </span>
                        {dayEvents.length > 0 && (
                          <span className="bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 px-1 py-0.2 text-[8px] rounded-full font-bold">
                            {dayEvents.length}
                          </span>
                        )}
                      </div>

                      <div className="flex-1 mt-1.5 overflow-hidden flex flex-col gap-1">
                        {dayEvents.slice(0, 2).map((ev) => (
                          <div key={ev.id} className="text-[7.5px] leading-normal font-medium bg-[var(--background)] border border-[var(--border-color)] px-1 py-0.5 rounded truncate text-[var(--foreground)]">
                            {ev.title}
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <div className="text-[7px] text-indigo-500 font-bold block pl-1">
                            +{dayEvents.length - 2} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Right Column: Drafts & Briefings (Span 5) */}
        <section className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between pb-1">
            <h2 className="text-xs font-bold uppercase tracking-widest text-[var(--muted-text)] flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-indigo-500" /> Drafts
            </h2>
            <button className="p-1 text-neutral-400 hover:text-[var(--foreground)] transition">
              <Filter className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="bg-[var(--card-bg)] p-0.5 rounded-lg border border-[var(--border-color)] flex gap-0.5 w-full">
            {["All", "Pre-meeting", "Follow-ups", "Outbound"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveDraftTab(tab as any)}
                className={`flex-1 text-[10px] font-medium py-1.5 px-2.5 rounded-md transition truncate ${
                  activeDraftTab === tab
                    ? "bg-[var(--card-hover-bg)] text-[var(--foreground)] shadow-sm"
                    : "text-neutral-400 hover:text-[var(--foreground)]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Draft List - Display 3-4 normally */}
          <div className="space-y-2.5">
            {filteredDrafts.slice(0, 4).length > 0 ? (
              filteredDrafts.slice(0, 4).map((draft) => {
                const isPreMeeting = draft.type === "Pre-meeting";
                const isFollowUp = draft.type === "Follow-up";
                const isOutbound = draft.type === "Outbound";
                const isSent = (draft as any).sent;

                return (
                  <div
                    key={draft.id}
                    onClick={() => {
                      if (isPreMeeting) setSelectedBriefing(draft.fullData);
                      if (isFollowUp) handleOpenDraft(draft.fullData);
                    }}
                    className="bg-[var(--card-bg)] border border-[var(--border-color)] hover:border-neutral-400 dark:hover:border-neutral-700 rounded-xl p-4 space-y-2 cursor-pointer transition duration-150"
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded-lg shrink-0 ${
                          isPreMeeting ? "bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400" :
                          isFollowUp ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400" :
                          "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400"
                        }`}>
                          {isPreMeeting && <Sparkles className="h-3.5 w-3.5" />}
                          {isFollowUp && <Mail className="h-3.5 w-3.5" />}
                          {isOutbound && <FileText className="h-3.5 w-3.5" />}
                        </div>
                        <h4 className="text-xs font-semibold text-[var(--foreground)] truncate max-w-[180px]">
                          {draft.title}
                        </h4>
                      </div>
                      <span className="text-[9px] text-[var(--muted-text)] shrink-0">{draft.timestamp}</span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[9px] text-[var(--muted-text)] font-mono block">
                        {draft.subtitle}
                      </span>
                      <p className="text-[10px] text-[var(--muted-text)] font-light leading-relaxed line-clamp-2">
                        {draft.body}
                      </p>
                    </div>

                    <div className="flex justify-between items-center pt-1.5 border-t border-[var(--border-color)]">
                      <span className={`text-[8px] uppercase tracking-widest px-2 py-0.5 rounded font-bold ${
                        isPreMeeting ? "bg-purple-100/50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400" :
                        isFollowUp ? (isSent ? "bg-neutral-100 dark:bg-neutral-800 text-neutral-500" : "bg-emerald-100/50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400") :
                        "bg-amber-100/50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400"
                      }`}>
                        {isPreMeeting ? "Pre-meeting" : isFollowUp ? (isSent ? "Sent" : "Follow-up") : "Outbound"}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="border border-dashed border-[var(--border-color)] rounded-xl p-10 text-center text-[var(--muted-text)] font-light text-xs">
                No drafts found in this category.
              </div>
            )}
          </div>

          <div className="pt-2 text-center">
            <button
              onClick={() => setShowAllDraftsModal(true)}
              className="text-[10px] uppercase tracking-wider font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              View all drafts ({filteredDrafts.length}) →
            </button>
          </div>
        </section>
      </div>

      {/* Floating Copilot Popover */}
      <div className="fixed bottom-6 left-6 z-40">
        <button
          onClick={() => {
            setShowCopilot(!showCopilot);
            setCopilotResponse(null);
          }}
          className="h-11 w-11 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-lg hover:bg-indigo-700 active:scale-95 transition z-50 relative"
          aria-label="Ask assistant"
        >
          <Sparkles className="h-5 w-5 fill-current" />
        </button>

        {showCopilot && (
          <div className="absolute bottom-14 left-0 w-80 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl shadow-2xl p-5 space-y-4 animate-in slide-in-from-bottom-2 fade-in duration-200">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-2.5">
              <h3 className="text-xs font-bold text-[var(--foreground)]">What do you want to do?</h3>
              <button
                onClick={() => {
                  setShowCopilot(false);
                  setCopilotResponse(null);
                }}
                className="text-[10px] text-neutral-500 hover:text-[var(--foreground)]"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1.5 text-xs">
              <button
                onClick={() => setCopilotInput("Schedule a meeting with Sarah Chen")}
                className="w-full text-left p-2 hover:bg-[var(--card-hover-bg)] rounded-lg text-[var(--foreground)] flex items-center gap-2.5 transition"
              >
                <Calendar className="h-3.5 w-3.5 text-indigo-500" /> Schedule a meeting
              </button>
              <button
                onClick={() => setCopilotInput("Send a scheduling request link")}
                className="w-full text-left p-2 hover:bg-[var(--card-hover-bg)] rounded-lg text-[var(--foreground)] flex items-center gap-2.5 transition"
              >
                <Send className="h-3.5 w-3.5 text-indigo-500" /> Send scheduling request
              </button>
              <button
                onClick={() => setCopilotInput("Show my current availability")}
                className="w-full text-left p-2 hover:bg-[var(--card-hover-bg)] rounded-lg text-[var(--foreground)] flex items-center gap-2.5 transition"
              >
                <Clock className="h-3.5 w-3.5 text-indigo-500" /> Show my availability
              </button>
            </div>

            {copilotResponse && (
              <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/50 dark:border-indigo-900/30 rounded-lg text-[10px] font-light text-indigo-600 dark:text-indigo-400 leading-relaxed font-mono">
                {copilotResponse}
              </div>
            )}

            <form onSubmit={handleCopilotSubmit} className="flex gap-2">
              <input
                type="text"
                required
                value={copilotInput}
                onChange={(e) => setCopilotInput(e.target.value)}
                placeholder="Ask AI Agent anything..."
                className="flex-1 bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-3 py-1.5 text-xs text-[var(--foreground)] outline-none focus:border-neutral-700 transition"
              />
              <button
                type="submit"
                className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition active:scale-95 flex items-center justify-center shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Briefing Modal */}
      {selectedBriefing && (
        <div className="fixed inset-0 bg-neutral-950/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg border border-[var(--border-color)] bg-[var(--card-bg)] rounded-lg p-6 space-y-5 shadow-2xl">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-3">
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Pre-Meeting Briefing</h3>
              <button
                onClick={() => setSelectedBriefing(null)}
                className="text-xs text-[var(--muted-text)] hover:text-[var(--foreground)]"
              >
                Close
              </button>
            </div>
            
            <div className="space-y-4 text-xs font-light leading-relaxed">
              <div className="space-y-1">
                <span className="text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Invitee Profile</span>
                <p className="text-[var(--foreground)] bg-[var(--background)] p-3 rounded-lg border border-[var(--border-color)]">
                  {selectedBriefing.inviteeBio || "No background details."}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Context Summary</span>
                <p className="text-[var(--foreground)] bg-[var(--background)] p-3 rounded-lg border border-[var(--border-color)]">
                  {selectedBriefing.contextSummary || "No context summary."}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Call Agenda & Goals</span>
                <div className="text-[var(--foreground)] bg-[var(--background)] p-3 rounded-lg border border-[var(--border-color)] whitespace-pre-line font-mono text-[10px]">
                  {selectedBriefing.goals || "- Align on expectations."}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Follow-up Draft Modal */}
      {selectedDraft && (
        <div className="fixed inset-0 bg-neutral-950/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg border border-[var(--border-color)] bg-[var(--card-bg)] rounded-lg p-6 space-y-5 shadow-2xl">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-3">
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Post-Meeting Follow-Up Email</h3>
              <button
                onClick={() => setSelectedDraft(null)}
                className="text-xs text-[var(--muted-text)] hover:text-[var(--foreground)]"
              >
                Close
              </button>
            </div>

            <div className="space-y-4 text-xs font-light">
              <div className="space-y-1">
                <span className="text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Subject</span>
                <div className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3 py-2 text-[var(--foreground)] font-mono">
                  {selectedDraft.emailSubject}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Message Body</span>
                <textarea
                  value={draftBody}
                  onChange={(e) => setDraftBody(e.target.value)}
                  rows={8}
                  className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3 py-2 text-[var(--foreground)] font-mono outline-none focus:border-neutral-500 resize-none leading-relaxed text-[10px]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border-color)]">
              <button
                onClick={() => setSelectedDraft(null)}
                className="px-4 py-2 rounded-lg border border-[var(--border-color)] text-xs font-light text-neutral-400 hover:text-[var(--foreground)] transition"
              >
                Cancel
              </button>
              
              {!selectedDraft.sent && (
                <button
                  onClick={handleSendDraft}
                  disabled={sendDraftMutation.isPending}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white transition disabled:opacity-50"
                >
                  {sendDraftMutation.isPending ? "Sending..." : "Send Email"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CALENDAR DAY DETAILS MODAL (To show 50+ meetings on Today's date cell click) */}
      {selectedDayEvents && (
        <div className="fixed inset-0 bg-neutral-950/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-xl border border-[var(--border-color)] bg-[var(--card-bg)] rounded-xl p-6 space-y-4 shadow-2xl flex flex-col max-h-[80vh]">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-3 shrink-0">
              <h3 className="text-sm font-semibold text-[var(--foreground)]">
                Meetings on {selectedDayEvents.day.format("MMMM D, YYYY")} ({selectedDayEvents.events.length})
              </h3>
              <button
                onClick={() => setSelectedDayEvents(null)}
                className="text-neutral-400 hover:text-[var(--foreground)]"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-color)] pr-1 text-xs font-light">
              {selectedDayEvents.events.map((booking, idx) => {
                const isTentative = booking.status === "PENDING";
                return (
                  <div key={booking.id} className="flex justify-between items-center gap-4 py-3 px-1 hover:bg-[var(--card-hover-bg)] rounded-lg transition duration-150">
                    <div className="flex gap-3 items-center">
                      <span className="text-[10px] text-neutral-400 font-mono w-6 text-center">#{idx + 1}</span>
                      <div className="w-20 text-center shrink-0">
                        <span className="text-xs font-semibold text-[var(--foreground)] block">
                          {dayjs(booking.startTime).format("h:mm A")}
                        </span>
                        <span className="text-[8.5px] text-[var(--muted-text)] font-light">
                          {dayjs(booking.endTime).format("h:mm A")}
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

      {/* VIEW ALL DRAFTS MODAL (To show 50+ drafts scrollably) */}
      {showAllDraftsModal && (
        <div className="fixed inset-0 bg-neutral-950/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-2xl border border-[var(--border-color)] bg-[var(--card-bg)] rounded-xl p-6 space-y-4 shadow-2xl flex flex-col max-h-[85vh]">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-3 shrink-0">
              <h3 className="text-sm font-semibold text-[var(--foreground)]">All Briefings & Drafts ({filteredDrafts.length})</h3>
              <button
                onClick={() => setShowAllDraftsModal(false)}
                className="text-neutral-400 hover:text-[var(--foreground)]"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-color)] pr-1">
              {filteredDrafts.map((draft, idx) => {
                const isPreMeeting = draft.type === "Pre-meeting";
                const isFollowUp = draft.type === "Follow-up";
                return (
                  <div key={draft.id} className="py-3 hover:bg-[var(--card-hover-bg)] px-2 rounded-lg transition duration-150 space-y-1">
                    <div className="flex justify-between items-center gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-neutral-400 font-mono">#{idx + 1}</span>
                        <h4 className="text-xs font-semibold text-[var(--foreground)]">{draft.title}</h4>
                      </div>
                      <span className={`text-[7px] uppercase tracking-wider px-1.5 py-0.5 rounded font-bold shrink-0 ${
                        isPreMeeting ? "bg-purple-100/50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400" :
                        isFollowUp ? "bg-emerald-100/50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400" :
                        "bg-amber-100/50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400"
                      }`}>
                        {draft.type}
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
