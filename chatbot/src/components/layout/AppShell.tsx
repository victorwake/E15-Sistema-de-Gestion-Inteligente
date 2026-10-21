"use client"

import { useCallback, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import AppHeader from "@/components/layout/AppHeader"
import Chatbot from "@/components/chatbot/Chatbot"

type AppShellProps = {
  children: ReactNode
  showHeader?: boolean
}

export default function AppShell({ children, showHeader }: AppShellProps) {
  const { isAdmin, logout } = useAuth()
  const router = useRouter()

  const headerVisible = showHeader ?? isAdmin

  const handleLogout = useCallback(() => {
    logout()
    router.push("/")
  }, [logout, router])

  return (
    <>
      {headerVisible && <AppHeader onLogout={handleLogout} />}
      <div className={headerVisible ? "pt-[4.5rem] md:pt-20" : ""}>
        {children}
        <Chatbot />
      </div>
    </>
  )
}
