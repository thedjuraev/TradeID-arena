"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";

export function Navbar() {
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-black text-lg">
          <span className="text-blue-500">▲</span>
          <span className="gradient-text">TradeID Arena</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          <Link
            href="/leaderboard"
            className="text-sm text-slate-400 hover:text-white transition-colors"
          >
            Лидерборд
          </Link>
          <Link
            href="/seasons"
            className="text-sm text-slate-400 hover:text-white transition-colors"
          >
            Сезоны
          </Link>
          <Link
            href="/companies"
            className="text-sm text-slate-400 hover:text-white transition-colors"
          >
            Партнёры
          </Link>
          <Link
            href="/apply"
            className="text-sm text-slate-400 hover:text-white transition-colors"
          >
            Подать заявку
          </Link>

          {session?.user ? (
            <div className="flex items-center gap-3">
              {session.user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="text-xs bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-full font-semibold hover:bg-red-500/20 transition-colors"
                >
                  Admin
                </Link>
              )}
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-xs text-slate-500 hover:text-white transition-colors"
              >
                Выйти
              </button>
            </div>
          ) : (
            <Link href="/login" className="btn-primary text-sm px-4 py-2">
              Войти
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden text-slate-400 hover:text-white"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {menuOpen ? (
              <path d="M18 6L6 18M6 6l12 12" />
            ) : (
              <path d="M3 12h18M3 6h18M3 18h18" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-950 px-4 py-4 space-y-3">
          <Link href="/leaderboard" className="block text-sm text-slate-400 hover:text-white" onClick={() => setMenuOpen(false)}>
            Лидерборд
          </Link>
          <Link href="/seasons" className="block text-sm text-slate-400 hover:text-white" onClick={() => setMenuOpen(false)}>
            Сезоны
          </Link>
          <Link href="/companies" className="block text-sm text-slate-400 hover:text-white" onClick={() => setMenuOpen(false)}>
            Партнёры
          </Link>
          <Link href="/apply" className="block text-sm text-slate-400 hover:text-white" onClick={() => setMenuOpen(false)}>
            Подать заявку
          </Link>
          {session?.user ? (
            <>
              {session.user.role === "ADMIN" && (
                <Link href="/admin" className="block text-sm text-red-400" onClick={() => setMenuOpen(false)}>
                  Admin Panel
                </Link>
              )}
              <button onClick={() => signOut({ callbackUrl: "/" })} className="text-sm text-slate-500 hover:text-white">
                Выйти
              </button>
            </>
          ) : (
            <Link href="/login" className="block text-sm text-blue-400" onClick={() => setMenuOpen(false)}>
              Войти
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
