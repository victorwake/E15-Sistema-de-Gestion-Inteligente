"use client"

import WelcomeView from "@/components/views/WelcomeView"
import ConsultationResultView from "@/components/views/ConsultationResultView"
import AppShell from "@/components/layout/AppShell"
import { useConsultation } from "@/contexts/ConsultationContext"

export default function Home() {
  const { activeConsultation } = useConsultation()

  return (
    <AppShell showHeader={false}>
      {activeConsultation ? (
        <ConsultationResultView data={activeConsultation} />
      ) : (
        <WelcomeView />
      )}
    </AppShell>
  )
}
