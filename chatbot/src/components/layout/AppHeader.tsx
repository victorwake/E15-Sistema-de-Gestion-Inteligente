"use client"

import Image from "next/image"
import { useAuth } from "@/contexts/AuthContext"

export default function AppHeader({ onLogout }: { onLogout?: () => void }) {
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    onLogout?.()
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between border-b border-zinc-200 bg-white py-1 pl-12 pr-6 shadow-sm">
      <div className="flex h-14 items-center overflow-hidden md:h-16">
        <img
          src="/img/logo_ba_v2.svg"
          alt="Buenos Aires Ciudad"
          className="h-[4.75rem] w-auto md:h-[5.5rem]"
        />
      </div>
      <div className="flex items-center gap-4">
        <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-zinc-200">
          <Image
            src="/img/default-avatar.svg"
            alt="Avatar"
            width={36}
            height={36}
            className="h-full w-full object-cover"
            unoptimized
          />
        </div>
        <div className="flex flex-col items-end">
          <span className="text-sm font-semibold text-zinc-800">
            {user?.name} {user?.last_name}
          </span>
          <span className="text-[10px] text-zinc-400">{user?.email}</span>
        </div>
        <button
          onClick={handleLogout}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-500 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600"
          title="Cerrar sesión"
          type="button"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h5a2 2 0 012 2v1"
            />
          </svg>
        </button>
      </div>
    </header>
  )
}
