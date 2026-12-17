import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { allAttackCount, intro, pillars } from '../data/attacks'

export function Hero() {
  return (
    <section className="relative min-h-[100svh] flex flex-col overflow-hidden">
      <div
        className="absolute inset-0 -z-20"
        aria-hidden
        style={{
          background:
            'radial-gradient(ellipse 90% 70% at 70% 35%, rgba(62,207,191,0.2), transparent 55%), radial-gradient(ellipse 60% 50% at 15% 80%, rgba(240,160,75,0.14), transparent 50%), linear-gradient(180deg, #070b14 0%, #0b1526 55%, #070b14 100%)',
        }}
      />

      {/* Full-bleed schematic plane — decorative only */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-end pr-[min(4vw,2rem)] opacity-[0.55] md:opacity-80"
        aria-hidden
      >
        <motion.svg
          viewBox="0 0 640 400"
          className="w-[min(92vw,720px)] h-auto translate-x-[8%] md:translate-x-0"
          style={{ animation: 'drift 7s ease-in-out infinite' }}
        >
          <defs>
            <linearGradient id="heroGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3ECFBF" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#F0A04B" stopOpacity="0.75" />
            </linearGradient>
          </defs>
          <path
            d="M320 40l160 70v110c0 95-70 150-160 180-90-30-160-85-160-180V110l160-70z"
            fill="rgba(11,18,32,0.35)"
            stroke="url(#heroGrad)"
            strokeWidth="3"
          />
          <circle cx="320" cy="175" r="28" fill="#F0A04B" opacity="0.9" />
          <path d="M320 210v70" stroke="#F0A04B" strokeWidth="8" strokeLinecap="round" />
          <circle cx="220" cy="250" r="8" fill="#3ECFBF">
            <animate attributeName="opacity" values="0.3;1;0.3" dur="2s" repeatCount="indefinite" />
          </circle>
          <circle cx="420" cy="250" r="8" fill="#EF6B7B">
            <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" />
          </circle>
        </motion.svg>
      </div>

      <div className="relative z-10 flex-1 flex flex-col justify-center mx-auto w-full max-w-5xl px-5 pt-20 pb-12 md:pt-24 md:pb-16">
        <motion.p
          className="font-display text-5xl sm:text-6xl md:text-7xl tracking-tight text-[var(--text)] mb-5 drop-shadow-[0_2px_24px_rgba(7,11,20,0.85)]"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          {intro.brand}
        </motion.p>
        <motion.h1
          className="max-w-xl text-xl sm:text-2xl md:text-3xl font-medium text-[var(--text)] leading-snug mb-4 drop-shadow-[0_2px_18px_rgba(7,11,20,0.9)]"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08 }}
        >
          {intro.headline}
        </motion.h1>
        <motion.p
          className="max-w-md text-[var(--muted)] text-base md:text-lg mb-8 drop-shadow-[0_2px_14px_rgba(7,11,20,0.95)]"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.14 }}
        >
          {intro.support}
        </motion.p>
        <motion.div
          className="flex flex-wrap items-center gap-3"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.2 }}
        >
          <Link
            to="/chapter/malware/1"
            className="inline-flex items-center rounded-xl bg-[var(--teal)] text-[#06201c] font-semibold px-5 py-3 hover:brightness-110 transition shadow-[0_8px_30px_rgba(62,207,191,0.25)]"
          >
            Start the walkthrough
          </Link>
          <a
            href={intro.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center rounded-xl border border-[var(--line)] bg-[rgba(7,11,20,0.55)] backdrop-blur-sm px-5 py-3 text-[var(--muted)] hover:text-[var(--text)] hover:border-[var(--teal)]/40 transition"
          >
            {intro.sourceLabel} ↗
          </a>
          <span className="text-sm text-[var(--muted)] ml-1 w-full sm:w-auto">
            {allAttackCount()} patterns · educational only
          </span>
        </motion.div>
      </div>

      <div className="relative z-10 border-t border-[var(--line)] bg-[rgba(7,11,20,0.72)] backdrop-blur-md">
        <div className="mx-auto max-w-5xl px-5 py-8 grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
          {pillars.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <Link to={`/chapter/${p.id}/1`} className="block group">
                <p className="text-[var(--teal)] text-xs font-semibold tracking-wider uppercase mb-1">
                  Chapter {i + 1}
                </p>
                <h2 className="text-lg font-semibold group-hover:text-[var(--amber)] transition">{p.title}</h2>
                <p className="text-sm text-[var(--muted)] mt-1 leading-relaxed">{p.blurb}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
