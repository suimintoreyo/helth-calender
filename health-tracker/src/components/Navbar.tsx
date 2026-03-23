"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/dashboard" className="text-lg font-bold text-emerald-600">
          Health Tracker
        </Link>
        {session && (
          <div className="flex items-center gap-4 text-sm">
            <Link href="/dashboard" className="text-gray-600 hover:text-emerald-600">
              ダッシュボード
            </Link>
            <Link href="/profile" className="text-gray-600 hover:text-emerald-600">
              プロフィール
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="text-gray-500 hover:text-red-500"
            >
              ログアウト
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
