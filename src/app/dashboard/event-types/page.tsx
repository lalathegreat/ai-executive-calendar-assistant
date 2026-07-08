"use client";

import { useState, useEffect } from "react";
import { Search, Bell, Sparkles, Filter, ChevronDown, MoreVertical, Plus, Calendar, Video, Clock, Link as LinkIcon, BarChart2, Check, X, Trash2, Sliders, Play, AlertCircle, CheckCircle } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import Link from "next/link";

interface EventType {
  id: string;
  title: string;
  description: string;
  type: "One-on-One" | "Group" | "Round Robin" | "Collective";
  location: "Zoom" | "Google Meet";
  duration: string;
  availability: string;
  bookings: number;
  active: boolean;
  category: "all" | "team";
  details: {
    durationText: string;
    bufferText: string;
    availabilityText: string;
    noticeText: string;
    maxBookingsText: string;
    bookingLink: string;
    analytics: {
      bookings: number;
      hours: number;
      reschedule: string;
      noshow: string;
    };
  };
}

const INITIAL_EVENT_TYPES: EventType[] = [
  {
    id: "1",
    title: "Product Discovery Call",
    description: "Understand your needs and explore how we can help.",
    type: "One-on-One",
    location: "Zoom",
    duration: "60 min",
    availability: "Working hours",
    bookings: 128,
    active: true,
    category: "all",
    details: {
      durationText: "60 minutes",
      bufferText: "15 minutes before and after",
      availabilityText: "Working hours",
      noticeText: "2 hours",
      maxBookingsText: "5 bookings",
      bookingLink: "meetai.com/arjun/product-discovery",
      analytics: { bookings: 128, hours: 85.3, reschedule: "8%", noshow: "2%" }
    }
  },
  {
    id: "2",
    title: "Strategy Session",
    description: "Deep dive into strategy and roadmap planning.",
    type: "One-on-One",
    location: "Google Meet",
    duration: "90 min",
    availability: "Mon, Tue, Wed, Fri",
    bookings: 96,
    active: true,
    category: "all",
    details: {
      durationText: "90 minutes",
      bufferText: "15 minutes before and after",
      availabilityText: "Mon, Tue, Wed, Fri",
      noticeText: "4 hours",
      maxBookingsText: "3 bookings",
      bookingLink: "meetai.com/arjun/strategy-session",
      analytics: { bookings: 96, hours: 144.0, reschedule: "5%", noshow: "1%" }
    }
  },
  {
    id: "3",
    title: "Design Review",
    description: "Review designs and provide feedback.",
    type: "One-on-One",
    location: "Zoom",
    duration: "45 min",
    availability: "Working hours",
    bookings: 74,
    active: true,
    category: "all",
    details: {
      durationText: "45 minutes",
      bufferText: "10 minutes before and after",
      availabilityText: "Working hours",
      noticeText: "1 hour",
      maxBookingsText: "6 bookings",
      bookingLink: "meetai.com/arjun/design-review",
      analytics: { bookings: 74, hours: 55.5, reschedule: "12%", noshow: "3%" }
    }
  },
  {
    id: "4",
    title: "Client Check-in",
    description: "Regular check-in to discuss progress.",
    type: "One-on-One",
    location: "Google Meet",
    duration: "30 min",
    availability: "Working hours",
    bookings: 54,
    active: true,
    category: "all",
    details: {
      durationText: "30 minutes",
      bufferText: "5 minutes before and after",
      availabilityText: "Working hours",
      noticeText: "2 hours",
      maxBookingsText: "8 bookings",
      bookingLink: "meetai.com/arjun/client-check-in",
      analytics: { bookings: 54, hours: 27.0, reschedule: "4%", noshow: "0%" }
    }
  },
  {
    id: "5",
    title: "Team Standup",
    description: "Daily team sync and updates.",
    type: "Group",
    location: "Google Meet",
    duration: "15 min",
    availability: "Weekdays",
    bookings: 42,
    active: true,
    category: "team",
    details: {
      durationText: "15 minutes",
      bufferText: "None",
      availabilityText: "Weekdays",
      noticeText: "12 hours",
      maxBookingsText: "1 booking",
      bookingLink: "meetai.com/team/standup",
      analytics: { bookings: 42, hours: 10.5, reschedule: "2%", noshow: "1%" }
    }
  },
  {
    id: "6",
    title: "Round Robin Consultation",
    description: "Meet with the right expert.",
    type: "Round Robin",
    location: "Zoom",
    duration: "60 min",
    availability: "Working hours",
    bookings: 31,
    active: true,
    category: "all",
    details: {
      durationText: "60 minutes",
      bufferText: "15 minutes before and after",
      availabilityText: "Working hours",
      noticeText: "2 hours",
      maxBookingsText: "4 bookings",
      bookingLink: "meetai.com/arjun/round-robin",
      analytics: { bookings: 31, hours: 31.0, reschedule: "15%", noshow: "4%" }
    }
  },
  {
    id: "7",
    title: "Workshop",
    description: "Interactive workshop session.",
    type: "Group",
    location: "Google Meet",
    duration: "120 min",
    availability: "Tue, Wed, Thu",
    bookings: 18,
    active: true,
    category: "team",
    details: {
      durationText: "120 minutes",
      bufferText: "30 minutes before and after",
      availabilityText: "Tue, Wed, Thu",
      noticeText: "24 hours",
      maxBookingsText: "2 bookings",
      bookingLink: "meetai.com/team/workshop",
      analytics: { bookings: 18, hours: 36.0, reschedule: "10%", noshow: "2%" }
    }
  }
];

