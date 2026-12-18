import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

interface AuthShellProps {
  badge: string
  title: string
  subtitle: string
  children: ReactNode
}

export function AuthShell({ badge, title, subtitle, children }: AuthShellProps) {
  return (
    <section className="min-h-[calc(100vh-5rem)] bg-[#f4f4f4] px-4 py-10 sm:py-14">
      <div className="mx-auto w-full max-w-lg">
        <Link
          to="/"
          className="mb-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111111] transition-colors hover:text-[#e60000]"
        >
          <ArrowLeft size={15} />
          Back to Diamond Pro Gym
        </Link>

        <div className="border-2 border-[#111111] bg-white shadow-[8px_8px_0px_0px_#111111]">
          {/* Black Brand Header */}
          <div className="border-b-2 border-[#111111] bg-[#111111] px-6 py-6 text-white sm:px-8">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center border border-white/20 bg-[#e60000] font-display text-xl font-bold tracking-wider text-white">
                  DP
                </div>
                <div>
                  <p className="font-display text-xl font-bold tracking-wider uppercase leading-none text-white">
                    Diamond Pro Gym
                  </p>
                  <p className="mt-1 text-[10px] font-bold tracking-[0.2em] uppercase text-[#ffb703]">
                    Member Portal
                  </p>
                </div>
              </div>
              <span className="border border-white/20 bg-[#e60000] px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
                {badge}
              </span>
            </div>

            <h1 className="mt-5 font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-white leading-tight">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-white/75">{subtitle}</p>
          </div>

          {/* Main Form Body */}
          <div className="p-6 sm:p-8">{children}</div>
        </div>
      </div>
    </section>
  )
}
