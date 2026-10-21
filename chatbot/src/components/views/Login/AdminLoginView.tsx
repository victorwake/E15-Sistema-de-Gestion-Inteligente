"use client"

import { FormEvent, useState } from "react"
import Image from "next/image"
import { useAuth } from "@/contexts/AuthContext"

export default function AdminLoginView() {
  const { login } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    const result = await login(email, password)
    setLoading(false)

    if (!result.success) {
      setError(result.error || "Error al iniciar sesión")
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-0px)] flex-col bg-zinc-100">
      <header className="flex h-14 shrink-0 items-center border-b border-zinc-200 bg-white px-6 shadow-sm">
        <Image
          src="/img/logo_ba_v2.svg"
          alt="Buenos Aires Ciudad"
          width={160}
          height={40}
          className="h-9 w-auto"
          priority
        />
      </header>

      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
          <h1 className="mb-1 text-xl font-semibold text-zinc-900">Admin TECBA</h1>
          <p className="mb-6 text-sm text-zinc-500">
            Acceso restringido. Solo personal autorizado.
          </p>

          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="adminEmail" className="text-sm font-medium text-zinc-700">
                Email
              </label>
              <input
                id="adminEmail"
                className="rounded-xl border border-zinc-200 px-4 py-2.5 text-sm outline-none focus:border-zinc-400"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="adminPassword" className="text-sm font-medium text-zinc-700">
                Contraseña
              </label>
              <input
                id="adminPassword"
                className="rounded-xl border border-zinc-200 px-4 py-2.5 text-sm outline-none focus:border-zinc-400"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="mt-2 rounded-xl bg-[#035c80] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#024a68] disabled:opacity-60"
            >
              {loading ? "Ingresando…" : "Ingresar al dashboard"}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
