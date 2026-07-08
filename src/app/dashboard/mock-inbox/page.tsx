"use client";

import { useState, useEffect } from "react";
import { trpc } from "@/utils/trpc";
import dayjs from "dayjs";
import { Search, Bell, Sparkles, Filter, ChevronDown, MoreVertical, Star, Send, Paperclip, Smile, Type, User, MessageSquare, AlertCircle, Plus, Mail, Clock } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import Link from "next/link";

// Profiles dictionary mapping invitee emails to contact info & suggested actions
const CONTACT_PROFILES: { [email: string]: any } = {
  "sarah.chen@acme.com": {
    name: "Sarah Chen",
    initials: "SC",
    role: "Head of Product at Acme Corp",
    location: "San Francisco, CA, USA",
    time: "10:54 PM (PDT)",
    summary: "Sarah is interested in a Product Discovery Call. She's available Tue or Thu mornings. AI agent proposed Tue, May 7 at 10:00 AM IST. Awaiting confirmation.",
    suggestions: [
      "Propose Thu, May 9 at 10:00 AM IST",
      "Offer alternative times on Tuesday",
      "Share your availability this week",
    ]
  },
  "michael@nova.labs": {
    name: "Michael Roberts",
    initials: "MR",
    role: "CEO at Nova Labs",
    location: "Austin, TX, USA",
    time: "12:54 AM (CDT)",
    summary: "Michael wants to schedule a Strategy Session. He asked if there are earlier times available on the proposed day.",
    suggestions: [
      "Propose Wednesday at 9:00 AM IST",
      "Propose Wednesday at 10:00 AM IST",
      "Offer alternative dates this week",
    ]
  },
  "team@acme.corp": {
    name: "Acme Team",
    initials: "AT",
    role: "Designers at Acme Corp",
    location: "New York, NY, USA",
    time: "1:54 AM (EDT)",
    summary: "Design Review call has been confirmed for Monday at 2:00 PM. No further action needed.",
    suggestions: [
      "Send pre-meeting agenda",
      "Reschedule meeting",
      "View booking details",
    ]
  },
  "alex@morgan.tech": {
    name: "Alex Morgan",
    initials: "AM",
    role: "Founder at Morgan Tech",
    location: "London, UK",
    time: "6:54 AM (BST)",
    summary: "Alex is interested in a Partnership Discussion. He mentioned he will get back to us after checking his calendar.",
    suggestions: [
      "Follow up in 2 days",
      "Share direct booking link",
      "Offer Friday morning slots",
    ]
  },
  "contact@novalabs.com": {
    name: "Nova Labs",
    initials: "NL",
    role: "Partners at Nova Labs",
    location: "Boston, MA, USA",
    time: "1:54 AM (EDT)",
    summary: "Intro call is successfully confirmed for May 9 at 2:00 PM IST.",
    suggestions: [
      "View briefing profile",
      "Send reminder notification",
    ]
  },
  "james@davis.co": {
    name: "James Davis",
    initials: "JD",
    role: "Manager at Davis Co",
    location: "Seattle, WA, USA",
    time: "10:54 PM (PDT)",
    summary: "James wants to schedule a Quarterly Review next week. Waiting for slot selection.",
    suggestions: [
      "Propose next Monday morning",
      "Propose next Wednesday afternoon",
      "Ask for his availability first",
    ]
  },
  "lisa@wong.net": {
    name: "Lisa Wong",
    initials: "LW",
    role: "Investor at Wong Net",
    location: "Singapore",
    time: "1:54 PM (SGT)",
    summary: "Lisa is exploring collaboration options. She is checking the proposed time slots.",
    suggestions: [
      "Ask if she has time constraints",
      "Offer weekend slots",
    ]
  },
  "beta@team.io": {
    name: "Beta Team",
    initials: "BT",
    role: "Developers at Beta Team",
    location: "Berlin, Germany",
    time: "7:54 AM (CEST)",
    summary: "Sprint Planning is successfully confirmed and added to calendar.",
    suggestions: [
      "View calendar event",
      "View participants",
    ]
  }
};

