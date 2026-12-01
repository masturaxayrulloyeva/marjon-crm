import { GraduationCap, LogOut, ShieldCheck, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/appContextValue'

export default function Navbar({ roleLabel, userName, homePath = '/' }) {
  const { logout, session } = useApp()

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to={homePath} className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-sm transition group-hover:bg-blue-700">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-slate-900">
                Marjon
              </span>
              <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-[#2563EB] border border-blue-200">
                CRM / LMS
              </span>
            </div>
            <p className="text-xs text-slate-500">
              O&apos;quv markazi boshqaruv tizimi
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 sm:flex">
            {session?.role === 'admin' ? (
              <ShieldCheck className="h-4 w-4 text-[#2563EB]" />
            ) : (
              <User className="h-4 w-4 text-[#2563EB]" />
            )}
            <div className="text-right">
              <span className="text-xs font-medium text-slate-500">
                {roleLabel}:{' '}
              </span>
              <span className="text-sm font-semibold text-slate-900">
                {userName}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Chiqish</span>
          </button>
        </div>
      </div>
    </header>
  )
}
