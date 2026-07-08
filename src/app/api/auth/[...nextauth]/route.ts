import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { db } from "@/lib/db";

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Mock Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "user@example.com" },
      },
      async authorize(credentials) {
        const email = credentials?.email || "user@example.com";
        
        // Find or create the user in local PostgreSQL database automatically
        let user = await db.user.findUnique({
          where: { email },
        });
        
        if (!user) {
          user = await db.user.create({
            data: {
              email,
              name: email.split("@")[0],
              timeZone: "America/New_York",
            },
          });
          
          // Create default preferences
          await db.userPreference.create({
            data: {
              userId: user.id,
              minBufferMinutes: 15,
              maxMeetingsPerDay: 4,
              workdayStart: "09:00",
              workdayEnd: "17:00",
              customInstructions: "Prefer meetings on Tuesday and Thursday afternoons. Keep Monday mornings completely free.",
            },
          });
          
          // Seed standard weekly availability: Monday to Friday, 9:00 AM to 5:00 PM
          await db.availability.create({
            data: {
              userId: user.id,
              days: [1, 2, 3, 4, 5],
              startTime: "09:00",
              endTime: "17:00",
            },
          });
        }
        
        return {
          id: user.id,
          email: user.email,
          name: user.name,
        };
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.sub;
      }
      return session;
    },
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET || "developmentsecretkey",
});

export { handler as GET, handler as POST };
