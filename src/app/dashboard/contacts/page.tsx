"use client";

import { useState, useEffect, useMemo } from "react";
import { Search, Bell, Sparkles, Filter, ChevronDown, MoreVertical, Plus, User, Mail, Phone, MapPin, Globe, Star, MailOpen, Calendar, MessageSquare, Send, CheckCircle, ChevronLeft, ChevronRight, X, UserCheck, Eye, Trash2 } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import Link from "next/link";
import dayjs from "dayjs";

interface Contact {
  id: string;
  name: string;
  email: string;
  company: string;
  role: string; // Client, Prospect, Team, Other
  lastContacted: string;
  lastContactedDays: number;
  upcoming: string;
  tags: string[];
  star: boolean;
  phone: string;
  location: string;
  timezone: string;
  title: string;
  timeline: {
    label: string;
    date: string;
    icon: "reply" | "confirm" | "open" | "send" | "create" | "schedule" | "inbound" | "alert";
  }[];
}

const generateMockContacts = (): Contact[] => {
  const list: Contact[] = [];
  
  // 1. Seed the first 10 contacts exactly as pictured
  const seed: Contact[] = [
    {
      id: "1",
      name: "Sarah Chen",
      email: "sarah.chen@acme.com",
      company: "Acme Corp",
      role: "Client",
      lastContacted: "2 hours ago",
      lastContactedDays: 0,
      upcoming: "May 6, 10:00 AM • Product Discovery Call",
      tags: ["Client", "VIP", "Product", "Important"],
      star: true,
      phone: "+1 (415) 555-0198",
      location: "San Francisco, CA, USA",
      timezone: "(GMT-07:00) Pacific Time (PT)",
      title: "Head of Product at Acme Corp",
      timeline: [
        { label: "Replied to your email", date: "2 hours ago", icon: "reply" },
        { label: "Meeting confirmed", date: "May 6, 10:00 AM (1 day ago)", icon: "confirm" },
        { label: "Opened proposal", date: "May 3 (3 days ago)", icon: "open" },
        { label: "Email sent", date: "May 2 (4 days ago)", icon: "send" },
        { label: "Contact created", date: "Apr 28 (8 days ago)", icon: "create" }
      ]
    },
    {
      id: "2",
      name: "Michael Roberts",
      email: "michael.roberts@novalabs.io",
      company: "Nova Labs",
      role: "Client",
      lastContacted: "1 day ago",
      lastContactedDays: 1,
      upcoming: "May 7, 11:00 AM • Strategy Session",
      tags: ["Client", "Important"],
      star: false,
      phone: "+1 (512) 555-0432",
      location: "Austin, TX, USA",
      timezone: "(GMT-05:00) Central Time (CT)",
      title: "CEO at Nova Labs",
      timeline: [
        { label: "Meeting scheduled", date: "1 day ago", icon: "schedule" },
        { label: "Follow-up email sent", date: "2 days ago", icon: "send" },
        { label: "First contact established", date: "May 1", icon: "create" }
      ]
    },
    {
      id: "3",
      name: "Alex Morgan",
      email: "alex.morgan@futurex.com",
      company: "FutureX",
      role: "Prospect",
      lastContacted: "3 days ago",
      lastContactedDays: 3,
      upcoming: "May 9, 02:00 PM • Intro Call",
      tags: ["Prospect", "New", "Hot"],
      star: false,
      phone: "+1 (650) 555-0987",
      location: "Redwood City, CA, USA",
      timezone: "(GMT-07:00) Pacific Time (PT)",
      title: "Founder at FutureX",
      timeline: [
        { label: "Introductory call requested", date: "3 days ago", icon: "schedule" },
        { label: "Inbound form submitted", date: "4 days ago", icon: "inbound" }
      ]
    },
    {
      id: "4",
      name: "David Kim",
      email: "david.kim@stripe.com",
      company: "Stripe",
      role: "Client",
      lastContacted: "5 hours ago",
      lastContactedDays: 0,
      upcoming: "—",
      tags: ["Client", "Partner"],
      star: false,
      phone: "+1 (415) 555-0144",
      location: "San Francisco, CA, USA",
      timezone: "(GMT-07:00) Pacific Time (PT)",
      title: "Partnership Lead at Stripe",
      timeline: [
        { label: "Replied to discussion", date: "5 hours ago", icon: "reply" },
        { label: "Contract signed", date: "Last week", icon: "confirm" }
      ]
    },
    {
      id: "5",
      name: "Lisa Wong",
      email: "lisa.wong@acme.com",
      company: "Acme Corp",
      role: "Team",
      lastContacted: "1 day ago",
      lastContactedDays: 1,
      upcoming: "—",
      tags: ["Team", "Internal"],
      star: false,
      phone: "+1 (415) 555-0167",
      location: "New York, NY, USA",
      timezone: "(GMT-04:00) Eastern Time (ET)",
      title: "Lead Designer at Acme Corp",
      timeline: [
        { label: "Standup sync completed", date: "1 day ago", icon: "confirm" }
      ]
    },
    {
      id: "6",
      name: "James Davis",
      email: "james.davis@venturize.io",
      company: "Venturize",
      role: "Prospect",
      lastContacted: "4 days ago",
      lastContactedDays: 4,
      upcoming: "May 10, 03:00 PM • Product Demo",
      tags: ["Prospect", "Hot"],
      star: false,
      phone: "+1 (206) 555-0722",
      location: "Seattle, WA, USA",
      timezone: "(GMT-07:00) Pacific Time (PT)",
      title: "Product Manager at Venturize",
      timeline: [
        { label: "Booked demo slot", date: "4 days ago", icon: "schedule" }
      ]
    },
    {
      id: "7",
      name: "Priya Shah",
      email: "priya.shah@growthpeak.com",
      company: "GrowthPeak",
      role: "Client",
      lastContacted: "2 days ago",
      lastContactedDays: 2,
      upcoming: "May 12, 01:00 PM • Quarterly Review",
      tags: ["Client", "VIP"],
      star: false,
      phone: "+1 (312) 555-0911",
      location: "Chicago, IL, USA",
      timezone: "(GMT-05:00) Central Time (CT)",
      title: "Director at GrowthPeak",
      timeline: [
        { label: "Sent quarterly report", date: "2 days ago", icon: "send" }
      ]
    },
    {
      id: "8",
      name: "Ryan Patel",
      email: "ryan.patel@buildwise.io",
      company: "BuildWise",
      role: "Prospect",
      lastContacted: "1 week ago",
      lastContactedDays: 7,
      upcoming: "—",
      tags: ["Prospect", "Cold"],
      star: false,
      phone: "+1 (617) 555-0211",
      location: "Boston, MA, USA",
      timezone: "(GMT-04:00) Eastern Time (ET)",
      title: "Contractor at BuildWise",
      timeline: [
        { label: "No response to follow-up", date: "1 week ago", icon: "alert" }
      ]
    },
    {
      id: "9",
      name: "Emily Johnson",
      email: "emily.johnson@techflow.com",
      company: "TechFlow",
      role: "Client",
      lastContacted: "6 hours ago",
      lastContactedDays: 0,
      upcoming: "May 8, 11:30 AM • Check-in Call",
      tags: ["Client", "Important"],
      star: false,
      phone: "+1 (415) 555-0811",
      location: "San Francisco, CA, USA",
      timezone: "(GMT-07:00) Pacific Time (PT)",
      title: "VP Operations at TechFlow",
      timeline: [
        { label: "Agreed to check-in time", date: "6 hours ago", icon: "confirm" }
      ]
    },
    {
      id: "10",
      name: "Ben Thompson",
      email: "ben.thompson@partnerco.com",
      company: "PartnerCo",
      role: "Other",
      lastContacted: "2 weeks ago",
      lastContactedDays: 14,
      upcoming: "—",
      tags: ["Partner"],
      star: false,
      phone: "+1 (212) 555-0912",
      location: "New York, NY, USA",
      timezone: "(GMT-04:00) Eastern Time (ET)",
      title: "Director at PartnerCo",
      timeline: [
        { label: "Introduced via network", date: "2 weeks ago", icon: "create" }
      ]
    }
  ];

  list.push(...seed);

  // 2. Generate remaining 1990 contacts procedurally
  const companies = ["Stripe", "Acme Corp", "Nova Labs", "FutureX", "Venturize", "GrowthPeak", "TechFlow", "PartnerCo", "Flow.io", "Stark Industries"];
  const subroles = ["VP of Product", "Lead Engineer", "Founder", "Director", "Marketing Mgr", "Operations Lead"];
  const locations = ["San Francisco, CA, USA", "New York, NY, USA", "London, UK", "Austin, TX, USA", "Seattle, WA, USA", "Chicago, IL, USA", "Boston, MA, USA"];
  const tagsList = ["VIP", "Important", "Hot", "Cold", "Internal", "Client", "Partner"];

  for (let i = 11; i <= 2000; i++) {
    // Distribute roles: Clients: 843, Prospects: 647, Team: 300, Others: 200
    let role = "Other";
    if (i <= 850) role = "Client";
    else if (i <= 1500) role = "Prospect";
    else if (i <= 1800) role = "Team";
    
    const company = companies[i % companies.length];
    const sub = subroles[i % subroles.length];
    const name = `${role} Name ${i}`;
    const email = `${role.toLowerCase()}.${i}@${company.toLowerCase().replace(" ", "")}.com`;
    
    // Contacted date range distribution
    const contactedDays = i % 45; // 0 to 44
    let lastContacted = `${contactedDays} days ago`;
    if (contactedDays === 0) lastContacted = "4 hours ago";
    else if (contactedDays === 1) lastContacted = "Yesterday";

    // tags selection
    const tags = [role];
    if (i % 5 === 0) tags.push(tagsList[i % tagsList.length]);
    if (i % 7 === 0) tags.push("VIP");

    list.push({
      id: i.toString(),
      name,
      email,
      company,
      role,
      lastContacted,
      lastContactedDays: contactedDays,
      upcoming: i % 13 === 0 ? `May ${10 + (i % 10)}, 10:00 AM • Discussion Sync` : "—",
      tags,
      star: i % 19 === 0,
      phone: `+1 (${300 + (i % 600)}) 555-${1000 + i}`,
      location: locations[i % locations.length],
      timezone: role === "Client" ? "(GMT-07:00) Pacific Time (PT)" : "(GMT-05:00) Central Time (CT)",
      title: `${sub} at ${company}`,
      timeline: [
        { label: "Email interaction recorded", date: lastContacted, icon: "send" },
        { label: "Contact created", date: "April 15, 2025", icon: "create" }
      ]
    });
  }

  return list;
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedId, setSelectedId] = useState<string>("1");
  const [activeTab, setActiveTab] = useState<"All" | "Clients" | "Prospects" | "Team" | "Others">("All");

  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [contactedFilter, setContactedFilter] = useState<"all" | "recent" | "yesterday" | "month" | "year">("all");
  const [selectedTagFilter, setSelectedTagFilter] = useState<string>("all");

  const [showContactedDropdown, setShowContactedDropdown] = useState(false);
  const [showTagsDropdown, setShowTagsDropdown] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Add Contact Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newRole, setNewRole] = useState("Client");
  const [newTitle, setNewTitle] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newLoc, setNewLoc] = useState("");

  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Load contacts
  useEffect(() => {
    const saved = localStorage.getItem("contacts_list");
    if (saved) {
      setContacts(JSON.parse(saved));
    } else {
      const generated = generateMockContacts();
      setContacts(generated);
      localStorage.setItem("contacts_list", JSON.stringify(generated));
    }
  }, []);

  const saveContacts = (updated: Contact[]) => {
    setContacts(updated);
    localStorage.setItem("contacts_list", JSON.stringify(updated));
  };

  const handleToggleStar = (id: string) => {
    const updated = contacts.map(c => {
      if (c.id === id) return { ...c, star: !c.star };
      return c;
    });
    saveContacts(updated);
  };

  const handleDeleteContact = (id: string) => {
    const updated = contacts.filter(c => c.id !== id);
    saveContacts(updated);
    if (selectedId === id && updated.length > 0) {
      setSelectedId(updated[0].id);
    }
  };

  const handleAddContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail) return;
    const newContact: Contact = {
      id: Date.now().toString(),
      name: newName,
      email: newEmail,
      company: newCompany || "Independent",
      role: newRole,
      lastContacted: "Just now",
      lastContactedDays: 0,
      upcoming: "—",
      tags: [newRole, "New"],
      star: false,
      phone: newPhone || "+1 (555) 000-0000",
      location: newLoc || "Unknown",
      timezone: "(GMT-05:00) Central Time (CT)",
      title: newTitle || `Member at ${newCompany || "Independent"}`,
      timeline: [
        { label: "Contact created", date: "Just now", icon: "create" }
      ]
    };
    const updated = [newContact, ...contacts];
    saveContacts(updated);
    setSelectedId(newContact.id);
    setShowAddModal(false);
    setNewName("");
    setNewEmail("");
    setNewCompany("");
    setNewTitle("");
    setNewPhone("");
    setNewLoc("");
  };

  // Group counts
  const clientsCount = useMemo(() => contacts.filter(c => c.role === "Client").length, [contacts]);
  const prospectsCount = useMemo(() => contacts.filter(c => c.role === "Prospect").length, [contacts]);
  const teamCount = useMemo(() => contacts.filter(c => c.role === "Team").length, [contacts]);
  const othersCount = useMemo(() => contacts.filter(c => c.role !== "Client" && c.role !== "Prospect" && c.role !== "Team").length, [contacts]);

  // Filter contacts
  const filteredContacts = useMemo(() => {
    return contacts.filter(c => {
      // 1. Tab Role filter
      if (activeTab === "Clients" && c.role !== "Client") return false;
      if (activeTab === "Prospects" && c.role !== "Prospect") return false;
      if (activeTab === "Team" && c.role !== "Team") return false;
      if (activeTab === "Others" && (c.role === "Client" || c.role === "Prospect" || c.role === "Team")) return false;

      // 2. Search Query filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = c.name.toLowerCase().includes(query);
        const matchesEmail = c.email.toLowerCase().includes(query);
        const matchesCompany = c.company.toLowerCase().includes(query);
        if (!matchesName && !matchesEmail && !matchesCompany) return false;
      }

      // 3. Last Contacted Dropdown filter
      if (contactedFilter !== "all") {
        if (contactedFilter === "recent" && c.lastContactedDays !== 0) return false;
        if (contactedFilter === "yesterday" && c.lastContactedDays !== 1) return false;
        if (contactedFilter === "month" && c.lastContactedDays > 30) return false;
        if (contactedFilter === "year" && c.lastContactedDays > 365) return false;
      }

      // 4. Tags Dropdown filter
      if (selectedTagFilter !== "all") {
        const queryTag = selectedTagFilter.toLowerCase();
        const hasTag = c.tags.some(t => t.toLowerCase() === queryTag);
        if (!hasTag) return false;
      }

      return true;
    });
  }, [contacts, activeTab, searchQuery, contactedFilter, selectedTagFilter]);

  // Pagination math
  const totalPages = Math.max(Math.ceil(filteredContacts.length / itemsPerPage), 1);
  const paginatedContacts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredContacts.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredContacts, currentPage]);

  const selectedContact = contacts.find(c => c.id === selectedId) || contacts[0];

  // Helper timeline icon
  const renderTimelineIcon = (iconType: string) => {
    switch (iconType) {
      case "reply": return <MessageSquare className="h-3 w-3 text-indigo-500" />;
      case "confirm": return <CheckCircle className="h-3 w-3 text-emerald-500" />;
      case "open": return <MailOpen className="h-3 w-3 text-amber-500" />;
      case "send": return <Send className="h-3 w-3 text-blue-500" />;
      case "schedule": return <Calendar className="h-3 w-3 text-purple-500" />;
      default: return <User className="h-3 w-3 text-neutral-400" />;
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden max-w-[1600px] w-full mx-auto relative">
      {/* Header bar */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-color)] pb-4 p-6 shrink-0">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--foreground)] flex items-center gap-2">
            Contacts <User className="h-4.5 w-4.5 text-indigo-500" />
          </h1>
          <p className="text-xs text-[var(--muted-text)] font-light mt-0.5">
            Manage your contacts and relationships in one place.
          </p>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-3">
          <div className="relative w-60">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search contacts... ⌘K"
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
          <button
            onClick={() => { setActiveTab("All"); setCurrentPage(1); }}
            className={`pb-3 relative transition flex items-center gap-1.5 ${
              activeTab === "All" ? "text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500" : "text-neutral-400 hover:text-[var(--foreground)]"
            }`}
          >
            All Contacts <span className="text-[10px] opacity-75">{contacts.length}</span>
          </button>
          <button
            onClick={() => { setActiveTab("Clients"); setCurrentPage(1); }}
            className={`pb-3 relative transition flex items-center gap-1.5 ${
              activeTab === "Clients" ? "text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500" : "text-neutral-400 hover:text-[var(--foreground)]"
            }`}
          >
            Clients <span className="text-[10px] opacity-75">{clientsCount}</span>
          </button>
          <button
            onClick={() => { setActiveTab("Prospects"); setCurrentPage(1); }}
            className={`pb-3 relative transition flex items-center gap-1.5 ${
              activeTab === "Prospects" ? "text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500" : "text-neutral-400 hover:text-[var(--foreground)]"
            }`}
          >
            Prospects <span className="text-[10px] opacity-75">{prospectsCount}</span>
          </button>
          <button
            onClick={() => { setActiveTab("Team"); setCurrentPage(1); }}
            className={`pb-3 relative transition flex items-center gap-1.5 ${
              activeTab === "Team" ? "text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500" : "text-neutral-400 hover:text-[var(--foreground)]"
            }`}
          >
            Team <span className="text-[10px] opacity-75">{teamCount}</span>
          </button>
          <button
            onClick={() => { setActiveTab("Others"); setCurrentPage(1); }}
            className={`pb-3 relative transition flex items-center gap-1.5 ${
              activeTab === "Others" ? "text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500" : "text-neutral-400 hover:text-[var(--foreground)]"
            }`}
          >
            Others <span className="text-[10px] opacity-75">{othersCount}</span>
          </button>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition active:scale-[0.98]"
        >
          <Plus className="h-3.5 w-3.5" /> Add Contact
        </button>
      </div>

      {/* Double Column Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Column: List with table scroll and filters */}
        <section className="flex-1 p-6 overflow-y-auto bg-[var(--background)] flex flex-col justify-between">
          <div className="space-y-4">
            {/* Filter toolbar */}
            <div className="flex justify-between items-center gap-4 flex-wrap pb-2 text-[10px] font-semibold">
              <div className="flex gap-2 flex-wrap items-center">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-3 w-3 text-neutral-400" />
                  <input
                    type="text"
                    placeholder="Search contacts..."
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                    className="w-48 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[var(--foreground)] placeholder-neutral-400 outline-none focus:border-neutral-700 transition"
                  />
                </div>
                <button
                  onClick={() => {
                    setContactedFilter("all");
                    setSelectedTagFilter("all");
                    setSearchQuery("");
                    setCurrentPage(1);
                  }}
                  className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30 rounded-lg"
                >
                  All
                </button>

                {/* Contacted filter dropdown */}
                <div className="relative">
                  <button
                    onClick={() => { setShowContactedDropdown(!showContactedDropdown); setShowTagsDropdown(false); }}
                    className="px-3 py-1.5 bg-[var(--card-bg)] border border-[var(--border-color)] text-[var(--foreground)] rounded-lg hover:bg-[var(--card-hover-bg)] flex items-center gap-1 cursor-pointer transition"
                  >
                    <span>
                      {contactedFilter === "all" ? "Last Contacted" :
                       contactedFilter === "recent" ? "Recently Contacted" :
                       contactedFilter === "yesterday" ? "Yesterday" :
                       contactedFilter === "month" ? "This Month" : "This Year"}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-neutral-400" />
                  </button>

                  {showContactedDropdown && (
                    <div className="absolute left-0 mt-1 w-44 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg shadow-xl py-1 z-30 font-light text-[10px]">
                      {[
                        { key: "all", label: "Anytime" },
                        { key: "recent", label: "Recently Contacted" },
                        { key: "yesterday", label: "Yesterday" },
                        { key: "month", label: "This Month" },
                        { key: "year", label: "This Year" },
                      ].map((item) => (
                        <button
                          key={item.key}
                          onClick={() => {
                            setContactedFilter(item.key as any);
                            setShowContactedDropdown(false);
                            setCurrentPage(1);
                          }}
                          className="w-full text-left px-3 py-1.5 hover:bg-[var(--card-hover-bg)] text-[var(--foreground)]"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Tags filter dropdown */}
                <div className="relative">
                  <button
                    onClick={() => { setShowTagsDropdown(!showTagsDropdown); setShowContactedDropdown(false); }}
                    className="px-3 py-1.5 bg-[var(--card-bg)] border border-[var(--border-color)] text-[var(--foreground)] rounded-lg hover:bg-[var(--card-hover-bg)] flex items-center gap-1 cursor-pointer transition"
                  >
                    <span>{selectedTagFilter === "all" ? "Tags" : `Tag: ${selectedTagFilter}`}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-neutral-400" />
                  </button>

                  {showTagsDropdown && (
                    <div className="absolute left-0 mt-1 w-36 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg shadow-xl py-1 z-30 font-light text-[10px]">
                      <button
                        onClick={() => { setSelectedTagFilter("all"); setShowTagsDropdown(false); setCurrentPage(1); }}
                        className="w-full text-left px-3 py-1.5 hover:bg-[var(--card-hover-bg)] text-[var(--foreground)]"
                      >
                        All Tags
                      </button>
                      {["VIP", "Important", "Hot", "Cold", "Internal", "Client", "Partner"].map((tag) => (
                        <button
                          key={tag}
                          onClick={() => {
                            setSelectedTagFilter(tag);
                            setShowTagsDropdown(false);
                            setCurrentPage(1);
                          }}
                          className="w-full text-left px-3 py-1.5 hover:bg-[var(--card-hover-bg)] text-[var(--foreground)] capitalize"
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button className="px-3 py-1.5 bg-[var(--card-bg)] border border-[var(--border-color)] text-neutral-400 hover:text-[var(--foreground)] rounded-lg transition">
                  More filters
                </button>
              </div>

              <div className="flex gap-2">
                <button className="p-1.5 border border-[var(--border-color)] rounded-lg text-neutral-400 hover:text-[var(--foreground)]">
                  <Filter className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Grid Table */}
            <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl overflow-hidden shadow-sm">
              <table className="w-full border-collapse text-left text-xs font-light">
                <thead>
                  <tr className="border-b border-[var(--border-color)] bg-neutral-50/30 dark:bg-neutral-900/10 text-[9.5px] uppercase tracking-wider font-bold text-[var(--muted-text)]">
                    <th className="p-4 w-10">
                      <input type="checkbox" className="rounded border-neutral-300" />
                    </th>
                    <th className="p-4">Contact</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Company</th>
                    <th className="p-4">Last Contacted</th>
                    <th className="p-4">Upcoming</th>
                    <th className="p-4">Tags</th>
                    <th className="p-4 text-right w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)] text-[11.5px]">
                  {paginatedContacts.map((c) => {
                    const isSelected = c.id === selectedId;
                    const initials = c.name.split(" ").map(n => n[0]).join("");
                    
                    return (
                      <tr
                        key={c.id}
                        onClick={() => setSelectedId(c.id)}
                        className={`cursor-pointer transition duration-150 ${
                          isSelected ? "bg-indigo-50/10 dark:bg-indigo-950/5" : "hover:bg-[var(--card-hover-bg)]/20"
                        }`}
                      >
                        <td className="p-4" onClick={(e) => e.stopPropagation()}>
                          <input type="checkbox" className="rounded border-neutral-300" />
                        </td>
                        <td className="p-4 flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-[10px] font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                            {initials}
                          </div>
                          <div>
                            <span className="font-semibold text-[var(--foreground)] flex items-center gap-1">
                              {c.name}
                              {c.star && <Star className="h-3 w-3 text-indigo-500 fill-current" />}
                            </span>
                            <span className="text-[9.5px] text-[var(--muted-text)] font-light block mt-0.5">
                              {c.role}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 text-[var(--muted-text)]">
                          {c.email}
                        </td>
                        <td className="p-4 text-[var(--foreground)] font-medium">
                          {c.company}
                        </td>
                        <td className="p-4 text-[var(--muted-text)]">
                          {c.lastContacted}
                        </td>
                        <td className="p-4 text-[var(--foreground)]">
                          {c.upcoming}
                        </td>
                        <td className="p-4">
                          <div className="flex gap-1.5 flex-wrap">
                            {c.tags.slice(0, 2).map((t, idx) => (
                              <span
                                key={idx}
                                className={`text-[8.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                                  t === "Client" ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/20" :
                                  t === "Prospect" ? "bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400 border border-purple-100 dark:border-purple-900/20" :
                                  t === "Team" ? "bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/20" :
                                  t === "VIP" ? "bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/20" :
                                  "bg-neutral-50 dark:bg-neutral-800 text-neutral-500 border border-[var(--border-color)]"
                                }`}
                              >
                                {t}
                              </span>
                            ))}
                            {c.tags.length > 2 && (
                              <span className="text-[8px] bg-neutral-100 dark:bg-neutral-800 text-[var(--muted-text)] px-1 py-0.2 rounded font-semibold shrink-0">
                                +{c.tags.length - 2}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="relative">
                            <button
                              onClick={() => setActiveMenuId(activeMenuId === c.id ? null : c.id)}
                              className="p-1 hover:bg-[var(--card-hover-bg)] rounded-lg text-neutral-400 hover:text-[var(--foreground)]"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </button>

                            {activeMenuId === c.id && (
                              <div className="absolute right-0 mt-1 w-28 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg shadow-xl py-1 z-30 text-[10px] font-light text-left">
                                <button
                                  onClick={() => {
                                    handleToggleStar(c.id);
                                    setActiveMenuId(null);
                                  }}
                                  className="w-full text-left px-3 py-1.5 hover:bg-[var(--card-hover-bg)] text-[var(--foreground)]"
                                >
                                  {c.star ? "Unstar" : "Star Contact"}
                                </button>
                                <button
                                  onClick={() => {
                                    handleDeleteContact(c.id);
                                    setActiveMenuId(null);
                                  }}
                                  className="w-full text-left px-3 py-1.5 hover:bg-[var(--card-hover-bg)] text-red-500 border-t border-[var(--border-color)]"
                                >
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination bar */}
          <div className="flex justify-between items-center text-[10px] text-[var(--muted-text)] font-semibold border-t border-[var(--border-color)] pt-4 mt-6">
            <span>Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredContacts.length)} of {filteredContacts.length} contacts</span>
            
            <div className="flex gap-1">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 border border-[var(--border-color)] rounded-lg hover:bg-[var(--card-hover-bg)] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              
              <button className="px-3 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-100 dark:border-indigo-900/30 rounded-lg">
                {currentPage}
              </button>
              {currentPage < totalPages && (
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  className="px-2.5 border border-[var(--border-color)] rounded-lg hover:bg-[var(--card-hover-bg)]"
                >
                  {currentPage + 1}
                </button>
              )}
              {currentPage + 1 < totalPages && (
                <span className="px-1.5 self-center text-neutral-400 font-normal">...</span>
              )}
              {currentPage < totalPages && (
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  className="px-2.5 border border-[var(--border-color)] rounded-lg hover:bg-[var(--card-hover-bg)]"
                >
                  {totalPages}
                </button>
              )}

              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-1.5 border border-[var(--border-color)] rounded-lg hover:bg-[var(--card-hover-bg)] disabled:opacity-40"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* Right Sidebar: Profiles, Details, and Activity Timeline */}
        <section className="w-80 border-l border-[var(--border-color)] p-5 space-y-6 shrink-0 bg-[var(--sidebar-bg)] overflow-y-auto">
          {selectedContact ? (
            <>
              {/* Contact Profile Card */}
              <div className="flex flex-col items-center text-center space-y-3.5 pb-2">
                <div className="h-14 w-14 rounded-full bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-lg font-bold text-indigo-600 dark:text-indigo-400 shadow-md">
                  {selectedContact.name.split(" ").map(n => n[0]).join("")}
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-center justify-center gap-1.5">
                    <span className="text-xs font-semibold text-[var(--foreground)]">{selectedContact.name}</span>
                    {selectedContact.star && <Star className="h-3.5 w-3.5 text-indigo-500 fill-current" />}
                  </div>
                  <span className="text-[10px] text-[var(--muted-text)] font-light block">{selectedContact.title}</span>
                  <div className="flex justify-center gap-1 pt-1">
                    <span className="bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 text-[8px] font-bold px-1.5 py-0.2 rounded uppercase">
                      {selectedContact.role}
                    </span>
                    {selectedContact.tags.includes("VIP") && (
                      <span className="bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400 text-[8px] font-bold px-1.5 py-0.2 rounded uppercase">
                        VIP
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions row button links */}
                <div className="grid grid-cols-4 gap-2 w-full text-center text-[9px] font-semibold text-[var(--muted-text)] pt-2 border-t border-[var(--border-color)]">
                  <Link href={`mailto:${selectedContact.email}`} className="flex flex-col items-center gap-1.5 p-1.5 hover:bg-[var(--card-hover-bg)] rounded-lg transition text-[var(--foreground)]">
                    <Mail className="h-4.5 w-4.5 text-neutral-400" />
                    <span>Email</span>
                  </Link>
                  <button className="flex flex-col items-center gap-1.5 p-1.5 hover:bg-[var(--card-hover-bg)] rounded-lg transition text-[var(--foreground)]">
                    <MessageSquare className="h-4.5 w-4.5 text-neutral-400" />
                    <span>Message</span>
                  </button>
                  <button className="flex flex-col items-center gap-1.5 p-1.5 hover:bg-[var(--card-hover-bg)] rounded-lg transition text-[var(--foreground)]">
                    <Calendar className="h-4.5 w-4.5 text-neutral-400" />
                    <span>Schedule</span>
                  </button>
                  <button className="flex flex-col items-center gap-1.5 p-1.5 hover:bg-[var(--card-hover-bg)] rounded-lg transition text-[var(--foreground)]">
                    <MoreVertical className="h-4.5 w-4.5 text-neutral-400" />
                    <span>More</span>
                  </button>
                </div>
              </div>

              {/* Contact Details Card */}
              <div className="space-y-3.5 border-t border-[var(--border-color)] pt-5">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Contact Details</h4>
                  <button className="text-[9.5px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                    Edit
                  </button>
                </div>

                <div className="space-y-3.5 text-[10.5px] font-light leading-relaxed">
                  <div className="flex items-center gap-3 text-[var(--foreground)]">
                    <Mail className="h-4 w-4 text-neutral-400 shrink-0" />
                    <span className="truncate">{selectedContact.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[var(--foreground)]">
                    <Phone className="h-4 w-4 text-neutral-400 shrink-0" />
                    <span>{selectedContact.phone}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[var(--foreground)]">
                    <MapPin className="h-4 w-4 text-neutral-400 shrink-0" />
                    <span>{selectedContact.location}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[var(--foreground)]">
                    <User className="h-4 w-4 text-neutral-400 shrink-0" />
                    <span>{selectedContact.company}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[var(--foreground)]">
                    <Globe className="h-4 w-4 text-neutral-400 shrink-0" />
                    <span>{selectedContact.timezone}</span>
                  </div>
                </div>

                <Link href="#" className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline block pt-1.5">
                  View full profile →
                </Link>
              </div>

              {/* Activity Timeline Card */}
              <div className="space-y-3.5 border-t border-[var(--border-color)] pt-5">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Activity Timeline</h4>
                  <Link href="#" className="text-[9.5px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                    View all
                  </Link>
                </div>

                <div className="space-y-3.5 font-light text-[10px]">
                  {selectedContact.timeline.map((item, idx) => (
                    <div key={idx} className="flex gap-2.5 items-start">
                      <div className="p-1 bg-neutral-100 dark:bg-neutral-800 border border-[var(--border-color)] rounded-lg shrink-0 mt-0.5">
                        {renderTimelineIcon(item.icon)}
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[var(--foreground)] block font-medium leading-none">{item.label}</span>
                        <span className="text-[8.5px] text-[var(--muted-text)] block font-mono leading-none pt-0.5">{item.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tags Card */}
              <div className="space-y-3.5 border-t border-[var(--border-color)] pt-5">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Tags</h4>
                  <button className="text-[9.5px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                    Manage
                  </button>
                </div>

                <div className="flex gap-1.5 flex-wrap">
                  {selectedContact.tags.map((t, idx) => (
                    <span
                      key={idx}
                      className="bg-neutral-100 dark:bg-neutral-800 text-[8.5px] font-bold text-neutral-600 dark:text-neutral-400 px-2 py-0.5 rounded border border-[var(--border-color)]"
                    >
                      {t}
                    </span>
                  ))}
                  <button className="px-2 py-0.5 border border-dashed border-[var(--border-color)] hover:border-neutral-400 text-[8.5px] font-semibold text-[var(--muted-text)] rounded hover:text-[var(--foreground)] transition flex items-center gap-1">
                    + Add tag
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center text-xs text-neutral-500 font-light italic pt-10">
              No contact loaded.
            </div>
          )}
        </section>
      </div>

      {/* ADD CONTACT MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-neutral-950/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md border border-[var(--border-color)] bg-[var(--card-bg)] rounded-xl p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-3">
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Add New Contact</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-neutral-400 hover:text-[var(--foreground)]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddContactSubmit} className="space-y-4 text-xs font-light">
              <div className="space-y-1.5">
                <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Contact Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sarah Chen"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3.5 py-2 text-xs text-[var(--foreground)] outline-none focus:border-neutral-700 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="sarah.chen@acme.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3.5 py-2 text-xs text-[var(--foreground)] outline-none focus:border-neutral-700 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Company</label>
                  <input
                    type="text"
                    placeholder="Acme Corp"
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3.5 py-2 text-xs text-[var(--foreground)] outline-none focus:border-neutral-700 transition"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Role Category</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="w-full bg-[var(--background)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs text-[var(--foreground)] outline-none"
                  >
                    <option>Client</option>
                    <option>Prospect</option>
                    <option>Team</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Professional Title</label>
                <input
                  type="text"
                  placeholder="Head of Product at Acme Corp"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3.5 py-2 text-xs text-[var(--foreground)] outline-none focus:border-neutral-700 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+1 (415) 555-0198"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3.5 py-2 text-xs text-[var(--foreground)] outline-none focus:border-neutral-700 transition font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Location (City, Country)</label>
                  <input
                    type="text"
                    placeholder="San Francisco, CA, USA"
                    value={newLoc}
                    onChange={(e) => setNewLoc(e.target.value)}
                    className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3.5 py-2 text-xs text-[var(--foreground)] outline-none focus:border-neutral-700 transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 py-2.5 text-xs font-semibold text-white transition duration-150 active:scale-[0.98]"
              >
                Add Contact
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
