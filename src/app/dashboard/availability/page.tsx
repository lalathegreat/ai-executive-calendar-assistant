"use client";

import { useState, useEffect } from "react";
import { trpc } from "@/utils/trpc";
import { Clock, Calendar, Check, X, ShieldAlert, Sparkles, ChevronDown, Bell, Search, Edit2, Plus, CalendarRange, Trash2, Sliders, AlertCircle } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import dayjs from "dayjs";

interface DateOverride {
  id: string;
  date: string;
  type: "AVAILABLE" | "UNAVAILABLE";
  startTime?: string;
  endTime?: string;
}

interface TimeOff {
  id: string;
  startDate: string;
  endDate: string;
  title: string;
}

export default function AvailabilityPage() {
  const utils = trpc.useUtils();
  const { data: prefData, isLoading } = trpc.preferences.get.useQuery();
  const { data: connections, refetch: refetchConnections } = trpc.availability.getConnections.useQuery();

  // Tab State: Weekly Schedule, Date Overrides, Time Off, Preferences
  const [activeTab, setActiveTab] = useState<"Weekly Schedule" | "Date Overrides" | "Time Off" | "Preferences">("Weekly Schedule");

  // Availability Rules States (Bound to DB preferences)
  const [minBuffer, setMinBuffer] = useState(15);
  const [maxMeetings, setMaxMeetings] = useState(6);
  const [workdayStart, setWorkdayStart] = useState("09:00");
  const [workdayEnd, setWorkdayEnd] = useState("17:00");
  const [customInstructions, setCustomInstructions] = useState("");
  
  // Notice & Duration States
  const [minNotice, setMinNotice] = useState("2 hours");
  const [maxDuration, setMaxDuration] = useState("2 hours");
  const [timezone, setTimezone] = useState("(GMT+05:30) Asia/Kolkata");
  const [workWeek, setWorkWeek] = useState("Mon - Fri");

  const [isEditingRules, setIsEditingRules] = useState(false);

  // Manageable Overrides List (persisted in LocalStorage or state)
  const [dateOverrides, setDateOverrides] = useState<DateOverride[]>([
    { id: "1", date: "2025-05-09", type: "UNAVAILABLE" },
    { id: "2", date: "2025-05-16", type: "AVAILABLE", startTime: "10:00", endTime: "14:00" },
    { id: "3", date: "2025-05-23", type: "UNAVAILABLE" },
  ]);

  // Manageable Time Off List
  const [timeOffList, setTimeOffList] = useState<TimeOff[]>([
    { id: "1", startDate: "2025-05-24", endDate: "2025-05-26", title: "Personal Time" },
    { id: "2", startDate: "2025-06-10", endDate: "2025-06-12", title: "Workation" },
  ]);

  // Add forms states
  const [showAddTimeOffModal, setShowAddTimeOffModal] = useState(false);
  const [newTimeOffTitle, setNewTimeOffTitle] = useState("");
  const [newTimeOffStart, setNewTimeOffStart] = useState("");
  const [newTimeOffEnd, setNewTimeOffEnd] = useState("");

  const [showAddOverrideModal, setShowAddOverrideModal] = useState(false);
  const [overrideDate, setOverrideDate] = useState("");
  const [overrideType, setOverrideType] = useState<"AVAILABLE" | "UNAVAILABLE">("UNAVAILABLE");
  const [overrideStart, setOverrideStart] = useState("09:00");
  const [overrideEnd, setOverrideEnd] = useState("17:00");

  const updatePreferencesMutation = trpc.preferences.update.useMutation({
    onSuccess: () => {
      utils.preferences.get.invalidate();
      setIsEditingRules(false);
    },
  });

  const connectCalendarMutation = trpc.availability.connectMockCalendar.useMutation({
    onSuccess: () => {
      refetchConnections();
    },
  });

  const disconnectCalendarMutation = trpc.availability.disconnectCalendar.useMutation({
    onSuccess: () => {
      refetchConnections();
    },
  });

  useEffect(() => {
    if (prefData?.preferences) {
      setMinBuffer(prefData.preferences.minBufferMinutes);
      setMaxMeetings(prefData.preferences.maxMeetingsPerDay);
      setWorkdayStart(prefData.preferences.workdayStart);
      setWorkdayEnd(prefData.preferences.workdayEnd);
      setCustomInstructions(prefData.preferences.customInstructions || "");
    }
  }, [prefData]);

  // Load from localstorage if present
  useEffect(() => {
    const savedOverrides = localStorage.getItem("dateOverrides");
    if (savedOverrides) setDateOverrides(JSON.parse(savedOverrides));

    const savedTimeOff = localStorage.getItem("timeOffList");
    if (savedTimeOff) setTimeOffList(JSON.parse(savedTimeOff));
  }, []);

  const saveOverridesToStorage = (updated: DateOverride[]) => {
    setDateOverrides(updated);
    localStorage.setItem("dateOverrides", JSON.stringify(updated));
  };

  const saveTimeOffToStorage = (updated: TimeOff[]) => {
    setTimeOffList(updated);
    localStorage.setItem("timeOffList", JSON.stringify(updated));
  };

  const handleSaveRules = async (e: React.FormEvent) => {
    e.preventDefault();
    await updatePreferencesMutation.mutateAsync({
      minBufferMinutes: Number(minBuffer),
      maxMeetingsPerDay: Number(maxMeetings),
      workdayStart,
      workdayEnd,
      customInstructions: customInstructions || null,
    });
  };

  const handleAddTimeOff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTimeOffTitle || !newTimeOffStart || !newTimeOffEnd) return;
    const updated = [
      ...timeOffList,
      {
        id: Date.now().toString(),
        title: newTimeOffTitle,
        startDate: newTimeOffStart,
        endDate: newTimeOffEnd,
      }
    ];
    saveTimeOffToStorage(updated);
    setShowAddTimeOffModal(false);
    setNewTimeOffTitle("");
    setNewTimeOffStart("");
    setNewTimeOffEnd("");
  };

  const handleDeleteTimeOff = (id: string) => {
    const updated = timeOffList.filter(t => t.id !== id);
    saveTimeOffToStorage(updated);
  };

  const handleAddOverride = (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideDate) return;
    const updated = [
      ...dateOverrides,
      {
        id: Date.now().toString(),
        date: overrideDate,
        type: overrideType,
        startTime: overrideType === "AVAILABLE" ? overrideStart : undefined,
        endTime: overrideType === "AVAILABLE" ? overrideEnd : undefined,
      }
    ];
    saveOverridesToStorage(updated);
    setShowAddOverrideModal(false);
    setOverrideDate("");
    setOverrideType("UNAVAILABLE");
  };

  const handleDeleteOverride = (id: string) => {
    const updated = dateOverrides.filter(o => o.id !== id);
    saveOverridesToStorage(updated);
  };

  const handleConnect = async (type: "google_calendar" | "outlook_calendar") => {
    await connectCalendarMutation.mutateAsync({ type });
  };

  const handleDisconnect = async (id: string) => {
    await disconnectCalendarMutation.mutateAsync({ credentialId: id });
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 text-neutral-500 font-light text-sm">
        Loading availability...
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden max-w-[1600px] w-full mx-auto relative">
      {/* Header bar */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-color)] pb-4 p-6 shrink-0">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--foreground)] flex items-center gap-2">
            Availability <Calendar className="h-4.5 w-4.5 text-indigo-500" />
          </h1>
          <p className="text-xs text-[var(--muted-text)] font-light mt-0.5">
            Manage your availability and preferences. Your agent will protect these rules while scheduling.
          </p>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-3">
          <div className="relative w-60">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search people, meetings... ⌘K"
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

      {/* Main Tab Controls Row */}
      <div className="px-6 py-2 border-b border-[var(--border-color)] flex justify-between items-center shrink-0">
        <div className="flex gap-4 border-b border-transparent">
          {(["Weekly Schedule", "Date Overrides", "Time Off", "Preferences"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-xs font-semibold relative transition ${
                activeTab === tab
                  ? "text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500"
                  : "text-neutral-400 hover:text-[var(--foreground)]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div>
          {activeTab === "Time Off" && (
            <button
              onClick={() => setShowAddTimeOffModal(true)}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition active:scale-[0.98]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Time Off
            </button>
          )}
          {activeTab === "Date Overrides" && (
            <button
              onClick={() => setShowAddOverrideModal(true)}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition active:scale-[0.98]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Override
            </button>
          )}
        </div>
      </div>

      {/* Double Column Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left/Center Panel - Main content based on active tab */}
        <section className="flex-1 p-6 overflow-y-auto bg-[var(--background)]">
          {activeTab === "Weekly Schedule" && (
            <div className="space-y-6">
              {/* Header Info */}
              <div className="flex justify-between items-center bg-[var(--card-bg)] border border-[var(--border-color)] p-4 rounded-xl shadow-sm">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--muted-text)]">Weekly Availability</h3>
                  <p className="text-[10px] text-[var(--muted-text)] font-light mt-0.5">Set your regular working hours and breaks.</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-[var(--muted-text)] font-medium bg-[var(--background)] border border-[var(--border-color)] px-2.5 py-1 rounded-lg">
                    {timezone}
                  </span>
                  <button className="px-2.5 py-1 border border-[var(--border-color)] bg-[var(--background)] rounded-lg text-[10px] font-semibold text-[var(--foreground)] hover:bg-[var(--card-hover-bg)] transition">
                    Copy from...
                  </button>
                </div>
              </div>

              {/* Weekly calendar Columns Mon-Sun */}
              <div className="grid grid-cols-7 gap-3">
                {/* Headers */}
                {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day, idx) => {
                  const isWeekend = day === "Saturday" || day === "Sunday";
                  const isWednesday = day === "Wednesday";
                  const isFriday = day === "Friday";
                  
                  return (
                    <div key={day} className="space-y-2 flex flex-col">
                      <span className="text-[10.5px] font-bold text-center text-[var(--foreground)] block">
                        {day}
                      </span>
                      
                      <div className="flex-1 border border-[var(--border-color)] rounded-xl bg-[var(--card-bg)] p-2 min-h-[380px] flex flex-col justify-between relative">
                        {isWeekend ? (
                          <div className="flex-1 flex flex-col items-center justify-center text-center p-2 text-neutral-400 space-y-1">
                            <span className="text-base">🔒</span>
                            <span className="text-[9px] font-light">Not available</span>
                          </div>
                        ) : (
                          <div className="space-y-2 flex-1 flex flex-col justify-between">
                            {/* Morning Available block */}
                            <div className="bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/30 rounded-lg p-2.5 text-center">
                              <span className="text-[9px] text-indigo-600 dark:text-indigo-400 font-bold block">
                                {isWednesday ? "10:00 AM – 1:00 PM" : "9:00 AM – 12:00 PM"}
                              </span>
                            </div>

                            {/* Break block */}
                            <div className="border border-dashed border-[var(--border-color)] rounded-lg p-1.5 text-center bg-neutral-50/20 dark:bg-neutral-900/5">
                              <span className="text-[8.5px] text-[var(--muted-text)] font-light block">
                                Break {isWednesday ? "1:00 - 2:00 PM" : "12:00 - 1:00 PM"}
                              </span>
                            </div>

                            {/* Afternoon Available block */}
                            <div className="bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/30 rounded-lg p-2.5 text-center">
                              <span className="text-[9px] text-indigo-600 dark:text-indigo-400 font-bold block">
                                {isWednesday ? "2:00 PM – 6:00 PM" : isFriday ? "1:00 PM – 4:00 PM" : "1:00 PM – 5:00 PM"}
                              </span>
                            </div>

                            {/* After hours */}
                            <div className="bg-neutral-50/30 dark:bg-neutral-900/10 border border-[var(--border-color)] rounded-lg p-2 text-center mt-auto">
                              <span className="text-[8px] text-neutral-400 font-light block">
                                After hours
                              </span>
                              <span className="text-[7.5px] text-neutral-500 font-light block">
                                Not available
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Legend row */}
              <div className="flex gap-4 text-[9.5px] font-semibold text-[var(--muted-text)] pl-1">
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 bg-indigo-500 rounded-md" /> Available</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 bg-[var(--card-bg)] border border-dashed border-[var(--border-color)] rounded-md" /> Break</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 bg-neutral-100 dark:bg-neutral-900 border border-[var(--border-color)] rounded-md" /> Not available</span>
              </div>

              {/* Availability Summary Widget */}
              <div className="border-t border-[var(--border-color)] pt-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--muted-text)]">Availability Summary</h3>
                  <button
                    onClick={() => setActiveTab("Preferences")}
                    className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Edit Preferences
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-4 flex items-center gap-3">
                    <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-lg">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-[8.5px] uppercase tracking-wider text-[var(--muted-text)] font-bold block">Weekly available hours</span>
                      <span className="text-sm font-semibold text-[var(--foreground)] block mt-0.5">32.5 hrs</span>
                    </div>
                  </div>

                  <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-4 flex items-center gap-3">
                    <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-lg">
                      <CalendarRange className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-[8.5px] uppercase tracking-wider text-[var(--muted-text)] font-bold block">Earliest booking notice</span>
                      <span className="text-sm font-semibold text-[var(--foreground)] block mt-0.5">{minNotice}</span>
                    </div>
                  </div>

                  <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-4 flex items-center gap-3">
                    <div className="p-2.5 bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400 rounded-lg">
                      <Sliders className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-[8.5px] uppercase tracking-wider text-[var(--muted-text)] font-bold block">Max meetings per day</span>
                      <span className="text-sm font-semibold text-[var(--foreground)] block mt-0.5">{maxMeetings} meetings</span>
                    </div>
                  </div>

                  <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-4 flex items-center gap-3">
                    <div className="p-2.5 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-500 rounded-lg">
                      <AlertCircle className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-[8.5px] uppercase tracking-wider text-[var(--muted-text)] font-bold block">Buffer between meetings</span>
                      <span className="text-sm font-semibold text-[var(--foreground)] block mt-0.5">{minBuffer} minutes</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "Date Overrides" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--muted-text)]">Manage Date Overrides</h3>
                  <p className="text-[10px] text-[var(--muted-text)] font-light mt-0.5">Set specific availability rules for single dates that differ from your weekly routine.</p>
                </div>
                <button
                  onClick={() => setShowAddOverrideModal(true)}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition duration-150"
                >
                  <Plus className="h-4.5 w-4.5" /> Add Specific Date Override
                </button>
              </div>

              <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl overflow-hidden shadow-sm">
                <table className="w-full border-collapse text-left text-xs font-light">
                  <thead>
                    <tr className="border-b border-[var(--border-color)] bg-neutral-50/30 dark:bg-neutral-900/10 text-[9px] uppercase tracking-wider font-semibold text-[var(--muted-text)]">
                      <th className="p-4">Date</th>
                      <th className="p-4">Availability status</th>
                      <th className="p-4">Hours</th>
                      <th className="p-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-color)]">
                    {dateOverrides.map((override) => (
                      <tr key={override.id} className="hover:bg-[var(--card-hover-bg)]/20 transition">
                        <td className="p-4 font-medium text-[var(--foreground)]">
                          {dayjs(override.date).format("MMMM D, YYYY")} ({dayjs(override.date).format("ddd")})
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                            override.type === "AVAILABLE"
                              ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/20"
                              : "bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/20"
                          }`}>
                            {override.type === "AVAILABLE" ? "Available" : "Unavailable"}
                          </span>
                        </td>
                        <td className="p-4 font-mono text-[10.5px]">
                          {override.type === "AVAILABLE" ? `${override.startTime} – ${override.endTime}` : "—"}
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleDeleteOverride(override.id)}
                            className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 hover:text-red-500 rounded-lg transition"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "Time Off" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--muted-text)]">Manage Time Off</h3>
                  <p className="text-[10px] text-[var(--muted-text)] font-light mt-0.5">Define vacation blocks and holidays where the agent blocks calendar booking inquiries automatically.</p>
                </div>
                <button
                  onClick={() => setShowAddTimeOffModal(true)}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition duration-150"
                >
                  <Plus className="h-4.5 w-4.5" /> Add Time Off Block
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {timeOffList.map((timeOff) => (
                  <div
                    key={timeOff.id}
                    className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-4 flex justify-between items-center shadow-sm hover:border-neutral-400 dark:hover:border-neutral-700 transition"
                  >
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-[var(--foreground)]">{timeOff.title}</span>
                      <span className="text-[9.5px] text-[var(--muted-text)] font-mono block leading-none pt-0.5">
                        {dayjs(timeOff.startDate).format("MMM D")} – {dayjs(timeOff.endDate).format("MMM D, YYYY")}
                      </span>
                    </div>

                    <button
                      onClick={() => handleDeleteTimeOff(timeOff.id)}
                      className="p-1.5 border border-[var(--border-color)] hover:bg-[var(--card-hover-bg)] text-neutral-400 hover:text-red-500 rounded-lg transition"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "Preferences" && (
            <form onSubmit={handleSaveRules} className="space-y-6 max-w-xl">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--muted-text)]">Availability Preferences</h3>
                <p className="text-[10px] text-[var(--muted-text)] font-light mt-0.5">Fine-tune the scheduler's guardrails and boundaries.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[9.5px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Minimum notice window</label>
                  <select
                    value={minNotice}
                    onChange={(e) => setMinNotice(e.target.value)}
                    className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs text-[var(--foreground)] outline-none"
                  >
                    <option>1 hour</option>
                    <option>2 hours</option>
                    <option>4 hours</option>
                    <option>24 hours</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[9.5px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Maximum meeting duration</label>
                  <select
                    value={maxDuration}
                    onChange={(e) => setMaxDuration(e.target.value)}
                    className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs text-[var(--foreground)] outline-none"
                  >
                    <option>30 minutes</option>
                    <option>1 hour</option>
                    <option>2 hours</option>
                    <option>Unlimited</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[9.5px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Buffer between meetings</label>
                  <input
                    type="number"
                    value={minBuffer}
                    onChange={(e) => setMinBuffer(Number(e.target.value))}
                    className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs text-[var(--foreground)] outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[9.5px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Max meetings per day</label>
                  <input
                    type="number"
                    value={maxMeetings}
                    onChange={(e) => setMaxMeetings(Number(e.target.value))}
                    className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs text-[var(--foreground)] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[9.5px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Workday Start (HH:MM)</label>
                  <input
                    type="text"
                    value={workdayStart}
                    onChange={(e) => setWorkdayStart(e.target.value)}
                    className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs text-[var(--foreground)] outline-none font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[9.5px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Workday End (HH:MM)</label>
                  <input
                    type="text"
                    value={workdayEnd}
                    onChange={(e) => setWorkdayEnd(e.target.value)}
                    className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs text-[var(--foreground)] outline-none font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[9.5px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Work week</label>
                <select
                  value={workWeek}
                  onChange={(e) => setWorkWeek(e.target.value)}
                  className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs text-[var(--foreground)] outline-none"
                >
                  <option>Mon - Fri</option>
                  <option>Mon - Sat</option>
                  <option>Sun - Thu</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[9.5px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Custom instructions for agent</label>
                <textarea
                  rows={4}
                  value={customInstructions}
                  onChange={(e) => setCustomInstructions(e.target.value)}
                  placeholder="Keep Mondays empty. Prefer Tuesday and Thursday afternoons."
                  className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3.5 py-2 text-xs text-[var(--foreground)] outline-none leading-relaxed resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={updatePreferencesMutation.isPending}
                className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white transition active:scale-[0.98] disabled:opacity-50"
              >
                {updatePreferencesMutation.isPending ? "Saving..." : "Save Preferences"}
              </button>
            </form>
          )}
        </section>

        {/* Right Sidebar - Widgets Panel (Rules, Overrides, Time Off, Calendars) */}
        <section className="w-80 border-l border-[var(--border-color)] p-5 space-y-6 shrink-0 bg-[var(--sidebar-bg)] overflow-y-auto">
          {/* Rules Card */}
          <div className="space-y-3.5">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-2">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Availability Rules</h4>
              <button
                onClick={() => {
                  if (isEditingRules) {
                    setIsEditingRules(false);
                  } else {
                    setActiveTab("Preferences");
                    setIsEditingRules(true);
                  }
                }}
                className="text-[9.5px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5"
              >
                {isEditingRules ? "Cancel" : "Edit"}
              </button>
            </div>

            {isEditingRules ? (
              <form onSubmit={handleSaveRules} className="space-y-3 text-[10px] font-light">
                <div className="space-y-1">
                  <label className="block text-[8px] uppercase tracking-wider text-[var(--muted-text)] font-semibold">Min Buffer (min)</label>
                  <input
                    type="number"
                    value={minBuffer}
                    onChange={(e) => setMinBuffer(Number(e.target.value))}
                    className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[8px] uppercase tracking-wider text-[var(--muted-text)] font-semibold">Max meetings / day</label>
                  <input
                    type="number"
                    value={maxMeetings}
                    onChange={(e) => setMaxMeetings(Number(e.target.value))}
                    className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[8px] uppercase tracking-wider text-[var(--muted-text)] font-semibold">Timezone</label>
                  <input
                    type="text"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none font-mono"
                  />
                </div>
                <button
                  type="submit"
                  disabled={updatePreferencesMutation.isPending}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition active:scale-[0.98]"
                >
                  Save Rules
                </button>
              </form>
            ) : (
              <div className="space-y-2 text-[10px] font-medium text-[var(--foreground)]">
                <div className="flex justify-between items-center">
                  <span className="text-[var(--muted-text)] font-light">Minimum notice</span>
                  <span>{minNotice}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--muted-text)] font-light">Maximum meeting duration</span>
                  <span>{maxDuration}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--muted-text)] font-light">Buffer between meetings</span>
                  <span>{minBuffer} minutes</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--muted-text)] font-light">Max meetings per day</span>
                  <span>{maxMeetings} meetings</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--muted-text)] font-light">Work week</span>
                  <span>{workWeek}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--muted-text)] font-light">Time zone</span>
                  <span className="truncate max-w-[120px] font-mono text-[9px] text-[var(--muted-text)]">{timezone}</span>
                </div>
              </div>
            )}
          </div>

          {/* Date Overrides Card */}
          <div className="space-y-3.5 border-t border-[var(--border-color)] pt-5">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-2">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Date Overrides</h4>
              <button
                onClick={() => setActiveTab("Date Overrides")}
                className="text-[9.5px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Manage
              </button>
            </div>

            <div className="space-y-2.5">
              {dateOverrides.slice(0, 3).map((override) => (
                <div key={override.id} className="flex justify-between items-center text-[10px] font-semibold">
                  <span className="text-[var(--foreground)]">
                    {dayjs(override.date).format("MMM D, YYYY")}
                  </span>
                  <span className={`text-[8.5px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wider ${
                    override.type === "AVAILABLE" ? "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20" : "text-rose-500 bg-rose-50 dark:bg-rose-950/20"
                  }`}>
                    {override.type === "AVAILABLE" ? "Available" : "Unavailable"}
                  </span>
                </div>
              ))}
              <button
                onClick={() => setActiveTab("Date Overrides")}
                className="text-[9.5px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline block pt-1"
              >
                View all overrides →
              </button>
            </div>
          </div>

          {/* Time Off Card */}
          <div className="space-y-3.5 border-t border-[var(--border-color)] pt-5">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-2">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Time Off</h4>
              <button
                onClick={() => setActiveTab("Time Off")}
                className="text-[9.5px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Manage
              </button>
            </div>

            <div className="space-y-2.5">
              {timeOffList.slice(0, 3).map((timeOff) => (
                <div key={timeOff.id} className="flex justify-between items-center text-[10px] font-semibold">
                  <div className="space-y-0.5">
                    <span className="text-[var(--foreground)] block">{timeOff.title}</span>
                    <span className="text-[8.5px] text-[var(--muted-text)] font-light block leading-none font-mono">
                      {dayjs(timeOff.startDate).format("MMM D")} – {dayjs(timeOff.endDate).format("MMM D, YYYY")}
                    </span>
                  </div>
                  <span className="text-[7.5px] bg-neutral-100 dark:bg-neutral-800 text-neutral-500 px-1.5 py-0.5 rounded uppercase font-bold tracking-wider shrink-0">
                    Time Off
                  </span>
                </div>
              ))}
              <button
                onClick={() => setActiveTab("Time Off")}
                className="text-[9.5px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline block pt-1"
              >
                View all time off →
              </button>
            </div>
          </div>

          {/* Connected Calendars Card */}
          <div className="space-y-3.5 border-t border-[var(--border-color)] pt-5">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-2">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Connected Calendars</h4>
              <button className="text-[9.5px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                Manage
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center gap-2 text-[10px]">
                <div>
                  <span className="text-[var(--foreground)] font-semibold block leading-none">Google Calendar</span>
                  <span className="text-[8.5px] text-[var(--muted-text)] font-light block mt-0.5">arjun.mehta@gmail.com</span>
                </div>
                <span className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-500 border border-emerald-100 dark:border-emerald-900/30 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase">
                  Connected
                </span>
              </div>

              <div className="flex justify-between items-center gap-2 text-[10px]">
                <div>
                  <span className="text-[var(--foreground)] font-semibold block leading-none">Outlook Calendar</span>
                  <span className="text-[8.5px] text-[var(--muted-text)] font-light block mt-0.5 font-mono">arjun@acme.com</span>
                </div>
                <span className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-500 border border-emerald-100 dark:border-emerald-900/30 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase">
                  Connected
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* MODAL: Add Time Off Block */}
      {showAddTimeOffModal && (
        <div className="fixed inset-0 bg-neutral-950/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md border border-[var(--border-color)] bg-[var(--card-bg)] rounded-xl p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-3">
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Add Time Off Block</h3>
              <button
                onClick={() => setShowAddTimeOffModal(false)}
                className="text-neutral-400 hover:text-[var(--foreground)]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddTimeOff} className="space-y-4 text-xs font-light">
              <div className="space-y-1.5">
                <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Title / Reason</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Workation, Vacation, Public Holiday"
                  value={newTimeOffTitle}
                  onChange={(e) => setNewTimeOffTitle(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3.5 py-2 text-xs text-[var(--foreground)] outline-none focus:border-neutral-700 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Start Date</label>
                  <input
                    type="date"
                    required
                    value={newTimeOffStart}
                    onChange={(e) => setNewTimeOffStart(e.target.value)}
                    className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3.5 py-2 text-xs text-[var(--foreground)] outline-none focus:border-neutral-700 transition"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">End Date</label>
                  <input
                    type="date"
                    required
                    value={newTimeOffEnd}
                    onChange={(e) => setNewTimeOffEnd(e.target.value)}
                    className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3.5 py-2 text-xs text-[var(--foreground)] outline-none focus:border-neutral-700 transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 py-2.5 text-xs font-semibold text-white transition duration-150 active:scale-[0.98]"
              >
                Add Time Off Block
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Add Override Block */}
      {showAddOverrideModal && (
        <div className="fixed inset-0 bg-neutral-950/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md border border-[var(--border-color)] bg-[var(--card-bg)] rounded-xl p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-3">
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Add Specific Date Override</h3>
              <button
                onClick={() => setShowAddOverrideModal(false)}
                className="text-neutral-400 hover:text-[var(--foreground)]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddOverride} className="space-y-4 text-xs font-light">
              <div className="space-y-1.5">
                <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Specific Date</label>
                <input
                  type="date"
                  required
                  value={overrideDate}
                  onChange={(e) => setOverrideDate(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3.5 py-2 text-xs text-[var(--foreground)] outline-none focus:border-neutral-700 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Availability Status</label>
                <select
                  value={overrideType}
                  onChange={(e) => setOverrideType(e.target.value as any)}
                  className="w-full bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs text-[var(--foreground)] outline-none"
                >
                  <option value="UNAVAILABLE">Unavailable (All Day)</option>
                  <option value="AVAILABLE">Custom Available Hours</option>
                </select>
              </div>

              {overrideType === "AVAILABLE" && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Start Time</label>
                    <input
                      type="text"
                      placeholder="09:00"
                      value={overrideStart}
                      onChange={(e) => setOverrideStart(e.target.value)}
                      className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3.5 py-2 text-xs text-[var(--foreground)] outline-none font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">End Time</label>
                    <input
                      type="text"
                      placeholder="17:00"
                      value={overrideEnd}
                      onChange={(e) => setOverrideEnd(e.target.value)}
                      className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3.5 py-2 text-xs text-[var(--foreground)] outline-none font-mono"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 py-2.5 text-xs font-semibold text-white transition duration-150 active:scale-[0.98]"
              >
                Add Date Override
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
