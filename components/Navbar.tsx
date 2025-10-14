// In components/Navbar.tsx

'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';

export default function Navbar() {
  const { data: session, status } = useSession();

  return (
    <nav className="bg-gray-800 p-4 shadow-md">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link href="/" className="text-white text-xl font-bold">
          LMS
        </Link>
        <div className="flex items-center space-x-4">
          {status === 'loading' && (
            <p className="text-gray-400">Loading...</p>
          )}
          {status === 'authenticated' && session?.user && (
            <>
              <span className="text-gray-300">
                Welcome, {session.user.name} ({session.user.role})
              </span>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded text-sm"
              >
                Logout
              </button>
            </>
          )}
          {status === 'unauthenticated' && (
            <Link
              href="/login"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded text-sm"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}