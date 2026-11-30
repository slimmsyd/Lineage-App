import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import { prisma } from "@/lib/prisma";
import { createAvatarSignedUrl } from "@/lib/supabaseAdmin";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

export interface SessionWorkspace {
  workspaceId: string;
  role: string;
  joinedAt: string;
}

declare module "next-auth" {
  interface Session {
    user: {
      id?: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      familyRole?: string;
      workspaces?: SessionWorkspace[];
    };
  }
}

function displayName(name: string | null | undefined, email: string) {
  const trimmed = name?.trim();
  if (trimmed) {
    return trimmed;
  }
  const localPart = email.split("@")[0];
  return localPart || "Member";
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET as string,

  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Please enter an email and password");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.password) {
          throw new Error("No user found with this email");
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isPasswordValid) {
          throw new Error("Invalid password");
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.profileImage,
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  pages: {
    signIn: "/signup",
    error: "/signup",
  },

  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google") {
        return true;
      }

      if (!user.email) {
        return false;
      }

      try {
        const existing = await prisma.user.findUnique({
          where: { email: user.email },
        });
        const dbUser =
          existing ??
          (await prisma.user.create({
            data: {
              email: user.email,
              name: displayName(user.name, user.email),
              familyRole: "pending",
              profileImage: user.image ?? null,
            },
          }));
        user.id = dbUser.id;
        return true;
      } catch (error) {
        console.error("Google sign-in could not store the User row:", error);
        return false;
      }
    },

    async jwt({ token, user }) {
      if (!user) {
        return token;
      }

      const email = user.email ?? token.email;
      if (typeof email === "string") {
        const dbUser = await prisma.user.findUnique({
          where: { email },
          select: { id: true },
        });
        if (dbUser) {
          token.sub = dbUser.id;
          return token;
        }
      }

      if (user.id) {
        token.sub = user.id;
      }

      return token;
    },

    async session({ session, token }) {
      if (!session.user) {
        return session;
      }

      try {
        const email = session.user.email ?? null;
        const dbUser = email
          ? await prisma.user.findUnique({
              where: { email },
              include: { memberships: true },
            })
          : typeof token.sub === "string"
            ? await prisma.user.findUnique({
                where: { id: token.sub },
                include: { memberships: true },
              })
            : null;

        if (dbUser) {
          session.user.id = dbUser.id;
          session.user.name = dbUser.name;
          session.user.email = dbUser.email;
          session.user.image = dbUser.avatarPath
            ? await createAvatarSignedUrl(dbUser.avatarPath).catch(() => dbUser.profileImage)
            : dbUser.profileImage;
          session.user.familyRole = dbUser.familyRole;
          session.user.workspaces = dbUser.memberships.map((membership) => ({
            workspaceId: membership.workspaceId,
            role: membership.role,
            joinedAt: membership.joinedAt.toISOString(),
          }));
          return session;
        }
      } catch (error) {
        console.error("Session user lookup failed:", error);
      }

      if (typeof token.sub === "string") {
        session.user.id = token.sub;
      }

      return session;
    },
  },
};
