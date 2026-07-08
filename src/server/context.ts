import { getServerSession } from "next-auth";
import { db } from "@/lib/db";

export async function createContext() {
  const session = await getServerSession();
  
  let user = null;
  if (session?.user?.email) {
    user = await db.user.findUnique({
      where: { email: session.user.email },
    });
  }

  return {
    db,
    session,
    user,
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