export default function EventTypesPage() {
  const [eventTypes, setEventTypes] = useState<EventType[]>(INITIAL_EVENT_TYPES);
  const [selectedId, setSelectedId] = useState<string>("1");
  
  // Navigation states
  const [activeCategory, setActiveCategory] = useState<"all" | "team">("all");
  const [activeFilterPill, setActiveFilterPill] = useState<"All" | "One-on-One" | "Group" | "Round Robin" | "Collective">("All");

  // Create modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newType, setNewType] = useState<"One-on-One" | "Group" | "Round Robin" | "Collective">("One-on-One");
  const [newLocation, setNewLocation] = useState<"Zoom" | "Google Meet">("Google Meet");
  const [newDuration, setNewDuration] = useState("30 min");
  const [newAvailability, setNewAvailability] = useState("Working hours");

  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Load from storage if exists
  useEffect(() => {
    const saved = localStorage.getItem("eventTypes");
    if (saved) {
      const parsed = JSON.parse(saved);
      setEventTypes(parsed);
    }
  }, []);

  const saveEventTypes = (updated: EventType[]) => {
    setEventTypes(updated);
    localStorage.setItem("eventTypes", JSON.stringify(updated));
  };

  const handleToggleActive = (id: string) => {
    const updated = eventTypes.map(et => {
      if (et.id === id) return { ...et, active: !et.active };
      return et;
    });
    saveEventTypes(updated);
  };

  const handleDelete = (id: string) => {
    const updated = eventTypes.filter(et => et.id !== id);
    saveEventTypes(updated);
    if (selectedId === id && updated.length > 0) {
      setSelectedId(updated[0].id);
    }
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDesc) return;
    const durationNum = newDuration.split(" ")[0];
    const newEvent: EventType = {
      id: Date.now().toString(),
      title: newTitle,
      description: newDesc,
      type: newType,
      location: newLocation,
      duration: newDuration,
      availability: newAvailability,
      bookings: 0,
      active: true,
      category: activeCategory,
      details: {
        durationText: `${durationNum} minutes`,
        bufferText: "10 minutes before and after",
        availabilityText: newAvailability,
        noticeText: "2 hours",
        maxBookingsText: "5 bookings",
        bookingLink: `meetai.com/arjun/${newTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        analytics: { bookings: 0, hours: 0, reschedule: "0%", noshow: "0%" }
      }
    };
    const updated = [...eventTypes, newEvent];
    saveEventTypes(updated);
    setSelectedId(newEvent.id);
    setShowCreateModal(false);
    setNewTitle("");
    setNewDesc("");
  };

  // Filters
  const filteredEvents = eventTypes.filter(et => {
    // 1. Filter by category (All Event Types vs Team Event Types)
    if (activeCategory === "team" && et.category !== "team") return false;
    
    // 2. Filter by pill type
    if (activeFilterPill === "All") return true;
    return et.type === activeFilterPill;
  });

  const selectedEvent = eventTypes.find(et => et.id === selectedId) || eventTypes[0];

  return (
    <div className="flex-1 flex flex-col overflow-hidden max-w-[1600px] w-full mx-auto relative">
      {/* Header bar */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-color)] pb-4 p-6 shrink-0">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--foreground)] flex items-center gap-2">
            Event Types <Calendar className="h-4.5 w-4.5 text-indigo-500" />
          </h1>
          <p className="text-xs text-[var(--muted-text)] font-light mt-0.5">
            Create and manage different types of meetings for booking.
          </p>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-3">
          <div className="relative w-60">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search event types... ⌘K"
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
          <button
            onClick={() => setActiveCategory("all")}
            className={`pb-3 text-xs font-semibold relative transition ${
              activeCategory === "all"
                ? "text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500"
                : "text-neutral-400 hover:text-[var(--foreground)]"
            }`}
          >
            All Event Types
          </button>
          <button
            onClick={() => setActiveCategory("team")}
            className={`pb-3 text-xs font-semibold relative transition ${
              activeCategory === "team"
                ? "text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500"
                : "text-neutral-400 hover:text-[var(--foreground)]"
            }`}
          >
            Team Event Types
          </button>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition active:scale-[0.98]"
        >
          <Plus className="h-3.5 w-3.5" /> New Event Type
        </button>
      </div>

      {/* Double Column Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Column: Filter Pills & Event list */}
        <section className="flex-1 p-6 overflow-y-auto bg-[var(--background)] flex flex-col justify-between">
          <div className="space-y-4">
            {/* Filter Pills row */}
            <div className="flex justify-between items-center pb-2">
              <div className="flex gap-1.5">
                {(["All", "One-on-One", "Group", "Round Robin", "Collective"] as const).map((pill) => (
                  <button
                    key={pill}
                    onClick={() => setActiveFilterPill(pill)}
                    className={`px-3 py-1 text-[10px] font-semibold rounded-lg border transition ${
                      activeFilterPill === pill
                        ? "bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/30"
                        : "bg-[var(--card-bg)] border-[var(--border-color)] text-neutral-400 hover:text-[var(--foreground)]"
                    }`}
                  >
                    {pill}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 px-2.5 py-1 border border-[var(--border-color)] bg-[var(--card-bg)] rounded-lg text-[9.5px] font-semibold text-[var(--foreground)] cursor-pointer">
                  <span>Sort by: Popular</span>
                  <ChevronDown className="h-3 w-3 text-neutral-400" />
                </div>
                <button className="p-1 border border-[var(--border-color)] rounded-lg text-neutral-400 hover:text-[var(--foreground)]">
                  <Filter className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Grid Table */}
            <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl overflow-hidden shadow-sm">
              <table className="w-full border-collapse text-left text-xs font-light">
                <thead>
                  <tr className="border-b border-[var(--border-color)] bg-neutral-50/30 dark:bg-neutral-900/10 text-[9.5px] uppercase tracking-wider font-bold text-[var(--muted-text)]">
                    <th className="p-4">Event Type</th>
                    <th className="p-4">Duration</th>
                    <th className="p-4">Availability</th>
                    <th className="p-4">Bookings</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {filteredEvents.map((et) => {
                    const isSelected = et.id === selectedId;
                    return (
                      <tr
                        key={et.id}
                        onClick={() => setSelectedId(et.id)}
                        className={`cursor-pointer transition duration-150 ${
                          isSelected ? "bg-indigo-50/10 dark:bg-indigo-950/5" : "hover:bg-[var(--card-hover-bg)]/20"
                        }`}
                      >
                        <td className="p-4 flex items-start gap-3">
                          <div className="p-2 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-lg shrink-0">
                            {et.location === "Zoom" ? <Video className="h-4.5 w-4.5" /> : <Calendar className="h-4.5 w-4.5" />}
                          </div>
                          <div>
                            <span className="text-xs font-semibold text-[var(--foreground)] block">
                              {et.title}
                            </span>
                            <span className="text-[10px] text-[var(--muted-text)] font-light block mt-0.5 truncate max-w-[280px]">
                              {et.description}
                            </span>
                            <div className="flex gap-1.5 pt-1.5">
                              <span className="bg-neutral-100 dark:bg-neutral-800 text-[8.5px] font-semibold text-neutral-600 dark:text-neutral-400 px-2 py-0.2 rounded">
                                {et.type}
                              </span>
                              <span className="bg-blue-50 dark:bg-blue-950/20 text-[8.5px] font-semibold text-blue-600 dark:text-blue-400 px-2 py-0.2 rounded">
                                {et.location}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 font-medium text-[var(--foreground)]">
                          {et.duration}
                        </td>
                        <td className="p-4 text-[var(--muted-text)]">
                          {et.availability}
                        </td>
                        <td className="p-4 font-mono font-medium text-[var(--foreground)]">
                          {et.bookings}
                        </td>
                        <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-3">
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={et.active}
                                onChange={() => handleToggleActive(et.id)}
                                className="sr-only peer"
                              />
                              <div className="w-8 h-4 bg-neutral-200 dark:bg-neutral-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-indigo-600"></div>
                            </label>
                            
                            <div className="relative">
                              <button
                                onClick={() => setActiveMenuId(activeMenuId === et.id ? null : et.id)}
                                className="p-1 hover:bg-[var(--card-hover-bg)] rounded-lg text-neutral-400 hover:text-[var(--foreground)]"
                              >
                                <MoreVertical className="h-4 w-4" />
                              </button>

                              {activeMenuId === et.id && (
                                <div className="absolute right-0 mt-1 w-28 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg shadow-xl py-1 z-30 text-[10px] font-light">
                                  <button
                                    onClick={() => {
                                      handleToggleActive(et.id);
                                      setActiveMenuId(null);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-[var(--card-hover-bg)] text-[var(--foreground)]"
                                  >
                                    {et.active ? "Deactivate" : "Activate"}
                                  </button>
                                  <button
                                    onClick={() => {
                                      handleDelete(et.id);
                                      setActiveMenuId(null);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-[var(--card-hover-bg)] text-red-500 border-t border-[var(--border-color)]"
                                  >
                                    Delete
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          <div className="flex justify-between items-center text-[10px] text-[var(--muted-text)] font-semibold border-t border-[var(--border-color)] pt-4 mt-6">
            <span>Showing 1 to {filteredEvents.length} of {filteredEvents.length} event types</span>
            <div className="flex gap-1">
              <button className="p-1.5 border border-[var(--border-color)] rounded-lg hover:bg-[var(--card-hover-bg)] disabled:opacity-40" disabled>
                ◀
              </button>
              <button className="px-3 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-100 dark:border-indigo-900/30 rounded-lg">
                1
              </button>
              <button className="p-1.5 border border-[var(--border-color)] rounded-lg hover:bg-[var(--card-hover-bg)] disabled:opacity-40" disabled>
                ▶
              </button>
            </div>
          </div>
        </section>

        {/* Right Sidebar: Details, Preview, and Analytics */}
        <section className="w-80 border-l border-[var(--border-color)] p-5 space-y-6 shrink-0 bg-[var(--sidebar-bg)] overflow-y-auto">
          {selectedEvent ? (
            <>
              {/* Event Details Card */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Event Type Details</h4>
                
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-semibold text-[var(--foreground)] block">{selectedEvent.title}</span>
                    <span className="text-[9.5px] text-[var(--muted-text)] font-light block mt-0.5">{selectedEvent.type} • {selectedEvent.location}</span>
                  </div>
                  <span className={`text-[8px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                    selectedEvent.active
                      ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30 animate-pulse"
                      : "bg-neutral-100 dark:bg-neutral-800 text-neutral-500 border border-[var(--border-color)]"
                  }`}>
                    {selectedEvent.active ? "Active" : "Inactive"}
                  </span>
                </div>

                <p className="text-[10px] font-light text-[var(--muted-text)] leading-relaxed bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-3">
                  {selectedEvent.description}
                </p>

                <div className="space-y-2 text-[10px] font-medium text-[var(--foreground)]">
                  <div className="flex justify-between items-center">
                    <span className="text-[var(--muted-text)] font-light flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Duration</span>
                    <span>{selectedEvent.details.durationText}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[var(--muted-text)] font-light flex items-center gap-1.5"><Sliders className="h-3.5 w-3.5" /> Buffer Time</span>
                    <span>{selectedEvent.details.bufferText}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[var(--muted-text)] font-light flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> Availability</span>
                    <span>{selectedEvent.details.availabilityText}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[var(--muted-text)] font-light flex items-center gap-1.5"><AlertCircle className="h-3.5 w-3.5" /> Minimum Notice</span>
                    <span>{selectedEvent.details.noticeText}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[var(--muted-text)] font-light flex items-center gap-1.5"><CheckCircle className="h-3.5 w-3.5" /> Max Bookings/Day</span>
                    <span>{selectedEvent.details.maxBookingsText}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[var(--muted-text)] font-light flex items-center gap-1.5"><LinkIcon className="h-3.5 w-3.5" /> Booking Page</span>
                    <span className="truncate max-w-[120px] font-mono text-[9px] text-[var(--muted-text)]">{selectedEvent.details.bookingLink}</span>
                  </div>
                </div>
              </div>

              {/* Preview Card */}
              <div className="space-y-3 border-t border-[var(--border-color)] pt-5">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Booking Page Preview</h4>
                  <Link href="#" className="text-[9.5px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                    View live →
                  </Link>
                </div>

                <div className="p-3.5 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl space-y-3 shadow-inner">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-[9px] font-bold block">{selectedEvent.title}</span>
                      <span className="text-[8px] text-[var(--muted-text)] font-light block mt-0.5">{selectedEvent.duration}</span>
                    </div>
                  </div>
                  
                  {/* Calendar Widget */}
                  <div className="space-y-1.5 text-[8.5px] font-medium">
                    <div className="text-center text-[8px] font-semibold">May 2025</div>
                    <div className="grid grid-cols-7 text-center text-[7px] text-neutral-400 font-bold uppercase">
                      <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
                    </div>
                    <div className="grid grid-cols-7 gap-1 text-center font-semibold">
                      {Array.from({ length: 31 }, (_, i) => {
                        const day = i + 1;
                        const isSelectable = day % 3 === 0;
                        const isSelected = day === 15;
                        return (
                          <span
                            key={day}
                            className={`p-0.5 rounded ${
                              isSelected ? "bg-indigo-600 text-white" :
                              isSelectable ? "text-indigo-500 cursor-pointer hover:bg-indigo-50/50" : "text-neutral-300 dark:text-neutral-700"
                            }`}
                          >
                            {day}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Usage Analytics Card */}
              <div className="space-y-3 border-t border-[var(--border-color)] pt-5">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Usage Analytics</h4>
                  <div className="flex items-center gap-1 text-[8.5px] font-semibold text-neutral-400">
                    <span>This month</span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-[9.5px] font-light">
                  <div className="p-2.5 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg">
                    <span className="text-[8px] text-[var(--muted-text)] font-bold uppercase tracking-wider block">Bookings</span>
                    <span className="text-xs font-bold text-[var(--foreground)] block mt-0.5">{selectedEvent.details.analytics.bookings}</span>
                    <span className="text-[7.5px] text-emerald-600 font-bold block mt-0.5">↑ 32%</span>
                  </div>
                  <div className="p-2.5 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg">
                    <span className="text-[8px] text-[var(--muted-text)] font-bold uppercase tracking-wider block">Hours Booked</span>
                    <span className="text-xs font-bold text-[var(--foreground)] block mt-0.5">{selectedEvent.details.analytics.hours}</span>
                    <span className="text-[7.5px] text-emerald-600 font-bold block mt-0.5">↑ 16%</span>
                  </div>
                  <div className="p-2.5 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg">
                    <span className="text-[8px] text-[var(--muted-text)] font-bold uppercase tracking-wider block">Reschedule Rate</span>
                    <span className="text-xs font-bold text-[var(--foreground)] block mt-0.5">{selectedEvent.details.analytics.reschedule}</span>
                    <span className="text-[7.5px] text-red-500 font-bold block mt-0.5">↓ 5%</span>
                  </div>
                  <div className="p-2.5 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg">
                    <span className="text-[8px] text-[var(--muted-text)] font-bold uppercase tracking-wider block">No-show Rate</span>
                    <span className="text-xs font-bold text-[var(--foreground)] block mt-0.5">{selectedEvent.details.analytics.noshow}</span>
                    <span className="text-[7.5px] text-red-500 font-bold block mt-0.5">↓ 1%</span>
                  </div>
                </div>

                {/* SVG trend line */}
                <div className="h-12 w-full pt-1.5">
                  <svg viewBox="0 0 200 40" className="w-full h-full overflow-visible">
                    <path d="M 0,35 Q 25,10 50,30 T 100,15 T 150,25 T 200,10" fill="none" stroke="#6366f1" strokeWidth="1.8" />
                    <circle cx="200" cy="10" r="3" fill="#6366f1" />
                  </svg>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center text-xs text-neutral-500 font-light italic pt-10">
              No event type loaded.
            </div>
          )}
        </section>
      </div>

      {/* CREATE EVENT TYPE MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-neutral-950/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md border border-[var(--border-color)] bg-[var(--card-bg)] rounded-xl p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-3">
              <h3 className="text-sm font-semibold text-[var(--foreground)]">New Event Type</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-neutral-400 hover:text-[var(--foreground)]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-4 text-xs font-light">
              <div className="space-y-1.5">
                <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Event Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Intro Chat, Discovery Call, Technical Sync"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3.5 py-2 text-xs text-[var(--foreground)] outline-none focus:border-neutral-700 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Description</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Describe what this event is for..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3.5 py-2 text-xs text-[var(--foreground)] outline-none focus:border-neutral-700 transition resize-none leading-normal"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Event Link Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs text-[var(--foreground)] outline-none"
                  >
                    <option value="One-on-One">One-on-One</option>
                    <option value="Group">Group Call</option>
                    <option value="Round Robin">Round Robin</option>
                    <option value="Collective">Collective</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Location</label>
                  <select
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value as any)}
                    className="w-full bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs text-[var(--foreground)] outline-none"
                  >
                    <option value="Zoom">Zoom</option>
                    <option value="Google Meet">Google Meet</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Duration</label>
                  <select
                    value={newDuration}
                    onChange={(e) => setNewDuration(e.target.value)}
                    className="w-full bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs text-[var(--foreground)] outline-none"
                  >
                    <option>15 min</option>
                    <option>30 min</option>
                    <option>45 min</option>
                    <option>60 min</option>
                    <option>90 min</option>
                    <option>120 min</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Availability Schedule</label>
                  <input
                    type="text"
                    value={newAvailability}
                    onChange={(e) => setNewAvailability(e.target.value)}
                    className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3.5 py-2 text-xs text-[var(--foreground)] outline-none focus:border-neutral-700 transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 py-2.5 text-xs font-semibold text-white transition duration-150 active:scale-[0.98]"
              >
                Create Event Type
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
