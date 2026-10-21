"use client"

import { motion } from "framer-motion"

export default function FullScreenLoader() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex min-h-[50vh] flex-1 items-center justify-center"
    >
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-300 border-t-[#035c80]" />
    </motion.div>
  )
}
