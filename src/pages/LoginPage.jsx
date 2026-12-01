import { AlertCircle, ArrowRight, GraduationCap, KeyRound, ShieldCheck, UserCheck } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/appContextValue'

const QUICK_CODES = [
  { code: '2026', label: 'Boshqaruvchi', icon: ShieldCheck },
  { code: '1001', label: "O'quvchi (Jasurbek)", icon: UserCheck },
  { code: '1002', label: "O'quvchi (Madina)", icon: UserCheck },
]

export default function LoginPage() {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const { loginWithCode } = useApp()
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    const res = loginWithCode(code)
    if (!res.ok) {
      setError(res.error)
      return
    }
    setError('')
    navigate(res.session.role === 'admin' ? '/admin' : '/student', { replace: true })
  }

  const handleQuickLogin = (quickCode) => {
    setCode(quickCode)
    const res = loginWithCode(quickCode)
    if (res.ok) {
      setError('')
      navigate(res.session.role === 'admin' ? '/admin' : '/student', { replace: true })
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2563EB] text-white shadow-md shadow-blue-600/20">
            <GraduationCap className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Marjon o&apos;quv markazi
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            CRM va LMS tizimiga maxsus kod orqali kiring
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="access-code"
                className="mb-2 block text-sm font-semibold text-slate-800"
              >
                Kirish kodi
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  id="access-code"
                  type="text"
                  inputMode="numeric"
                  autoFocus
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value)
                    if (error) setError('')
                  }}
                  placeholder="Masalan: 2026 yoki 1001"
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-base font-semibold tracking-wider text-slate-900 placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-4 focus:ring-blue-500/15"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-[#DC2626]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/25 cursor-pointer"
            >
              <span>Tizimga kirish</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 border-t border-slate-200 pt-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Tezkor kirish (Namuna kodlar)
            </p>
            <div className="grid gap-2">
              {QUICK_CODES.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => handleQuickLogin(item.code)}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left transition hover:border-[#2563EB] hover:bg-blue-50/50 cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-[#2563EB]" />
                      <span className="text-sm font-medium text-slate-800">
                        {item.label}
                      </span>
                    </div>
                    <span className="rounded-md bg-white px-2.5 py-1 text-xs font-bold text-[#2563EB] border border-slate-200">
                      {item.code}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
