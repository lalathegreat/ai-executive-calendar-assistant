import { getServerSession } from "next-auth";
import { Login } from "@/components/Login";
import { SidebarNav } from "@/components/SidebarNav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let session = null;
  try {
    session = await getServerSession();
  } catch (err: any) {
    if (err.message?.includes("Dynamic server usage") || err.digest === "DYNAMIC_SERVER_USAGE") {
      throw err;
    }
    console.error("Session retrieval error, falling back to login:", err);
  }

  if (!session?.user) {
    return <Login />;
  }

  const userName = session.user.name || "Arjun Mehta";
  const userEmail = session.user.email || "arjun@acme.studio";

  return (
    <div className="flex min-h-screen bg-[var(--background)] text-[var(--foreground)] font-sans transition-colors duration-200">
      {/* Sidebar Navigation - MeetAI Style */}
      <aside className="w-64 border-r border-[var(--border-color)] bg-[var(--sidebar-bg)] flex flex-col justify-between p-5 shrink-0">
        <SidebarNav userName={userName} userEmail={userEmail} />
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 bg-[var(--background)] flex flex-col overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
