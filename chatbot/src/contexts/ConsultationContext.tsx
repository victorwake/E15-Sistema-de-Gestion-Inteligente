"use client"

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import type { ConsultationResponse } from "@/lib/api"

type ConsultationContextValue = {
  activeConsultation: ConsultationResponse | null
  setActiveConsultation: (data: ConsultationResponse | null) => void
  clearConsultation: () => void
  lastUserQuery: string | null
  setLastUserQuery: (query: string | null) => void
}

const ConsultationContext = createContext<ConsultationContextValue | null>(null)

export function ConsultationProvider({ children }: { children: ReactNode }) {
  const [activeConsultation, setActiveConsultationState] =
    useState<ConsultationResponse | null>(null)
  const [lastUserQuery, setLastUserQuery] = useState<string | null>(null)

  const setActiveConsultation = useCallback((data: ConsultationResponse | null) => {
    setActiveConsultationState(data)
  }, [])

  const clearConsultation = useCallback(() => {
    setActiveConsultationState(null)
    setLastUserQuery(null)
  }, [])

  const value = useMemo(
    () => ({
      activeConsultation,
      setActiveConsultation,
      clearConsultation,
      lastUserQuery,
      setLastUserQuery,
    }),
    [
      activeConsultation,
      setActiveConsultation,
      clearConsultation,
      lastUserQuery,
    ],
  )

  return (
    <ConsultationContext.Provider value={value}>
      {children}
    </ConsultationContext.Provider>
  )
}

export function useConsultation(): ConsultationContextValue {
  const ctx = useContext(ConsultationContext)
  if (!ctx) {
    throw new Error("useConsultation must be used within ConsultationProvider")
  }
  return ctx
}
