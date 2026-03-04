import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const token = req.nextauth.token;

    // Admin routes — только для ADMIN
    if (pathname.startsWith("/admin")) {
      if (token?.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/login", req.url));
      }
    }

    // Admin API routes
    if (pathname.startsWith("/api/v1/admin")) {
      if (token?.role !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;

        // Public routes — не требуют авторизации
        const publicPaths = [
          "/",
          "/login",
          "/register",
          "/leaderboard",
          "/seasons",
          "/companies",
          "/traders",
          "/apply",
          "/terms",
          "/privacy",
          "/disclaimer",
        ];

        // API public routes
        if (pathname.startsWith("/api/v1/traders")) return true;
        if (pathname.startsWith("/api/v1/leaderboard")) return true;
        if (pathname.startsWith("/api/v1/companies")) return true;
        if (pathname.startsWith("/api/v1/seasons")) return true;
        if (pathname.startsWith("/api/v1/applications")) return true;
        if (pathname.startsWith("/api/auth")) return true;
        if (pathname.startsWith("/api/v1/auth")) return true;
        if (pathname.startsWith("/api/analytics")) return true;

        // Public pages
        if (publicPaths.some((p) => pathname === p)) return true;
        if (pathname.startsWith("/traders/")) return true;

        // Everything else requires auth
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|public).*)",
  ],
};
