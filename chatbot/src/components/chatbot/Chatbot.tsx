"use client"

import { useState, useRef, useEffect } from "react"
import { motion } from "framer-motion"
import type { Message } from "@/types"
import { createConsultation, formatConsultationChatTeaser } from "@/lib/api"
import { useConsultation } from "@/contexts/ConsultationContext"

const dots = [0, 1, 2]

function renderText(text: string) {
  const html = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/_(.+?)_/g, "<em>$1</em>")
    .replace(/\n/g, "<br>")
  return html
}

export default function Chatbot() {
  const { setActiveConsultation, setLastUserQuery } = useConsultation()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "0",
      role: "bot",
      text: "¡Hola! Soy el asistente de orientación ciudadana (CABA). Contame qué actividad querés habilitar y en qué dirección, por ejemplo: *Quiero abrir una cafetería en Av. Corrientes 2500*.",
    },
  ])
  const [input, setInput] = useState("")
  const [typing, setTyping] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    messagesEndRef.current?.scrollIntoView({ block: "end", behavior: "smooth" })
  }, [messages, typing, open])

  useEffect(() => {
    if (open && !typing) inputRef.current?.focus()
  }, [open, typing])

  async function handleSend() {
    const text = input.trim()
    if (!text || typing) return
    setInput("")

    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "user", text }])
    setTyping(true)

    try {
      setLastUserQuery(text)
      const result = await createConsultation(text)
      setActiveConsultation(result)
      const reply = formatConsultationChatTeaser(result)
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "bot",
          text: reply || "No pude armar una orientación con la respuesta de la API.",
        },
      ])
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "No se pudo contactar la API. Verificá que esté en marcha."
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "bot",
          text: `Hubo un problema al consultar: ${msg.slice(0, 280)}`,
        },
      ])
    } finally {
      setTyping(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      void handleSend()
    }
  }

  return (
    <div className="fixed bottom-12 right-6 z-[9999] flex flex-col items-end gap-3">
      {open && (
        <div className="flex h-[min(32rem,calc(100vh-8rem))] w-[22rem] flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl md:w-[26rem]">
          <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
            <span className="text-sm font-semibold text-zinc-800">Orientación CABA</span>
            <button
              onClick={() => setOpen(false)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600"
              type="button"
              aria-label="Cerrar panel del chat"
            >
              ✕
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 py-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`max-w-[90%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "self-end rounded-br-md bg-zinc-800 text-white"
                    : "self-start rounded-bl-md bg-zinc-100 text-zinc-800"
                }`}
              >
                {msg.role === "bot" ? (
                  <span dangerouslySetInnerHTML={{ __html: renderText(msg.text) }} />
                ) : (
                  msg.text
                )}
              </div>
            ))}
            {typing && (
              <div className="flex items-center gap-1.5 self-start rounded-2xl rounded-bl-md bg-zinc-100 px-4 py-3">
                {dots.map((i) => (
                  <motion.span
                    key={i}
                    animate={{ y: [0, -6, 0] }}
                    transition={{
                      repeat: Infinity,
                      duration: 0.6,
                      delay: i * 0.12,
                      ease: "easeInOut",
                    }}
                    className="inline-block h-2 w-2 rounded-full bg-zinc-400"
                  />
                ))}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-zinc-100 px-4 py-3">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                className="flex-1 rounded-xl border border-zinc-200 px-4 py-2.5 text-sm outline-none focus:border-zinc-400 disabled:opacity-50"
                placeholder="Actividad + dirección en CABA…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={typing}
              />
              <button
                onClick={() => void handleSend()}
                disabled={typing}
                className="cursor-pointer rounded-xl bg-[#035c80] px-4 text-sm text-white transition-colors hover:bg-[#024861] disabled:opacity-50"
                type="button"
              >
                Enviar
              </button>
            </div>
          </div>
        </div>
      )}

      {!open && (
        <div className="rounded-2xl bg-white px-4 py-2.5 text-sm text-zinc-600 shadow-md">
          ¿Puedo ayudarte?
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-zinc-800 text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
        type="button"
        aria-expanded={open}
        aria-label={open ? "Cerrar chat" : "Abrir chat de orientación"}
      >
        {open ? (
          <span className="text-lg">✕</span>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        )}
      </button>
    </div>
  )
}
