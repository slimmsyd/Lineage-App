import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    // Return early if it's an API route
    if (req.nextUrl.pathname.startsWith('/api/')) {
      return NextResponse.next();
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token
    },
    pages: {
      signIn: '/signup',
    }
  }
);

export const config = {
  matcher: [
    '/app/:path*',
    '/role-selection',
    '/settings/:path*'
  ]
}; 