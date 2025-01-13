import { NextAuthOptions } from "next-auth";
import GoogleProvider from 'next-auth/providers/google';
// import { db } from "./db";
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });


export const authOptions: NextAuthOptions = {

  secret: process.env.NEXTAUTH_SECRET as string, // Ensure this environment variable is set in your production environment

  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  pages: {
    signIn: '/signup',
    error: '/signup',
  },
};

