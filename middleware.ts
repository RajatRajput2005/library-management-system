// In middleware.ts

import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    // This function runs if the user is authenticated
    // We can add role-based access control here
    const token = req.nextauth.token;
    const { pathname } = req.nextUrl;

    if (pathname.startsWith('/admin') && token?.role !== 'Admin') {
      // If a non-admin tries to access /admin, redirect them
      return new NextResponse('You are not authorized to access this page.');
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token, // A user is authorized if a token exists
    },
  }
);

// This configures the middleware to run only on matching routes
export const config = {
  matcher: ['/admin/:path*', '/issue-book', '/return-book', '/pay-fine'],
};