export default function MockInboxPage() {
  const { data: sessions, isLoading: loadingSessions, refetch: refetchSessions } = trpc.negotiations.list.useQuery();
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"All" | "Needs Reply" | "Negotiating" | "Waiting">("All");

  const { data: messages, refetch: refetchMessages } = trpc.negotiations.getMessages.useQuery(
    { sessionId: selectedSessionId || "" },
    { enabled: !!selectedSessionId }
  );

  // New simulation modal state
  const [showSimulateModal, setShowSimulateModal] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [newBody, setNewBody] = useState("");
  
  // Invitee reply state
  const [replyBody, setReplyBody] = useState("");

  const simulateMutation = trpc.negotiations.simulateInboundEmail.useMutation({
    onSuccess: (data) => {
      refetchSessions();
      setShowSimulateModal(false);
      setSelectedSessionId(data.session.id);
      setNewEmail("");
      setNewSubject("");
      setNewBody("");
      setReplyBody("");
    },
  });

  // Auto-select first session if none selected
  useEffect(() => {
    if (sessions && sessions.length > 0 && !selectedSessionId) {
      setSelectedSessionId(sessions[0].id);
    }
  }, [sessions, selectedSessionId]);

  // Auto-refresh messages when session changes
  useEffect(() => {
    if (selectedSessionId) {
      refetchMessages();
    }
  }, [selectedSessionId, refetchMessages]);

  const handleStartThread = async (e: React.FormEvent) => {
    e.preventDefault();
    await simulateMutation.mutateAsync({
      inviteeEmail: newEmail,
      emailSubject: newSubject,
      messageBody: newBody,
    });
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSessionId || !sessions) return;
    const activeSession = sessions.find((s) => s.id === selectedSessionId);
    if (!activeSession) return;

    await simulateMutation.mutateAsync({
      inviteeEmail: activeSession.inviteeEmail,
      emailSubject: activeSession.subject,
      messageBody: replyBody,
    });
  };

  // Helper to categorize session status
  const getSessionBadge = (session: any) => {
    if (session.status === "CONFIRMED") return { text: "Confirmed", style: "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30" };
    if (session.status === "FAILED") return { text: "Failed", style: "bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30" };
    
    // For NEGOTIATING, check last message sender
    const lastMsg = session.messages?.[0];
    if (lastMsg?.sender === "INVITEE") {
      return { text: "Needs Reply", style: "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-500 border border-amber-100 dark:border-amber-900/30" };
    }
    if (lastMsg?.sender === "AGENT") {
      return { text: "Waiting", style: "bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30" };
    }
    return { text: "Negotiating", style: "bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400 border border-purple-100 dark:border-purple-900/30" };
  };

  // Filter sessions
  const filteredSessions = sessions?.filter((s) => {
    const badge = getSessionBadge(s);
    if (activeTab === "All") return true;
    if (activeTab === "Needs Reply" && badge.text === "Needs Reply") return true;
    if (activeTab === "Negotiating" && (s.status === "NEGOTIATING" || badge.text === "Negotiating")) return true;
    if (activeTab === "Waiting" && badge.text === "Waiting") return true;
    return false;
  }) || [];

  const activeSession = sessions?.find((s) => s.id === selectedSessionId);
  const profile = activeSession ? CONTACT_PROFILES[activeSession.inviteeEmail] || {
    name: activeSession.inviteeEmail.split("@")[0],
    initials: activeSession.inviteeEmail[0].toUpperCase(),
    role: "External Contact",
    location: "Unknown Location",
    time: "Local Time",
    summary: "AI agent is negotiating meeting details with this client.",
    suggestions: ["Share your availability this week", "Ask AI anything..."]
  } : null;

  return (
    <div className="flex-1 flex flex-col overflow-hidden max-w-[1600px] w-full mx-auto relative">
      {/* Header bar */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-color)] pb-4 p-6 shrink-0">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--foreground)] flex items-center gap-2">
            Agent Inbox <span className="bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 text-xs rounded-full font-bold">3</span>
          </h1>
          <p className="text-xs text-[var(--muted-text)] font-light mt-0.5">
            Your AI agent is handling conversations and negotiating times for you.
          </p>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-3">
          <div className="relative w-60">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search conversations... ⌘K"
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

      {/* Triple Column Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Column 1: Conversations List */}
        <section className="w-80 border-r border-[var(--border-color)] flex flex-col justify-between shrink-0 bg-[var(--sidebar-bg)]">
          {/* Filters */}
          <div className="p-4 space-y-3 shrink-0 border-b border-[var(--border-color)]">
            <div className="flex items-center justify-between">
              <div className="flex gap-0.5 bg-[var(--card-bg)] p-0.5 rounded-lg border border-[var(--border-color)] w-full overflow-x-auto">
                {["All", "Needs Reply", "Negotiating", "Waiting"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`text-[9.5px] font-semibold py-1.5 px-2.5 rounded-md transition shrink-0 ${
                      activeTab === tab
                        ? "bg-[var(--card-hover-bg)] text-[var(--foreground)] shadow-sm"
                        : "text-neutral-400 hover:text-[var(--foreground)]"
                    }`}
                  >
                    {tab === "Needs Reply" ? "Needs Reply (3)" : tab === "Negotiating" ? "Negotiating (2)" : tab === "Waiting" ? "Waiting (1)" : tab}
                  </button>
                ))}
              </div>
              <button className="p-1.5 ml-1 border border-[var(--border-color)] rounded-lg text-neutral-400 hover:text-[var(--foreground)] hover:bg-[var(--card-hover-bg)] transition">
                <Filter className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* List Scroll */}
          <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-color)]">
            {loadingSessions ? (
              <div className="p-4 text-xs text-neutral-500 font-light italic">Loading sessions...</div>
            ) : filteredSessions.length > 0 ? (
              filteredSessions.map((s) => {
                const isSelected = s.id === selectedSessionId;
                const badge = getSessionBadge(s);
                const lastMsg = s.messages[0];
                const displayName = CONTACT_PROFILES[s.inviteeEmail]?.name || s.inviteeEmail.split("@")[0];

                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedSessionId(s.id)}
                    className={`w-full text-left p-4 space-y-2 transition border-l-2 ${
                      isSelected
                        ? "bg-[var(--card-hover-bg)] border-indigo-500"
                        : "hover:bg-[var(--card-bg)]/50 border-transparent"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center text-[10px] font-bold text-neutral-600 dark:text-neutral-400">
                          {CONTACT_PROFILES[s.inviteeEmail]?.initials || s.inviteeEmail[0].toUpperCase()}
                        </div>
                        <span className="text-xs font-semibold text-[var(--foreground)] truncate max-w-[110px]">
                          {displayName}
                        </span>
                      </div>
                      <span className="text-[9px] text-[var(--muted-text)] font-light">
                        {dayjs(s.updatedAt).format("h:mm A")}
                      </span>
                    </div>

                    <div className="space-y-0.5">
                      <span className="text-[10px] text-[var(--foreground)] font-medium block truncate">
                        {s.subject}
                      </span>
                      <p className="text-[10px] text-[var(--muted-text)] font-light truncate leading-normal">
                        {lastMsg?.body || "No messages."}
                      </p>
                    </div>

                    <div className="flex justify-between items-center pt-1">
                      <span className={`text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded font-bold ${badge.style}`}>
                        {badge.text}
                      </span>
                      
                      {s.messages.length > 1 && (
                        <span className="bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 text-[8.5px] rounded-full font-bold">
                          {s.messages.length}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="p-6 text-center text-xs text-neutral-500 font-light italic">
                No active threads matching filter.
              </div>
            )}
          </div>

          <div className="p-3 border-t border-[var(--border-color)] text-center shrink-0">
            <button
              onClick={() => setShowSimulateModal(true)}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" /> Simulate New Email
            </button>
          </div>
        </section>

        {/* Column 2: Chat / Message Thread */}
        <section className="flex-1 flex flex-col justify-between overflow-hidden bg-[var(--background)]">
          {activeSession ? (
            <>
              {/* Thread Header */}
              <div className="p-4 border-b border-[var(--border-color)] flex justify-between items-center shrink-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-semibold text-[var(--foreground)]">{activeSession.subject}</h3>
                  <span className={`text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded font-bold ${getSessionBadge(activeSession).style}`}>
                    {getSessionBadge(activeSession).text}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-neutral-400">
                  <button className="p-1 hover:text-[var(--foreground)] transition">
                    <Star className="h-4 w-4" />
                  </button>
                  <button className="p-1 hover:text-[var(--foreground)] transition">
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Thread History */}
              <div className="flex-1 overflow-y-auto p-6 space-y-5">
                {messages?.map((msg, idx) => {
                  const isAgent = msg.sender === "AGENT";
                  const senderName = isAgent ? "AI Agent" : profile?.name || activeSession.inviteeEmail.split("@")[0];
                  const senderEmail = isAgent ? "" : `• ${activeSession.inviteeEmail}`;
                  const isLastMsg = idx === (messages.length - 1);

                  return (
                    <div key={msg.id} className="flex gap-3">
                      {/* Avatar */}
                      <div className="h-8 w-8 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center text-xs font-bold text-neutral-600 dark:text-neutral-400 shrink-0 mt-0.5">
                        {isAgent ? "🤖" : profile?.initials}
                      </div>

                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[var(--foreground)]">{senderName}</span>
                          <span className="text-[10px] text-[var(--muted-text)] font-light">{senderEmail}</span>
                          <span className="text-[9px] text-[var(--muted-text)] font-light ml-auto">
                            {dayjs(msg.timestamp).format("h:mm A")}
                          </span>
                          
                          {isAgent && (
                            <span className="bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30 px-1 py-0.2 text-[8px] rounded font-semibold">
                              You
                            </span>
                          )}
                          {!isAgent && isLastMsg && activeSession.status === "NEGOTIATING" && (
                            <span className="bg-blue-600 text-white px-1 py-0.2 text-[8px] rounded font-semibold animate-pulse">
                              New
                            </span>
                          )}
                        </div>

                        <div className="text-xs font-light text-[var(--foreground)] leading-relaxed bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-4 whitespace-pre-line font-mono text-[10px]">
                          {msg.body}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {simulateMutation.isPending && (
                  <div className="flex gap-3 animate-pulse">
                    <div className="h-8 w-8 rounded-full bg-neutral-800 flex items-center justify-center text-xs shrink-0">🤖</div>
                    <div className="space-y-1 flex-1">
                      <span className="text-xs font-semibold text-neutral-500">AI Agent</span>
                      <div className="bg-neutral-900/20 border border-dashed border-neutral-900 rounded-xl p-4 text-xs font-light text-neutral-500 italic">
                        Assistant is checking your preferences and negotiating times...
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Reply Form */}
              <div className="border-t border-[var(--border-color)] p-4 space-y-3 bg-[var(--sidebar-bg)] shrink-0">
                {/* Simulated action links */}
                <div className="flex gap-2 text-[10px] font-semibold">
                  <button
                    onClick={() => setReplyBody("Tuesday morning works. Please send the invite.")}
                    className="px-3 py-1.5 bg-[var(--card-bg)] border border-[var(--border-color)] hover:bg-[var(--card-hover-bg)] text-[var(--foreground)] rounded-lg transition"
                  >
                    Propose new time
                  </button>
                  <button
                    onClick={() => setReplyBody("I can check my calendar later, or how about Thursday between 9 AM and 12 PM?")}
                    className="px-3 py-1.5 bg-[var(--card-bg)] border border-[var(--border-color)] hover:bg-[var(--card-hover-bg)] text-[var(--foreground)] rounded-lg transition"
                  >
                    Share availability
                  </button>
                  <button
                    onClick={() => {
                      setReplyBody("Drafting response using assistant context...");
                      setTimeout(() => {
                        setReplyBody("Sounds great. I'm looking forward to it. Tuesday at 10 AM works perfect!");
                      }, 1000);
                    }}
                    className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100/50 transition flex items-center gap-1"
                  >
                    <Sparkles className="h-3 w-3" /> Ask AI to reply
                  </button>
                </div>

                {activeSession.status === "NEGOTIATING" ? (
                  <form onSubmit={handleSendReply} className="flex gap-2 items-center bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-2 focus-within:border-neutral-700 transition">
                    <button type="button" className="p-1.5 text-neutral-400 hover:text-[var(--foreground)] transition">
                      <Paperclip className="h-4 w-4" />
                    </button>
                    <button type="button" className="p-1.5 text-neutral-400 hover:text-[var(--foreground)] transition">
                      <Smile className="h-4 w-4" />
                    </button>
                    <button type="button" className="p-1.5 text-neutral-400 hover:text-[var(--foreground)] transition">
                      <Type className="h-4 w-4" />
                    </button>
                    
                    <textarea
                      rows={1}
                      required
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      placeholder="Type your message..."
                      className="flex-1 bg-transparent px-3 py-1.5 text-xs text-[var(--foreground)] outline-none resize-none font-sans"
                    />
                    
                    <button
                      type="submit"
                      disabled={simulateMutation.isPending || !replyBody.trim()}
                      className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 shrink-0 flex items-center justify-center"
                    >
                      <Send className="h-4.5 w-4.5" />
                    </button>
                  </form>
                ) : (
                  <div className="p-3 bg-neutral-100 dark:bg-neutral-900 rounded-lg text-center text-xs text-neutral-500 font-light italic flex items-center justify-center gap-2">
                    <AlertCircle className="h-4 w-4 text-neutral-400" />
                    This thread has closed with status: <span className="font-semibold uppercase">{activeSession.status}</span>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-neutral-500 p-8 font-light text-xs space-y-2">
              <MessageSquare className="h-8 w-8 text-neutral-400" />
              <span>Select a conversation from the sidebar logs to begin simulation.</span>
            </div>
          )}
        </section>

        {/* Column 3: Details Panel */}
        <section className="w-80 border-l border-[var(--border-color)] p-5 space-y-6 shrink-0 bg-[var(--sidebar-bg)] overflow-y-auto">
          {profile && activeSession ? (
            <>
              {/* Contact details */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Contact Details</h4>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-sm font-bold text-indigo-600 dark:text-indigo-400">
                    {profile.initials}
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-[var(--foreground)] block">{profile.name}</span>
                    <span className="text-[9.5px] text-[var(--muted-text)] font-light block mt-0.5">{profile.role}</span>
                  </div>
                </div>

                <div className="space-y-2 text-[10.5px] font-light">
                  <div className="flex items-center gap-2 text-[var(--foreground)]">
                    <Mail className="h-3.5 w-3.5 text-neutral-400" />
                    <span className="truncate">{activeSession.inviteeEmail}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[var(--foreground)]">
                    <Clock className="h-3.5 w-3.5 text-neutral-400" />
                    <span>{profile.time}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[var(--foreground)]">
                    <User className="h-3.5 w-3.5 text-neutral-400" />
                    <span>{profile.location}</span>
                  </div>
                </div>

                <Link href="#" className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline block pt-1">
                  View full profile →
                </Link>
              </div>

              {/* Conversation Summary */}
              <div className="space-y-3 border-t border-[var(--border-color)] pt-5">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Conversation Summary</h4>
                <div className="p-3 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl text-[10.5px] font-light text-[var(--muted-text)] leading-relaxed">
                  {profile.summary}
                </div>
              </div>

              {/* AI Suggestions */}
              <div className="space-y-3 border-t border-[var(--border-color)] pt-5">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">AI Suggestions</h4>
                <p className="text-[9px] text-[var(--muted-text)] font-light">Based on this conversation</p>
                
                <div className="space-y-1.5">
                  {profile.suggestions.map((sug: string, idx: number) => (
                    <button
                      key={idx}
                      onClick={() => setReplyBody(sug)}
                      className="w-full text-left p-2.5 bg-[var(--card-bg)] border border-[var(--border-color)] hover:border-neutral-400 dark:hover:border-neutral-700 text-[10px] font-light rounded-lg text-[var(--foreground)] transition leading-relaxed block"
                    >
                      {sug}
                    </button>
                  ))}
                  <button
                    onClick={() => setReplyBody("Checking schedule compatibility...")}
                    className="w-full text-left p-2.5 bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 text-[10px] font-semibold rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100/50 transition flex items-center gap-1.5"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Ask AI anything...
                  </button>
                </div>
              </div>

              {/* Upcoming Availability */}
              <div className="space-y-3 border-t border-[var(--border-color)] pt-5">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-text)]">Upcoming Availability</h4>
                  <Link href="/dashboard/preferences" className="text-[9.5px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                    Manage
                  </Link>
                </div>

                <div className="space-y-2 text-[10px] font-medium text-[var(--foreground)]">
                  <div className="flex justify-between items-center">
                    <span className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full" />
                      Today, May 6
                    </span>
                    <span className="text-[var(--muted-text)] font-light">2:00 PM – 6:00 PM</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full" />
                      Tomorrow, May 7
                    </span>
                    <span className="text-[var(--muted-text)] font-light">9:00 AM – 1:00 PM</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full" />
                      Thu, May 8
                    </span>
                    <span className="text-[var(--muted-text)] font-light">9:00 AM – 1:00 PM</span>
                  </div>
                </div>

                <Link href="#" className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline block pt-1">
                  View full availability →
                </Link>
              </div>
            </>
          ) : (
            <div className="text-center text-xs text-neutral-500 font-light italic pt-10">
              No profile loaded.
            </div>
          )}
        </section>
      </div>

      {/* Simulate Incoming Email Modal */}
      {showSimulateModal && (
        <div className="fixed inset-0 bg-neutral-950/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md border border-[var(--border-color)] bg-[var(--card-bg)] rounded-xl p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-3">
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Simulate Incoming Client Email</h3>
              <button
                onClick={() => setShowSimulateModal(false)}
                className="text-xs text-[var(--muted-text)] hover:text-[var(--foreground)]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleStartThread} className="space-y-4 text-xs font-light">
              <div className="space-y-1.5">
                <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Invitee Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="client@corporate.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3.5 py-2 text-xs text-[var(--foreground)] outline-none focus:border-neutral-700 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Email Subject</label>
                <input
                  type="text"
                  required
                  placeholder="Inquiry: Kickoff call details"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3.5 py-2 text-xs text-[var(--foreground)] outline-none focus:border-neutral-700 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[9px] uppercase tracking-wider text-[var(--muted-text)] font-bold">Inbound Email Message Body</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Hey, let's connect next week to discuss details. Are you available Tuesday afternoon or Wednesday morning?"
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3.5 py-2 text-xs text-[var(--foreground)] outline-none focus:border-neutral-700 transition resize-none leading-relaxed"
                />
              </div>

              <button
                type="submit"
                disabled={simulateMutation.isPending}
                className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 py-2.5 text-xs font-semibold text-white transition duration-150 disabled:opacity-50"
              >
                {simulateMutation.isPending ? "Starting Simulation..." : "Simulate Incoming Email"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
