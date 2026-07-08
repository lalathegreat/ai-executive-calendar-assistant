"use client";

import { useState, useEffect } from "react";
import { Search, Bell, Sparkles, Sliders, ChevronDown, Edit2, Check, X, Calendar, Clock, MapPin, Shield, CheckCircle, Plus, LayoutGrid } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

interface PreferencesState {
  workDays: string[];
  workStart: string;
  workEnd: string;
  timezone: string;
  flexibleWorking: boolean;
  bufferBefore: string;
  bufferAfter: string;
  protectBuffer: boolean;
  location: string;
  autoDetectTimezone: boolean;
  focusRecurrence: string;
  focusStart: string;
  focusEnd: string;
  protectFocus: boolean;
}

const DEFAULT_PREFERENCES: PreferencesState = {
  workDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
  workStart: "09:00 AM",
  workEnd: "06:00 PM",
  timezone: "(GMT+05:30) Asia/Kolkata",
  flexibleWorking: false,
  bufferBefore: "15 minutes",
  bufferAfter: "15 minutes",
  protectBuffer: true,
  location: "Home",
  autoDetectTimezone: true,
  focusRecurrence: "Daily",
  focusStart: "11:00 AM",
  focusEnd: "01:00 PM",
  protectFocus: true,
};

export default function PreferencesPage() {
  const [preferences, setPreferences] = useState<PreferencesState>(DEFAULT_PREFERENCES);
  const [activeTab, setActiveTab] = useState<"General" | "Scheduling" | "Communication" | "Negotiation Rules" | "AI Agent">("General");

  // Edit panels toggle states
  const [editingWorkingHours, setEditingWorkingHours] = useState(false);
  const [editingMeetingBuffer, setEditingMeetingBuffer] = useState(false);
  const [editingTimezone, setEditingTimezone] = useState(false);
  const [editingFocus, setEditingFocus] = useState(false);

  // Form states matching preferences fields
  const [workDaysForm, setWorkDaysForm] = useState<string[]>([]);
  const [workStartForm, setWorkStartForm] = useState("");
  const [workEndForm, setWorkEndForm] = useState("");
  const [timezoneForm, setTimezoneForm] = useState("");
  const [flexibleForm, setFlexibleForm] = useState(false);

  const [bufferBeforeForm, setBufferBeforeForm] = useState("");
  const [bufferAfterForm, setBufferAfterForm] = useState("");
  const [protectBufferForm, setProtectBufferForm] = useState(false);

  const [timezoneLocForm, setTimezoneLocForm] = useState("");
  const [locationForm, setLocationForm] = useState("");
  const [autoDetectTimezoneForm, setAutoDetectTimezoneForm] = useState(false);

  const [focusRecurrenceForm, setFocusRecurrenceForm] = useState("");
  const [focusStartForm, setFocusStartForm] = useState("");
  const [focusEndForm, setFocusEndForm] = useState("");
  const [protectFocusForm, setProtectFocusForm] = useState(false);

  // Load from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem("meetai_preferences");
    if (saved) {
      const parsed = JSON.parse(saved);
      setPreferences(parsed);
    }
  }, []);

  const savePreferences = (updated: PreferencesState) => {
    setPreferences(updated);
    localStorage.setItem("meetai_preferences", JSON.stringify(updated));
  };

  // Sync forms with current preferences when toggling edit modes
  const enterEditWorkingHours = () => {
    setWorkDaysForm(preferences.workDays);
    setWorkStartForm(preferences.workStart);
    setWorkEndForm(preferences.workEnd);
    setTimezoneForm(preferences.timezone);
    setFlexibleForm(preferences.flexibleWorking);
    setEditingWorkingHours(true);
  };

  const saveWorkingHours = () => {
    const updated = {
      ...preferences,
      workDays: workDaysForm,
      workStart: workStartForm,
      workEnd: workEndForm,
      timezone: timezoneForm,
      flexibleWorking: flexibleForm,
    };
    savePreferences(updated);
    setEditingWorkingHours(false);
  };

  const enterEditMeetingBuffer = () => {
    setBufferBeforeForm(preferences.bufferBefore);
    setBufferAfterForm(preferences.bufferAfter);
    setProtectBufferForm(preferences.protectBuffer);
    setEditingMeetingBuffer(true);
  };

  const saveMeetingBuffer = () => {
    const updated = {
      ...preferences,
      bufferBefore: bufferBeforeForm,
      bufferAfter: bufferAfterForm,
      protectBuffer: protectBufferForm,
    };
    savePreferences(updated);
    setEditingMeetingBuffer(false);
  };

  const enterEditTimezone = () => {
    setTimezoneLocForm(preferences.timezone);
    setLocationForm(preferences.location);
    setAutoDetectTimezoneForm(preferences.autoDetectTimezone);
    setEditingTimezone(true);
  };

  const saveTimezone = () => {
    const updated = {
      ...preferences,
      timezone: timezoneLocForm,
      location: locationForm,
      autoDetectTimezone: autoDetectTimezoneForm,
    };
    savePreferences(updated);
    setEditingTimezone(false);
  };

  const enterEditFocus = () => {
    setFocusRecurrenceForm(preferences.focusRecurrence);
    setFocusStartForm(preferences.focusStart);
    setFocusEndForm(preferences.focusEnd);
    setProtectFocusForm(preferences.protectFocus);
    setEditingFocus(true);
  };

  const saveFocus = () => {
    const updated = {
      ...preferences,
      focusRecurrence: focusRecurrenceForm,
      focusStart: focusStartForm,
      focusEnd: focusEndForm,
      protectFocus: protectFocusForm,
    };
    savePreferences(updated);
    setEditingFocus(false);
  };

  const toggleDay = (day: string) => {
    if (workDaysForm.includes(day)) {
      setWorkDaysForm(workDaysForm.filter(d => d !== day));
    } else {
      setWorkDaysForm([...workDaysForm, day]);
    }
  };

  // Quick list of times for selectors
  const timeOptions = [
    "07:00 AM", "08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
    "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM", "06:00 PM",
    "07:00 PM", "08:00 PM", "09:00 PM"
  ];

  return (
    <div className="flex-1 flex flex-col overflow-hidden max-w-[1600px] w-full mx-auto relative">
      {/* Header bar */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-color)] pb-4 p-6 shrink-0">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--foreground)] flex items-center gap-2">
            Preferences <Sliders className="h-4.5 w-4.5 text-indigo-500" />
          </h1>
          <p className="text-xs text-[var(--muted-text)] font-light mt-0.5">
            Set your scheduling preferences and let your agent protect them during negotiations.
          </p>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-3">
          <div className="relative w-60">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search settings... ⌘K"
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
        <div className="flex gap-4 border-b border-transparent text-xs font-semibold">
          {(["General", "Scheduling", "Communication", "Negotiation Rules", "AI Agent"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 relative transition ${
                activeTab === tab ? "text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500" : "text-neutral-400 hover:text-[var(--foreground)]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Contents with Double Column Layout */}
      <div className="flex-1 flex overflow-hidden">
        {activeTab === "General" ? (
          <>
            {/* Left Column: Preferences Panels */}
            <section className="flex-1 p-6 overflow-y-auto bg-[var(--background)] space-y-6 text-xs font-light">
              {/* Working Hours Panel */}
              <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-xs text-[var(--foreground)]">Working Hours</h3>
                    <p className="text-[10.5px] text-[var(--muted-text)] mt-0.5">Set your preferred working hours and days.</p>
                  </div>
                  {editingWorkingHours ? (
                    <div className="flex items-center gap-1.5">
                      <button onClick={saveWorkingHours} className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded text-emerald-500 flex items-center gap-0.5 font-semibold text-[10px]">
                        <Check className="h-4 w-4" /> Save
                      </button>
                      <button onClick={() => setEditingWorkingHours(false)} className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded text-red-500">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <button onClick={enterEditWorkingHours} className="px-2.5 py-1 border border-[var(--border-color)] hover:bg-[var(--card-hover-bg)] text-neutral-500 hover:text-[var(--foreground)] rounded-lg flex items-center gap-1.5 transition">
                      <Edit2 className="h-3 w-3" /> Edit
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  {/* Days */}
                  <div className="space-y-1.5">
                    <span className="block text-[9.5px] text-[var(--muted-text)] font-semibold uppercase tracking-wider">Work days</span>
                    <div className="flex gap-1.5">
                      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => {
                        const isActive = editingWorkingHours ? workDaysForm.includes(day) : preferences.workDays.includes(day);
                        return (
                          <button
                            key={day}
                            disabled={!editingWorkingHours}
                            onClick={() => toggleDay(day)}
                            className={`px-3 py-1.5 rounded-lg border text-[10px] font-semibold transition ${
                              isActive
                                ? "bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/30"
                                : "bg-[var(--background)] border-[var(--border-color)] text-neutral-400 hover:bg-[var(--card-hover-bg)]"
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Hours & Timezone */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <span className="block text-[9.5px] text-[var(--muted-text)] font-semibold uppercase tracking-wider">Work hours</span>
                      <div className="flex items-center gap-2">
                        {editingWorkingHours ? (
                          <>
                            <select
                              value={workStartForm}
                              onChange={(e) => setWorkStartForm(e.target.value)}
                              className="bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none"
                            >
                              {timeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                            <span className="text-[var(--muted-text)]">to</span>
                            <select
                              value={workEndForm}
                              onChange={(e) => setWorkEndForm(e.target.value)}
                              className="bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none"
                            >
                              {timeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                          </>
                        ) : (
                          <span className="text-xs font-semibold text-[var(--foreground)]">{preferences.workStart} to {preferences.workEnd}</span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-[9.5px] text-[var(--muted-text)] font-semibold uppercase tracking-wider">Timezone</span>
                      {editingWorkingHours ? (
                        <select
                          value={timezoneForm}
                          onChange={(e) => setTimezoneForm(e.target.value)}
                          className="w-full bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none"
                        >
                          <option value="(GMT+05:30) Asia/Kolkata">(GMT+05:30) Asia/Kolkata</option>
                          <option value="(GMT-07:00) Pacific Time (PT)">(GMT-07:00) Pacific Time (PT)</option>
                          <option value="(GMT-05:00) Central Time (CT)">(GMT-05:00) Central Time (CT)</option>
                          <option value="(GMT-04:00) Eastern Time (ET)">(GMT-04:00) Eastern Time (ET)</option>
                          <option value="(GMT+00:00) London (GMT)">(GMT+00:00) London (GMT)</option>
                        </select>
                      ) : (
                        <span className="text-xs font-semibold text-[var(--foreground)]">{preferences.timezone}</span>
                      )}
                    </div>
                  </div>

                  {/* Flexible Checkbox */}
                  <label className="flex items-start gap-2.5 cursor-pointer pt-2">
                    <input
                      type="checkbox"
                      disabled={!editingWorkingHours}
                      checked={editingWorkingHours ? flexibleForm : preferences.flexibleWorking}
                      onChange={(e) => setFlexibleForm(e.target.checked)}
                      className="rounded border-neutral-300 text-indigo-600 mt-0.5 focus:ring-indigo-500"
                    />
                    <div>
                      <span className="font-medium text-[var(--foreground)] block">Allow flexible working hours</span>
                      <span className="text-[10px] text-[var(--muted-text)] block mt-0.5">Your agent can suggest times slightly outside these hours if needed.</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Meeting Buffer Panel */}
              <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-xs text-[var(--foreground)]">Meeting Buffer</h3>
                    <p className="text-[10.5px] text-[var(--muted-text)] mt-0.5">Add buffer time around your meetings.</p>
                  </div>
                  {editingMeetingBuffer ? (
                    <div className="flex items-center gap-1.5">
                      <button onClick={saveMeetingBuffer} className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded text-emerald-500 flex items-center gap-0.5 font-semibold text-[10px]">
                        <Check className="h-4 w-4" /> Save
                      </button>
                      <button onClick={() => setEditingMeetingBuffer(false)} className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded text-red-500">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <button onClick={enterEditMeetingBuffer} className="px-2.5 py-1 border border-[var(--border-color)] hover:bg-[var(--card-hover-bg)] text-neutral-500 hover:text-[var(--foreground)] rounded-lg flex items-center gap-1.5 transition">
                      <Edit2 className="h-3 w-3" /> Edit
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <span className="block text-[9.5px] text-[var(--muted-text)] font-semibold uppercase tracking-wider">Before meetings</span>
                      {editingMeetingBuffer ? (
                        <select
                          value={bufferBeforeForm}
                          onChange={(e) => setBufferBeforeForm(e.target.value)}
                          className="bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none"
                        >
                          <option>None</option>
                          <option>5 minutes</option>
                          <option>10 minutes</option>
                          <option>15 minutes</option>
                          <option>30 minutes</option>
                        </select>
                      ) : (
                        <span className="text-xs font-semibold text-[var(--foreground)]">{preferences.bufferBefore}</span>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-[9.5px] text-[var(--muted-text)] font-semibold uppercase tracking-wider">After meetings</span>
                      {editingMeetingBuffer ? (
                        <select
                          value={bufferAfterForm}
                          onChange={(e) => setBufferAfterForm(e.target.value)}
                          className="bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none"
                        >
                          <option>None</option>
                          <option>5 minutes</option>
                          <option>10 minutes</option>
                          <option>15 minutes</option>
                          <option>30 minutes</option>
                        </select>
                      ) : (
                        <span className="text-xs font-semibold text-[var(--foreground)]">{preferences.bufferAfter}</span>
                      )}
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 cursor-pointer pt-2">
                    <input
                      type="checkbox"
                      disabled={!editingMeetingBuffer}
                      checked={editingMeetingBuffer ? protectBufferForm : preferences.protectBuffer}
                      onChange={(e) => setProtectBufferForm(e.target.checked)}
                      className="rounded border-neutral-300 text-indigo-600 mt-0.5 focus:ring-indigo-500"
                    />
                    <div>
                      <span className="font-medium text-[var(--foreground)] block">Protect buffer time as busy</span>
                      <span className="text-[10px] text-[var(--muted-text)] block mt-0.5">Block this time as busy so no other meetings are scheduled.</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Time Zone & Location Panel */}
              <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-xs text-[var(--foreground)]">Time Zone & Location</h3>
                    <p className="text-[10.5px] text-[var(--muted-text)] mt-0.5">Set your primary timezone and working location.</p>
                  </div>
                  {editingTimezone ? (
                    <div className="flex items-center gap-1.5">
                      <button onClick={saveTimezone} className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded text-emerald-500 flex items-center gap-0.5 font-semibold text-[10px]">
                        <Check className="h-4 w-4" /> Save
                      </button>
                      <button onClick={() => setEditingTimezone(false)} className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded text-red-500">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <button onClick={enterEditTimezone} className="px-2.5 py-1 border border-[var(--border-color)] hover:bg-[var(--card-hover-bg)] text-neutral-500 hover:text-[var(--foreground)] rounded-lg flex items-center gap-1.5 transition">
                      <Edit2 className="h-3 w-3" /> Edit
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <span className="block text-[9.5px] text-[var(--muted-text)] font-semibold uppercase tracking-wider">Time zone</span>
                      {editingTimezone ? (
                        <select
                          value={timezoneLocForm}
                          onChange={(e) => setTimezoneLocForm(e.target.value)}
                          className="w-full bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none"
                        >
                          <option value="(GMT+05:30) Asia/Kolkata">(GMT+05:30) Asia/Kolkata</option>
                          <option value="(GMT-07:00) Pacific Time (PT)">(GMT-07:00) Pacific Time (PT)</option>
                          <option value="(GMT-05:00) Central Time (CT)">(GMT-05:00) Central Time (CT)</option>
                          <option value="(GMT-04:00) Eastern Time (ET)">(GMT-04:00) Eastern Time (ET)</option>
                          <option value="(GMT+00:00) London (GMT)">(GMT+00:00) London (GMT)</option>
                        </select>
                      ) : (
                        <span className="text-xs font-semibold text-[var(--foreground)]">{preferences.timezone}</span>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-[9.5px] text-[var(--muted-text)] font-semibold uppercase tracking-wider">Working location</span>
                      {editingTimezone ? (
                        <select
                          value={locationForm}
                          onChange={(e) => setLocationForm(e.target.value)}
                          className="bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none"
                        >
                          <option>Home</option>
                          <option>Office</option>
                          <option>Remote</option>
                        </select>
                      ) : (
                        <span className="text-xs font-semibold text-[var(--foreground)]">{preferences.location}</span>
                      )}
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 cursor-pointer pt-2">
                    <input
                      type="checkbox"
                      disabled={!editingTimezone}
                      checked={editingTimezone ? autoDetectTimezoneForm : preferences.autoDetectTimezone}
                      onChange={(e) => setAutoDetectTimezoneForm(e.target.checked)}
                      className="rounded border-neutral-300 text-indigo-600 mt-0.5 focus:ring-indigo-500"
                    />
                    <div>
                      <span className="font-medium text-[var(--foreground)] block">Automatically detect time zone</span>
                      <span className="text-[10px] text-[var(--muted-text)] block mt-0.5">Use my current time zone for scheduling and meetings.</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Focus Time Panel */}
              <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-xs text-[var(--foreground)]">Focus Time</h3>
                    <p className="text-[10.5px] text-[var(--muted-text)] mt-0.5">Protect time for deep work and personal focus.</p>
                  </div>
                  {editingFocus ? (
                    <div className="flex items-center gap-1.5">
                      <button onClick={saveFocus} className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded text-emerald-500 flex items-center gap-0.5 font-semibold text-[10px]">
                        <Check className="h-4 w-4" /> Save
                      </button>
                      <button onClick={() => setEditingFocus(false)} className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded text-red-500">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <button onClick={enterEditFocus} className="px-2.5 py-1 border border-[var(--border-color)] hover:bg-[var(--card-hover-bg)] text-neutral-500 hover:text-[var(--foreground)] rounded-lg flex items-center gap-1.5 transition">
                      <Edit2 className="h-3 w-3" /> Edit
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <span className="block text-[9.5px] text-[var(--muted-text)] font-semibold uppercase tracking-wider">Focus time</span>
                      {editingFocus ? (
                        <select
                          value={focusRecurrenceForm}
                          onChange={(e) => setFocusRecurrenceForm(e.target.value)}
                          className="bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none"
                        >
                          <option>Daily</option>
                          <option>Weekly</option>
                        </select>
                      ) : (
                        <span className="text-xs font-semibold text-[var(--foreground)]">{preferences.focusRecurrence}</span>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-[9.5px] text-[var(--muted-text)] font-semibold uppercase tracking-wider">Start time</span>
                      {editingFocus ? (
                        <select
                          value={focusStartForm}
                          onChange={(e) => setFocusStartForm(e.target.value)}
                          className="bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none"
                        >
                          {timeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      ) : (
                        <span className="text-xs font-semibold text-[var(--foreground)]">{preferences.focusStart}</span>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-[9.5px] text-[var(--muted-text)] font-semibold uppercase tracking-wider">End time</span>
                      {editingFocus ? (
                        <select
                          value={focusEndForm}
                          onChange={(e) => setFocusEndForm(e.target.value)}
                          className="bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none"
                        >
                          {timeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      ) : (
                        <span className="text-xs font-semibold text-[var(--foreground)]">{preferences.focusEnd}</span>
                      )}
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 cursor-pointer pt-2">
                    <input
                      type="checkbox"
                      disabled={!editingFocus}
                      checked={editingFocus ? protectFocusForm : preferences.protectFocus}
                      onChange={(e) => setProtectFocusForm(e.target.checked)}
                      className="rounded border-neutral-300 text-indigo-600 mt-0.5 focus:ring-indigo-500"
                    />
                    <div>
                      <span className="font-medium text-[var(--foreground)] block">Protect focus time as busy</span>
                      <span className="text-[10px] text-[var(--muted-text)] block mt-0.5">Your agent will avoid scheduling meetings during this time.</span>
                    </div>
                  </label>
                </div>
              </div>
            </section>

            {/* Right Column: Preferences Summary & How Agent Uses */}
            <section className="w-80 border-l border-[var(--border-color)] p-5 space-y-6 shrink-0 bg-[var(--sidebar-bg)] overflow-y-auto">
              {/* Preferences Summary */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Preferences Summary</h4>
                
                <div className="space-y-3.5 text-[10px]">
                  <div className="flex gap-3">
                    <Clock className="h-4.5 w-4.5 text-indigo-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[var(--muted-text)] font-light block leading-tight">Working Hours</span>
                      <span className="font-semibold text-[var(--foreground)] block mt-0.5">
                        {preferences.workDays.join(" - ")}, {preferences.workStart} - {preferences.workEnd}
                        <span className="text-[8.5px] font-normal text-[var(--muted-text)] block mt-0.5">{preferences.timezone}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Sliders className="h-4.5 w-4.5 text-purple-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[var(--muted-text)] font-light block leading-tight">Buffer Time</span>
                      <span className="font-semibold text-[var(--foreground)] block mt-0.5">
                        {preferences.bufferBefore} before & after
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Shield className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[var(--muted-text)] font-light block leading-tight">Focus Time</span>
                      <span className="font-semibold text-[var(--foreground)] block mt-0.5">
                        {preferences.focusStart} - {preferences.focusEnd}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Calendar className="h-4.5 w-4.5 text-blue-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[var(--muted-text)] font-light block leading-tight">Advance Notice</span>
                      <span className="font-semibold text-[var(--foreground)] block mt-0.5">2 hours minimum</span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Clock className="h-4.5 w-4.5 text-orange-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[var(--muted-text)] font-light block leading-tight">Maximum Duration</span>
                      <span className="font-semibold text-[var(--foreground)] block mt-0.5">90 minutes</span>
                    </div>
                  </div>
                </div>

                <button className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline block pt-1.5">
                  View all preferences →
                </button>
              </div>

              {/* How Your Agent Uses This */}
              <div className="space-y-4 border-t border-[var(--border-color)] pt-5 text-[10px]">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">How Your Agent Uses This</h4>
                <p className="text-[9.5px] text-[var(--muted-text)]">Your agent will:</p>
                
                <div className="space-y-2.5 font-medium text-[var(--foreground)]">
                  <div className="flex gap-2 items-center">
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Propose times within your working hours</span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Protect your buffer and focus time</span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Respect your advance notice and duration limits</span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Avoid back-to-back meetings</span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Prioritize your preferred time slots</span>
                  </div>
                </div>
              </div>

              {/* Need a break? */}
              <div className="space-y-3.5 border-t border-[var(--border-color)] pt-5">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Need a break?</h4>
                <p className="text-[9.5px] text-[var(--muted-text)] font-light leading-relaxed">Let your agent know when you're unavailable.</p>
                <button className="w-full border border-dashed border-[var(--border-color)] hover:border-neutral-400 py-2.5 text-[9.5px] font-semibold rounded-lg text-neutral-400 hover:text-[var(--foreground)] transition flex items-center justify-center gap-1.5">
                  <Plus className="h-3.5 w-3.5" /> Add Time Off
                </button>
              </div>
            </section>
          </>
        ) : (
          <section className="flex-1 p-6 overflow-y-auto bg-[var(--background)] flex items-center justify-center text-xs text-neutral-500 font-light italic">
            {activeTab === "Scheduling" && "Scheduling Preferences Config loaded."}
            {activeTab === "Communication" && "Communication Channels Config loaded."}
            {activeTab === "Negotiation Rules" && "Negotiation Rules Config loaded."}
            {activeTab === "AI Agent" && "AI Negotiation Agent Config loaded."}
          </section>
        )}
      </div>
    </div>
  );
}
