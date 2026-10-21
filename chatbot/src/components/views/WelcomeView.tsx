"use client"

export default function WelcomeView() {
  const heroMinH = "min-h-[calc(100vh-4.5rem-5rem)]"

  return (
    <div className="flex min-h-full flex-col bg-white">
      <header className="sticky top-0 z-30 flex shrink-0 items-center border-b border-zinc-200 bg-white py-1 pl-12 pr-6 shadow-sm">
        <div className="flex h-14 items-center overflow-hidden md:h-16">
          <img
            src="/img/logo_ba_v2.svg"
            alt="Buenos Aires Ciudad"
            className="h-[4.75rem] w-auto md:h-[5.5rem]"
          />
        </div>
      </header>

      <div className={`relative flex ${heroMinH} flex-col overflow-hidden bg-zinc-900 px-6`}>
        <video
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          src="/video/video_ciudad.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden
          suppressHydrationWarning
        />
        <div className="pointer-events-none absolute inset-0 bg-black/55" />

        <div
          className="relative z-10 flex flex-1 flex-col items-start justify-center gap-6 self-center py-16 text-left"
          style={{ maxWidth: "640px" }}
        >
          <p className="text-sm font-medium uppercase tracking-wide text-zinc-200">
            Orientación ciudadana · CABA
          </p>

          <h1 className="text-2xl font-bold leading-snug text-white md:text-3xl">
            Consultá trámites y habilitación de actividades económicas de forma{" "}
            <span className="text-sky-300">clara y guiada.</span>
          </h1>

          <p className="text-sm leading-relaxed text-zinc-200 md:text-base">
            Usá el asistente para empezar: te orientamos con fuentes oficiales de la Ciudad
            (ubicación, normativa del lote y pasos de habilitación).
          </p>
        </div>
      </div>

      <footer className="relative z-10 flex h-20 shrink-0 items-center justify-center border-t border-zinc-100 bg-white px-6">
        <div className="flex w-full flex-col items-center gap-1 text-center text-xs text-zinc-500 sm:text-sm">
          <p>Gobierno de la Ciudad Autónoma de Buenos Aires</p>
          <p className="text-zinc-400">Orientación ciudadana · TECBA</p>
        </div>
      </footer>
    </div>
  )
}
