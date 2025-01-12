import NextAuth from "next-auth"
import { authOptions } from "@/app/api/lib/authOptions"
import dbConnect from '@/lib/dbConnect';
import User from '@/app/api/models/User';

const handler = NextAuth({
  ...authOptions,
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === 'google') {
        try {
          await dbConnect();
          
          // Check if user exists
          const existingUser = await User.findOne({ email: user.email });
          
          if (!existingUser) {
            // Create new user
            await User.create({
              email: user.email,
              name: user.name,
              familyRole: 'pending',
              profileImage: user.image,
            });
            console.log('Created new user:', user.email);
          } else {
            console.log('User already exists:', user.email);
          }
          
          return true;
        } catch (error) {
          console.error('Error in signIn callback:', error);
          return true; // Still allow sign in even if DB operation fails
        }
      }
      return true;
    },
    async session({ session, token }) {
      return session;
    },
    async jwt({ token, user, account }) {
      return token;
    },
  },
});

export { handler as GET, handler as POST }

