"use client";

import { useState, useEffect } from "react";
import { Search, Bell, Sparkles, Filter, ChevronDown, Check, X, Video, Calendar, MessageSquare, Briefcase, Sliders, LayoutGrid, CheckCircle2, MoreVertical, Plug, HelpCircle, Heart, Plus, Mail } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import Link from "next/link";

interface IntegrationItem {
  id: string;
  name: string;
  description: string;
  category: "Calendar" | "Communication" | "Video Conferencing" | "Productivity" | "AI & Automation";
  connected: boolean;
  email?: string;
  workspace?: string;
  syncedText?: string;
  iconType: "gcal" | "gmail" | "zoom" | "slack" | "outlook" | "m365" | "gmeet" | "gcontacts" | "teams" | "todoist" | "zapier" | "notion" | "hubspot" | "pipedrive" | "salesforce" | "make";
}

const INITIAL_INTEGRATIONS: IntegrationItem[] = [
  {
    id: "1",
    name: "Google Calendar",
    description: "Sync your Google calendar and manage availability.",
    category: "Calendar",
    connected: true,
    email: "arjun.mehta@gmail.com",
    syncedText: "Synced 2 min ago",
    iconType: "gcal"
  },
  {
    id: "2",
    name: "Gmail",
    description: "Connect your Gmail for scheduling alerts.",
    category: "Communication",
    connected: true,
    email: "arjun.mehta@gmail.com",
    syncedText: "Synced 3 min ago",
    iconType: "gmail"
  },
  {
    id: "3",
    name: "Zoom",
    description: "Generate Zoom meeting links automatically.",
    category: "Video Conferencing",
    connected: true,
    email: "arjun.mehta@gmail.com",
    syncedText: "Synced 5 min ago",
    iconType: "zoom"
  },
  {
    id: "4",
    name: "Slack",
    description: "Post notifications to Slack channels.",
    category: "Communication",
    connected: true,
    workspace: "MeetAI Workspace",
    syncedText: "Synced 1 min ago",
    iconType: "slack"
  },
  {
    id: "5",
    name: "Outlook Calendar",
    description: "Sync your Outlook calendar and manage availability.",
    category: "Calendar",
    connected: false,
    iconType: "outlook"
  },
  {
    id: "6",
    name: "Microsoft 365",
    description: "Connect your Microsoft 365 account and apps.",
    category: "Productivity",
    connected: false,
    iconType: "m365"
  },
  {
    id: "7",
    name: "Google Meet",
    description: "Add Google Meet to your scheduled events.",
    category: "Video Conferencing",
    connected: false,
    iconType: "gmeet"
  },
  {
    id: "8",
    name: "Google Contacts",
    description: "Sync contacts to personalize your interactions.",
    category: "Productivity",
    connected: false,
    iconType: "gcontacts"
  },
  {
    id: "9",
    name: "Microsoft Teams",
    description: "Schedule and join Teams meetings seamlessly.",
    category: "Video Conferencing",
    connected: false,
    iconType: "teams"
  },
  {
    id: "10",
    name: "Todoist",
    description: "Create tasks and follow-ups automatically.",
    category: "Productivity",
    connected: false,
    iconType: "todoist"
  },
  {
    id: "11",
    name: "Zapier",
    description: "Automate workflows with thousands of apps.",
    category: "AI & Automation",
    connected: false,
    iconType: "zapier"
  },
  {
    id: "12",
    name: "Notion",
    description: "Save meeting notes and briefs to Notion.",
    category: "Productivity",
    connected: false,
    iconType: "notion"
  },
  {
    id: "13",
    name: "HubSpot",
    description: "Sync contacts and activities with HubSpot.",
    category: "Productivity", // mapped under CRM/Productivity
    connected: false,
    iconType: "hubspot"
  },
  {
    id: "14",
    name: "Pipedrive",
    description: "Keep your deals and meetings in sync.",
    category: "Productivity",
    connected: false,
    iconType: "pipedrive"
  },
  {
    id: "15",
    name: "Salesforce",
    description: "Sync leads, contacts, and meetings.",
    category: "Productivity",
    connected: false,
    iconType: "salesforce"
  },
  {
    id: "16",
    name: "Make (Integromat)",
    description: "Automate scenarios and workflows.",
    category: "AI & Automation",
    connected: false,
    iconType: "make"
  }
];

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<IntegrationItem[]>(INITIAL_INTEGRATIONS);
  const [activeTab, setActiveTab] = useState<"All" | "Calendar" | "Communication" | "Video Conferencing" | "Productivity" | "AI & Automation">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryDropdown, setSelectedCategoryDropdown] = useState("All Categories");
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

  // Modal integration auth states
  const [authModalItem, setAuthModalItem] = useState<IntegrationItem | null>(null);
  const [authEmailInput, setAuthEmailInput] = useState("arjun.mehta@gmail.com");

  // Load from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem("meetai_integrations");
    if (saved) {
      setIntegrations(JSON.parse(saved));
    }
  }, []);

  const saveIntegrations = (updated: IntegrationItem[]) => {
    setIntegrations(updated);
    localStorage.setItem("meetai_integrations", JSON.stringify(updated));
  };

  const handleConnectClick = (item: IntegrationItem) => {
    setAuthModalItem(item);
    if (item.iconType === "slack") {
      setAuthEmailInput("MeetAI Workspace");
    } else {
      setAuthEmailInput("arjun.mehta@gmail.com");
    }
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authModalItem) return;

    const updated = integrations.map(item => {
      if (item.id === authModalItem.id) {
        return {
          ...item,
          connected: true,
          email: authModalItem.iconType === "slack" ? undefined : authEmailInput,
          workspace: authModalItem.iconType === "slack" ? authEmailInput : undefined,
          syncedText: "Synced just now"
        };
      }
      return item;
    });

    saveIntegrations(updated);
    setAuthModalItem(null);
  };

  const handleDisconnect = (id: string) => {
    const updated = integrations.map(item => {
      if (item.id === id) {
        return {
          ...item,
          connected: false,
          email: undefined,
          workspace: undefined,
          syncedText: undefined
        };
      }
      return item;
    });
    saveIntegrations(updated);
  };

  // Connected integrations
  const connectedItems = integrations.filter(item => item.connected);

  // Filter items
  const filteredAvailableItems = integrations.filter(item => {
    // 1. Search Query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = item.name.toLowerCase().includes(q);
      const matchDesc = item.description.toLowerCase().includes(q);
      if (!matchName && !matchDesc) return false;
    }

    // 2. Tab Category filter
    if (activeTab !== "All" && item.category !== activeTab) return false;

    // 3. Dropdown Category filter
    if (selectedCategoryDropdown !== "All Categories" && item.category !== selectedCategoryDropdown) return false;

    // 4. Exclude items already connected so they don't double show
    if (item.connected) return false;

    return true;
  });

  const renderIcon = (type: string) => {
    switch (type) {
      case "gcal":
        return <div className="h-9 w-9 rounded-lg bg-blue-100 dark:bg-blue-950 flex items-center justify-center font-bold text-blue-600 dark:text-blue-400">31</div>;
      case "gmail":
        return <div className="h-9 w-9 rounded-lg bg-red-100 dark:bg-red-950 flex items-center justify-center font-bold text-red-600 dark:text-red-400">M</div>;
      case "zoom":
        return <div className="h-9 w-9 rounded-lg bg-blue-500 text-white flex items-center justify-center"><Video className="h-5 w-5" /></div>;
      case "slack":
        return <div className="h-9 w-9 rounded-lg bg-purple-100 dark:bg-purple-950 flex items-center justify-center font-bold text-purple-600 dark:text-purple-400">#</div>;
      case "outlook":
        return <div className="h-9 w-9 rounded-lg bg-blue-50 dark:bg-blue-950/20 text-blue-600 flex items-center justify-center"><Calendar className="h-5 w-5" /></div>;
      case "m365":
        return <div className="h-9 w-9 rounded-lg bg-orange-100 dark:bg-orange-950 flex items-center justify-center font-bold text-orange-600 dark:text-orange-400">O</div>;
      case "gmeet":
        return <div className="h-9 w-9 rounded-lg bg-emerald-100 dark:bg-emerald-950/20 text-emerald-600 flex items-center justify-center"><Video className="h-5 w-5" /></div>;
      case "gcontacts":
        return <div className="h-9 w-9 rounded-lg bg-indigo-100 dark:bg-indigo-950/20 text-indigo-600 flex items-center justify-center"><Plus className="h-5 w-5" /></div>;
      case "teams":
        return <div className="h-9 w-9 rounded-lg bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 flex items-center justify-center font-bold">T</div>;
      case "todoist":
        return <div className="h-9 w-9 rounded-lg bg-red-50 dark:bg-red-950/20 text-red-500 flex items-center justify-center font-bold">✓</div>;
      case "zapier":
        return <div className="h-9 w-9 rounded-lg bg-orange-50 dark:bg-orange-950/20 text-orange-600 flex items-center justify-center font-bold">Z</div>;
      case "notion":
        return <div className="h-9 w-9 rounded-lg bg-neutral-100 dark:bg-neutral-800 border flex items-center justify-center font-bold text-black dark:text-white">N</div>;
      case "hubspot":
        return <div className="h-9 w-9 rounded-lg bg-orange-50 dark:bg-orange-950/20 text-orange-600 flex items-center justify-center font-bold">H</div>;
      case "pipedrive":
        return <div className="h-9 w-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 flex items-center justify-center font-bold">P</div>;
      case "salesforce":
        return <div className="h-9 w-9 rounded-lg bg-sky-100 dark:bg-sky-950/20 text-sky-600 flex items-center justify-center font-bold">S</div>;
      case "make":
        return <div className="h-9 w-9 rounded-lg bg-indigo-100 dark:bg-indigo-950/20 text-indigo-600 flex items-center justify-center font-bold">M</div>;
      default:
        return <Plug className="h-5 w-5 text-neutral-400" />;
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden max-w-[1600px] w-full mx-auto relative">
      {/* Header bar */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-color)] pb-4 p-6 shrink-0">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--foreground)] flex items-center gap-2">
            Integrations <Plug className="h-4.5 w-4.5 text-indigo-500" />
          </h1>
          <p className="text-xs text-[var(--muted-text)] font-light mt-0.5">
            Connect your favorite tools and services to supercharge your scheduling.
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
          {["All Integrations", "Calendar", "Communication", "Video Conferencing", "Productivity", "AI & Automation"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`pb-3 relative transition ${
                (activeTab === "All" && tab === "All Integrations") || activeTab === tab
                  ? "text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500"
                  : "text-neutral-400 hover:text-[var(--foreground)]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Double Column Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Column: Grid list of connected & all integrations */}
        <section className="flex-1 p-6 overflow-y-auto bg-[var(--background)] space-y-8 text-xs font-light">
          {/* Filters Bar */}
          <div className="flex gap-3 flex-wrap items-center">
            <div className="relative w-64">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-400" />
              <input
                type="text"
                placeholder="Search integrations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[var(--foreground)] placeholder-neutral-400 outline-none focus:border-neutral-700 transition"
              />
            </div>

            <div className="relative">
              <button
                onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                className="px-3.5 py-1.5 bg-[var(--card-bg)] border border-[var(--border-color)] text-[var(--foreground)] rounded-lg text-xs font-semibold hover:bg-[var(--card-hover-bg)] flex items-center gap-1.5 transition cursor-pointer"
              >
                <span>{selectedCategoryDropdown}</span>
                <ChevronDown className="h-3.5 w-3.5 text-neutral-400" />
              </button>

              {showCategoryDropdown && (
                <div className="absolute left-0 mt-1 w-44 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg shadow-xl py-1 z-30 text-[10px]">
                  {["All Categories", "Calendar", "Communication", "Video Conferencing", "Productivity", "AI & Automation"].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setSelectedCategoryDropdown(cat);
                        setShowCategoryDropdown(false);
                      }}
                      className="w-full text-left px-3 py-1.5 hover:bg-[var(--card-hover-bg)] text-[var(--foreground)]"
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Connected Integrations Section */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-xs text-[var(--foreground)]">Connected Integrations</h3>
                <p className="text-[10px] text-[var(--muted-text)] mt-0.5">Your active connections.</p>
              </div>
              <button className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                View all connected →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {connectedItems.map((item) => (
                <div key={item.id} className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-4 flex flex-col justify-between h-[135px] shadow-sm relative group hover:border-neutral-400 transition">
                  <div className="flex justify-between items-start">
                    {renderIcon(item.iconType)}
                    <button
                      onClick={() => handleDisconnect(item.id)}
                      className="text-[9.5px] font-semibold text-red-500 hover:underline opacity-0 group-hover:opacity-100 transition absolute top-4 right-4"
                    >
                      Disconnect
                    </button>
                  </div>

                  <div className="space-y-1">
                    <span className="font-semibold text-xs text-[var(--foreground)] block">{item.name}</span>
                    <span className="text-[9.5px] text-[var(--muted-text)] block truncate">
                      {item.email || item.workspace}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-[var(--border-color)]">
                    <span className="text-[8px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-1.5 py-0.2 rounded border border-emerald-100 dark:border-emerald-900/30 uppercase">
                      Connected
                    </span>
                    <span className="text-[8.5px] text-[var(--muted-text)]">{item.syncedText}</span>
                  </div>
                </div>
              ))}
              {connectedItems.length === 0 && (
                <div className="col-span-full text-center py-6 border border-dashed border-[var(--border-color)] rounded-xl text-[10px] text-neutral-400 italic">
                  No active connections.
                </div>
              )}
            </div>
          </div>

          {/* All Integrations Section */}
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-xs text-[var(--foreground)]">All Integrations</h3>
              <p className="text-[10px] text-[var(--muted-text)] mt-0.5">Connect new tools and discover more integrations.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredAvailableItems.map((item) => (
                <div key={item.id} className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-4 flex flex-col justify-between h-[155px] shadow-sm hover:border-neutral-400 transition">
                  <div className="flex justify-between items-start">
                    {renderIcon(item.iconType)}
                    <button
                      onClick={() => handleConnectClick(item)}
                      className="px-2.5 py-1 border border-[var(--border-color)] hover:border-neutral-400 rounded-lg text-[10px] font-semibold text-[var(--foreground)] transition active:scale-[0.98]"
                    >
                      Connect
                    </button>
                  </div>

                  <div className="space-y-1">
                    <span className="font-semibold text-xs text-[var(--foreground)] block">{item.name}</span>
                    <span className="text-[9.5px] text-[var(--muted-text)] block leading-relaxed h-[36px] overflow-hidden">
                      {item.description}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-[var(--border-color)] flex">
                    <span className={`text-[8.5px] font-bold px-1.5 py-0.2 rounded uppercase ${
                      item.category === "Calendar" ? "bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400" :
                      item.category === "Communication" ? "bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400" :
                      item.category === "Video Conferencing" ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400" :
                      item.category === "AI & Automation" ? "bg-orange-50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400" :
                      "bg-neutral-50 dark:bg-neutral-800 text-neutral-500"
                    }`}>
                      {item.category}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center pt-6">
              <span className="text-[10px] text-neutral-500 font-light">
                Can't find the integration you need?{" "}
                <Link href="#" className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">
                  Request a new integration →
                </Link>
              </span>
            </div>
          </div>
        </section>

        {/* Right Column: Connection Health, Status & Help cards */}
        <section className="w-80 border-l border-[var(--border-color)] p-5 space-y-6 shrink-0 bg-[var(--sidebar-bg)] overflow-y-auto">
          {/* Your Connections Progress card */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Your Connections</h4>

            <div className="flex items-center gap-6 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-4 shadow-inner">
              {/* Radial gauge progress */}
              <div className="relative h-18 w-18 flex items-center justify-center shrink-0">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="36" cy="36" r="30" stroke="var(--border-color)" strokeWidth="6" fill="transparent" />
                  <circle
                    cx="36" cy="36" r="30"
                    stroke="#10b981" strokeWidth="6" fill="transparent"
                    strokeDasharray={`${2 * Math.PI * 30}`}
                    strokeDashoffset={`${2 * Math.PI * 30 * (1 - connectedItems.length / 16)}`}
                    className="transition-all duration-300"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-xs font-bold block">{connectedItems.length}</span>
                  <span className="text-[7.5px] text-[var(--muted-text)] uppercase font-semibold leading-none">Connected</span>
                </div>
              </div>

              <div className="space-y-1.5 text-[9.5px] font-semibold text-[var(--foreground)]">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span>{connectedItems.length} Active</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  <span>0 Expiring Soon</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                  <span>{16 - connectedItems.length} Disconnected</span>
                </div>
              </div>
            </div>

            <button className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              Manage all connections →
            </button>
          </div>

          {/* Integration Health Card */}
          <div className="space-y-4 border-t border-[var(--border-color)] pt-5">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Integration Health</h4>

            <div className="space-y-3 text-[10px] font-medium">
              <div className="flex justify-between items-center">
                <span className="text-[var(--muted-text)] font-light">All Systems</span>
                <span className="flex items-center gap-1 text-emerald-600 font-bold uppercase tracking-wide text-[8.5px]">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Operational
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[var(--muted-text)] font-light">Calendar Sync</span>
                <span className="flex items-center gap-1 text-emerald-600 font-bold uppercase tracking-wide text-[8.5px]">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Operational
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[var(--muted-text)] font-light">Email Processing</span>
                <span className="flex items-center gap-1 text-emerald-600 font-bold uppercase tracking-wide text-[8.5px]">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Operational
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[var(--muted-text)] font-light">AI Services</span>
                <span className="flex items-center gap-1 text-emerald-600 font-bold uppercase tracking-wide text-[8.5px]">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Operational
                </span>
              </div>
            </div>

            <Link href="#" className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline block pt-1.5">
              View status page →
            </Link>
          </div>

          {/* Popular Integrations */}
          <div className="space-y-4 border-t border-[var(--border-color)] pt-5">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Popular Integrations</h4>

            <div className="space-y-3 text-[10.5px] font-semibold">
              {[
                { name: "Google Calendar", type: "gcal" },
                { name: "Slack", type: "slack" },
                { name: "Zoom", type: "zoom" },
                { name: "Gmail", type: "gmail" },
                { name: "Notion", type: "notion" }
              ].map((item, idx) => (
                <div key={idx} className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    {renderIcon(item.type)}
                    <span>{item.name}</span>
                  </div>
                  <button className="h-5 w-5 bg-[var(--card-bg)] border border-[var(--border-color)] hover:bg-[var(--card-hover-bg)] flex items-center justify-center rounded text-[10px]">
                    +
                  </button>
                </div>
              ))}
            </div>

            <Link href="#" className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline block pt-1.5">
              View all popular integrations →
            </Link>
          </div>

          {/* Need help? */}
          <div className="space-y-4 border-t border-[var(--border-color)] pt-5 text-[10px]">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Need help?</h4>
            <p className="text-[9.5px] text-[var(--muted-text)] font-light leading-relaxed">View our integration guide or contact support for assistance.</p>
            
            <div className="space-y-2.5 font-medium text-[var(--foreground)]">
              <Link href="#" className="flex gap-2 items-center hover:underline">
                <HelpCircle className="h-4 w-4 text-neutral-400 shrink-0" />
                <span>Integration Guide →</span>
              </Link>
              <Link href="#" className="flex gap-2 items-center hover:underline">
                <Heart className="h-4 w-4 text-neutral-400 shrink-0" />
                <span>Contact Support →</span>
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* AUTHENTICATION / CONNECT DIALOG MODAL */}
      {authModalItem && (
        <div className="fixed inset-0 bg-neutral-950/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-sm border border-[var(--border-color)] bg-[var(--card-bg)] rounded-xl p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-3">
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Connect {authModalItem.name}</h3>
              <button
                onClick={() => setAuthModalItem(null)}
                className="text-neutral-400 hover:text-[var(--foreground)]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4 text-xs font-light">
              <div className="space-y-1.5">
                <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">
                  {authModalItem.iconType === "slack" ? "Workspace Name" : "Account Email"}
                </label>
                <input
                  type="text"
                  required
                  placeholder={authModalItem.iconType === "slack" ? "e.g. Acme Workspace" : "arjun.mehta@gmail.com"}
                  value={authEmailInput}
                  onChange={(e) => setAuthEmailInput(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3.5 py-2 text-xs text-[var(--foreground)] outline-none focus:border-neutral-700 transition"
                />
              </div>

              <div className="p-3 bg-neutral-50 dark:bg-neutral-900/40 rounded-lg text-[9.5px] leading-relaxed text-[var(--muted-text)]">
                By connecting, you authorize MeetAI to read, write, and sync data from your {authModalItem.name} account to facilitate scheduling.
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 py-2.5 text-xs font-semibold text-white transition duration-150 active:scale-[0.98]"
              >
                Authorize & Connect
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
