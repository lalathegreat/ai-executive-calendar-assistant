"use client";

import { useState, useEffect } from "react";
import { Search, Bell, Sparkles, Sliders, ChevronDown, Edit2, Check, X, Calendar, Clock, MapPin, Shield, CheckCircle, Plus, LayoutGrid, Settings, User, Mail, Globe, ShieldAlert, Key, Heart, Info, ChevronRight } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

interface AccountSettings {
  name: string;
  email: string;
  language: string;
  timezone: string;
  landingPage: string;
  dateFormat: string;
  timeFormat: string;
  weekStartsOn: "Mon" | "Sun" | "Sat";
}

const DEFAULT_SETTINGS: AccountSettings = {
  name: "Arjun Mehta",
  email: "arjun.mehta@gmail.com",
  language: "English (US)",
  timezone: "(GMT+05:30) Asia/Kolkata",
  landingPage: "Overview Dashboard",
  dateFormat: "May 24, 2025 (MMM D, YYYY)",
  timeFormat: "12 Hour (AM/PM)",
  weekStartsOn: "Mon",
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<AccountSettings>(DEFAULT_SETTINGS);
  const [activeTab, setActiveTab] = useState<"Account" | "Profile" | "Security" | "Notifications" | "Email Templates" | "Billing" | "Team" | "Data & Privacy">("Account");

  // Inline edit state
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");

  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [emailInput, setEmailInput] = useState("");

  // Theme state
  const [currentTheme, setCurrentTheme] = useState<"Light" | "Dark" | "System">("Dark");

  // Load settings and theme
  useEffect(() => {
    const saved = localStorage.getItem("meetai_settings");
    if (saved) {
      setSettings(JSON.parse(saved));
    }
    
    // Check dark mode
    const isDark = document.documentElement.classList.contains("dark");
    setCurrentTheme(isDark ? "Dark" : "Light");
  }, []);

  const saveSettings = (updated: AccountSettings) => {
    setSettings(updated);
    localStorage.setItem("meetai_settings", JSON.stringify(updated));
  };

  const handleSaveName = () => {
    if (!nameInput.trim()) return;
    const updated = { ...settings, name: nameInput };
    saveSettings(updated);
    setIsEditingName(false);
  };

  const handleSaveEmail = () => {
    if (!emailInput.trim()) return;
    const updated = { ...settings, email: emailInput };
    saveSettings(updated);
    setIsEditingEmail(false);
  };

  const handleThemeChange = (theme: "Light" | "Dark" | "System") => {
    setCurrentTheme(theme);
    if (theme === "Dark") {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else if (theme === "Light") {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    } else {
      // System
      const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      if (systemPrefersDark) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      localStorage.removeItem("theme");
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden max-w-[1600px] w-full mx-auto relative">
      {/* Header bar */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-color)] pb-4 p-6 shrink-0">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--foreground)] flex items-center gap-2">
            Settings <Settings className="h-4.5 w-4.5 text-indigo-500" />
          </h1>
          <p className="text-xs text-[var(--muted-text)] font-light mt-0.5">
            Manage your account, security, notifications, and application preferences.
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
              <span className="text-[10px] font-medium text-[var(--foreground)] block leading-none">{settings.name}</span>
              <span className="text-[8px] text-[var(--muted-text)] font-light">Pro Plan</span>
            </div>
            <ChevronDown className="h-3 w-3 text-neutral-400" />
          </div>
        </div>
      </header>

      {/* Main Tab Controls Row */}
      <div className="px-6 py-2 border-b border-[var(--border-color)] flex justify-between items-center shrink-0">
        <div className="flex gap-4 border-b border-transparent text-xs font-semibold overflow-x-auto whitespace-nowrap scrollbar-none">
          {["Account", "Profile", "Security", "Notifications", "Email Templates", "Billing", "Team", "Data & Privacy"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`pb-3 relative transition ${
                activeTab === tab ? "text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500" : "text-neutral-400 hover:text-[var(--foreground)]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Double Column Layout */}
      <div className="flex-1 flex overflow-hidden">
        {activeTab === "Account" ? (
          <>
            {/* Left Column: Account, App, and Advanced Settings */}
            <section className="flex-1 p-6 overflow-y-auto bg-[var(--background)] space-y-6 text-xs font-light">
              
              {/* Account Settings Panel */}
              <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-5 shadow-sm space-y-4">
                <div>
                  <h3 className="font-semibold text-xs text-[var(--foreground)]">Account Settings</h3>
                  <p className="text-[10.5px] text-[var(--muted-text)] mt-0.5 font-light">Manage your account details and preferences.</p>
                </div>

                <div className="space-y-4">
                  {/* Account Name */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-[var(--border-color)] pb-3">
                    <div className="space-y-0.5">
                      <span className="font-medium text-[var(--foreground)] block">Account Name</span>
                      <span className="text-[10px] text-[var(--muted-text)] block">Choose how your name appears in MeetAI.</span>
                    </div>

                    {isEditingName ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={nameInput}
                          onChange={(e) => setNameInput(e.target.value)}
                          className="bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-2.5 py-1 text-xs text-[var(--foreground)] outline-none"
                        />
                        <button onClick={handleSaveName} className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded text-emerald-500">
                          <Check className="h-4 w-4" />
                        </button>
                        <button onClick={() => setIsEditingName(false)} className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded text-red-500">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-[var(--foreground)]">{settings.name}</span>
                        <button
                          onClick={() => { setNameInput(settings.name); setIsEditingName(true); }}
                          className="px-2.5 py-1 border border-[var(--border-color)] hover:bg-[var(--card-hover-bg)] text-neutral-500 hover:text-[var(--foreground)] rounded-lg flex items-center gap-1 transition"
                        >
                          Edit
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Email Address */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-[var(--border-color)] pb-3">
                    <div className="space-y-0.5">
                      <span className="font-medium text-[var(--foreground)] block">Email Address</span>
                      <span className="text-[10px] text-[var(--muted-text)] block">Update your email address.</span>
                    </div>

                    {isEditingEmail ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="email"
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          className="bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-2.5 py-1 text-xs text-[var(--foreground)] outline-none"
                        />
                        <button onClick={handleSaveEmail} className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded text-emerald-500">
                          <Check className="h-4 w-4" />
                        </button>
                        <button onClick={() => setIsEditingEmail(false)} className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded text-red-500">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-[var(--foreground)]">{settings.email}</span>
                        <button
                          onClick={() => { setEmailInput(settings.email); setIsEditingEmail(true); }}
                          className="px-2.5 py-1 border border-[var(--border-color)] hover:bg-[var(--card-hover-bg)] text-neutral-500 hover:text-[var(--foreground)] rounded-lg flex items-center gap-1 transition"
                        >
                          Edit
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Language Selector */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-[var(--border-color)] pb-3">
                    <div className="space-y-0.5">
                      <span className="font-medium text-[var(--foreground)] block">Language</span>
                      <span className="text-[10px] text-[var(--muted-text)] block">Choose your preferred language.</span>
                    </div>
                    <select
                      value={settings.language}
                      onChange={(e) => saveSettings({ ...settings, language: e.target.value })}
                      className="bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none"
                    >
                      <option>English (US)</option>
                      <option>Spanish</option>
                      <option>French</option>
                      <option>German</option>
                    </select>
                  </div>

                  {/* Time Zone */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <span className="font-medium text-[var(--foreground)] block">Time Zone</span>
                      <span className="text-[10px] text-[var(--muted-text)] block">Set your default time zone.</span>
                    </div>
                    <select
                      value={settings.timezone}
                      onChange={(e) => saveSettings({ ...settings, timezone: e.target.value })}
                      className="bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none"
                    >
                      <option value="(GMT+05:30) Asia/Kolkata">(GMT+05:30) Asia/Kolkata</option>
                      <option value="(GMT-07:00) Pacific Time (PT)">(GMT-07:00) Pacific Time (PT)</option>
                      <option value="(GMT-05:00) Central Time (CT)">(GMT-05:00) Central Time (CT)</option>
                      <option value="(GMT-04:00) Eastern Time (ET)">(GMT-04:00) Eastern Time (ET)</option>
                      <option value="(GMT+00:00) London (GMT)">(GMT+00:00) London (GMT)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Application Settings Panel */}
              <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-5 shadow-sm space-y-4">
                <div>
                  <h3 className="font-semibold text-xs text-[var(--foreground)]">Application Settings</h3>
                  <p className="text-[10.5px] text-[var(--muted-text)] mt-0.5 font-light">Customize how MeetAI works for you.</p>
                </div>

                <div className="space-y-4 text-xs font-light">
                  {/* Theme Select */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-[var(--border-color)] pb-3">
                    <div className="space-y-0.5">
                      <span className="font-medium text-[var(--foreground)] block">Theme</span>
                      <span className="text-[10px] text-[var(--muted-text)] block">Choose your preferred theme.</span>
                    </div>
                    
                    <div className="flex bg-[var(--background)] p-0.5 border border-[var(--border-color)] rounded-lg">
                      {(["Light", "Dark", "System"] as const).map((t) => (
                        <button
                          key={t}
                          onClick={() => handleThemeChange(t)}
                          className={`px-3 py-1 rounded text-[10px] font-semibold transition ${
                            currentTheme === t
                              ? "bg-[var(--card-bg)] text-[var(--foreground)] shadow-sm border border-[var(--border-color)]"
                              : "text-neutral-400 hover:text-[var(--foreground)]"
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Default Landing Page */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-[var(--border-color)] pb-3">
                    <div className="space-y-0.5">
                      <span className="font-medium text-[var(--foreground)] block">Default Landing Page</span>
                      <span className="text-[10px] text-[var(--muted-text)] block">Choose which page you land on after login.</span>
                    </div>
                    <select
                      value={settings.landingPage}
                      onChange={(e) => saveSettings({ ...settings, landingPage: e.target.value })}
                      className="bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none"
                    >
                      <option>Overview Dashboard</option>
                      <option>Meetings & Drafts</option>
                      <option>Agent Inbox</option>
                      <option>Availability</option>
                    </select>
                  </div>

                  {/* Date Format */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-[var(--border-color)] pb-3">
                    <div className="space-y-0.5">
                      <span className="font-medium text-[var(--foreground)] block">Date Format</span>
                      <span className="text-[10px] text-[var(--muted-text)] block">Choose your preferred date format.</span>
                    </div>
                    <select
                      value={settings.dateFormat}
                      onChange={(e) => saveSettings({ ...settings, dateFormat: e.target.value })}
                      className="bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none"
                    >
                      <option>May 24, 2025 (MMM D, YYYY)</option>
                      <option>2025-05-24 (YYYY-MM-DD)</option>
                      <option>24/05/2025 (DD/MM/YYYY)</option>
                    </select>
                  </div>

                  {/* Time Format */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-[var(--border-color)] pb-3">
                    <div className="space-y-0.5">
                      <span className="font-medium text-[var(--foreground)] block">Time Format</span>
                      <span className="text-[10px] text-[var(--muted-text)] block">Choose your preferred time format.</span>
                    </div>
                    <select
                      value={settings.timeFormat}
                      onChange={(e) => saveSettings({ ...settings, timeFormat: e.target.value })}
                      className="bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none"
                    >
                      <option>12 Hour (AM/PM)</option>
                      <option>24 Hour</option>
                    </select>
                  </div>

                  {/* Week Starts On */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <span className="font-medium text-[var(--foreground)] block">Week Starts On</span>
                      <span className="text-[10px] text-[var(--muted-text)] block">Choose the first day of your week.</span>
                    </div>
                    <div className="flex bg-[var(--background)] p-0.5 border border-[var(--border-color)] rounded-lg">
                      {(["Mon", "Sun", "Sat"] as const).map((day) => (
                        <button
                          key={day}
                          onClick={() => saveSettings({ ...settings, weekStartsOn: day })}
                          className={`px-3.5 py-1 rounded text-[10px] font-semibold transition ${
                            settings.weekStartsOn === day
                              ? "bg-[var(--card-bg)] text-[var(--foreground)] shadow-sm border border-[var(--border-color)]"
                              : "text-neutral-400 hover:text-[var(--foreground)]"
                          }`}
                        >
                          {day}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Advanced Settings Panel */}
              <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-5 shadow-sm space-y-4">
                <div>
                  <h3 className="font-semibold text-xs text-[var(--foreground)]">Advanced Settings</h3>
                  <p className="text-[10.5px] text-[var(--muted-text)] mt-0.5 font-light">Advanced configurations and system preferences.</p>
                </div>

                <div className="divide-y divide-[var(--border-color)] font-light text-[10.5px]">
                  <div className="flex justify-between items-center py-3 cursor-pointer hover:bg-[var(--card-hover-bg)]/10 transition">
                    <div className="flex items-center gap-3">
                      <Sliders className="h-4.5 w-4.5 text-neutral-400" />
                      <div>
                        <span className="font-medium text-[var(--foreground)] block">AI Agent Behavior</span>
                        <span className="text-[9px] text-[var(--muted-text)] block mt-0.5">Customize how your AI agent handles conversations.</span>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-neutral-400" />
                  </div>

                  <div className="flex justify-between items-center py-3 cursor-pointer hover:bg-[var(--card-hover-bg)]/10 transition">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-4.5 w-4.5 text-neutral-400" />
                      <div>
                        <span className="font-medium text-[var(--foreground)] block">Calendar & Scheduling</span>
                        <span className="text-[9px] text-[var(--muted-text)] block mt-0.5">Advanced calendar and scheduling preferences.</span>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-neutral-400" />
                  </div>

                  <div className="flex justify-between items-center py-3 cursor-pointer hover:bg-[var(--card-hover-bg)]/10 transition">
                    <div className="flex items-center gap-3">
                      <Info className="h-4.5 w-4.5 text-neutral-400" />
                      <div>
                        <span className="font-medium text-[var(--foreground)] block">Data Management</span>
                        <span className="text-[9px] text-[var(--muted-text)] block mt-0.5">Export, import or clear your data.</span>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-neutral-400" />
                  </div>
                </div>
              </div>
            </section>

            {/* Right Column: Account Summary, Quick links, Danger Zone */}
            <section className="w-80 border-l border-[var(--border-color)] p-5 space-y-6 shrink-0 bg-[var(--sidebar-bg)] overflow-y-auto">
              {/* Account Summary Card */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Account Summary</h4>

                <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-4 space-y-4 shadow-inner">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      AM
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-[var(--foreground)] block leading-tight">{settings.name}</span>
                      <span className="text-[9.5px] text-[var(--muted-text)] block truncate mt-0.5">{settings.email}</span>
                      <span className="mt-1 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 text-[8px] font-bold px-1.5 py-0.2 rounded uppercase inline-block">
                        Pro Plan
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 text-[10px] font-medium border-t border-[var(--border-color)] pt-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[var(--muted-text)] font-light">Member Since</span>
                      <span>Jan 15, 2025</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[var(--muted-text)] font-light">Plan</span>
                      <span>Pro Plan</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[var(--muted-text)] font-light">Renews On</span>
                      <span>Jun 15, 2025</span>
                    </div>
                  </div>

                  <button className="w-full bg-[var(--background)] border border-[var(--border-color)] hover:border-neutral-400 py-2 rounded-lg text-[9.5px] font-semibold transition text-[var(--foreground)]">
                    Manage Subscription →
                  </button>
                </div>
              </div>

              {/* Quick Links Card */}
              <div className="space-y-4 border-t border-[var(--border-color)] pt-5">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Quick Links</h4>

                <div className="space-y-3 font-medium text-[10.5px]">
                  {[
                    "What's New", "Help Center", "Keyboard Shortcuts", "System Status"
                  ].map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center cursor-pointer hover:underline text-[var(--foreground)]">
                      <span>{item}</span>
                      <ChevronRight className="h-3.5 w-3.5 text-neutral-400" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Danger Zone Card */}
              <div className="space-y-4 border-t border-[var(--border-color)] pt-5 text-[10px]">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-red-500">Danger Zone</h4>

                <div className="space-y-4">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="font-semibold text-[var(--foreground)] block">Sign out from all devices</span>
                      <span className="text-[9px] text-[var(--muted-text)] block mt-0.5 leading-normal">Sign out from all active sessions.</span>
                    </div>
                    <button className="px-3 py-1.5 border border-red-200 dark:border-red-950 text-red-500 hover:bg-red-500/10 rounded-lg font-semibold shrink-0">
                      Sign out all
                    </button>
                  </div>

                  <div className="flex justify-between items-start gap-2 border-t border-[var(--border-color)] pt-3">
                    <div>
                      <span className="font-semibold text-[var(--foreground)] block">Delete Account</span>
                      <span className="text-[9px] text-[var(--muted-text)] block mt-0.5 leading-normal">Permanently delete your account and all data.</span>
                    </div>
                    <button className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold shrink-0">
                      Delete Account
                    </button>
                  </div>
                </div>
              </div>

              {/* App Version Card */}
              <div className="space-y-3.5 border-t border-[var(--border-color)] pt-5">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">App Version</h4>
                
                <div className="flex justify-between items-center bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-3 shadow-inner">
                  <div>
                    <span className="font-bold text-[var(--foreground)] block text-[10px]">MeetAI Web</span>
                    <span className="text-[8.5px] text-[var(--muted-text)] block mt-0.5 leading-none">Last updated: May 20, 2025</span>
                  </div>
                  <span className="bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold px-2 py-0.5 rounded text-[9px] uppercase tracking-wider">
                    v1.0.0
                  </span>
                </div>

                <button className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                  Check for updates →
                </button>
              </div>
            </section>
          </>
        ) : (
          <section className="flex-1 p-6 overflow-y-auto bg-[var(--background)] flex items-center justify-center text-xs text-neutral-500 font-light italic">
            {activeTab === "Profile" && "Profile settings configuration loaded."}
            {activeTab === "Security" && "Security credentials management loaded."}
            {activeTab === "Notifications" && "Notifications delivery routing loaded."}
            {activeTab === "Email Templates" && "Inbound & outbound communication templates loaded."}
            {activeTab === "Billing" && "Payment subscription processing loaded."}
            {activeTab === "Team" && "Shared workspace collaboration policies loaded."}
            {activeTab === "Data & Privacy" && "GDPR & data privacy governance settings loaded."}
          </section>
        )}
      </div>
    </div>
  );
}
