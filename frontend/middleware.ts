import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware() {
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/signup",
    },
  }
);

// Real app routes live at the app root (not under /app).
export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/familyTree",
    "/familyTree/:path*",
    "/profile",
    "/profile/:path*",
    "/shared",
    "/shared/:path*",
    "/trash",
    "/trash/:path*",
    "/recent",
    "/recent/:path*",
    "/starred",
    "/starred/:path*",
    "/timeline",
    "/timeline/:path*",
    "/settings",
    "/settings/:path*",
    "/legacyNFT",
    "/legacyNFT/:path*",
    "/role-selection",
    "/app/:path*",
  ],
};
