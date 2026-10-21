"use client"

import { useEffect } from "react"
import { useAuth } from "@/contexts/AuthContext"
import AppShell from "@/components/layout/AppShell"
import AdminLoginView from "@/components/views/Login/AdminLoginView"
import DashboardView from "@/components/views/Dashboard/DashboardView"
import FullScreenLoader from "@/components/views/FullScreenLoader"

export default function AdminPage() {
  const { isAdmin, ready, loginJustCompleted, consumeLoginEvent } = useAuth()

  useEffect(() => {
    if (loginJustCompleted) consumeLoginEvent()
  }, [loginJustCompleted, consumeLoginEvent])

  if (!ready) {
    return <FullScreenLoader />
  }

  if (!isAdmin) {
    return (
      <AppShell showHeader={false}>
        <AdminLoginView />
      </AppShell>
    )
  }

  return (
    <AppShell showHeader>
      <DashboardView />
    </AppShell>
  )
}
