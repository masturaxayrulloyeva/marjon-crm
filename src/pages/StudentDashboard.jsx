import {
  AlertTriangle,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  TrendingUp,
  XCircle,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import { useApp } from '../context/appContextValue'
import {
  calculateStudentStats,
  formatDateUz,
  getPaymentStatusMeta,
  getScoreColorClasses,
  makeRecordKey,
} from '../utils/helpers'

export default function StudentDashboard() {
  const { data, session, logout } = useApp()

  const student = data.students.find((s) => s.id === session?.studentId)

  if (!student) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <p className="text-base font-semibold text-slate-900">
            O&apos;quvchi ma&apos;lumotlari topilmadi
          </p>
          <button
            type="button"
            onClick={logout}
            className="mt-4 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
          >
            Kirish sahifasiga qaytish
          </button>
        </div>
      </div>
    )
  }

  const group = data.groups.find((g) => g.id === student.groupId)
  const groupLessons = data.lessons
    .filter((l) => l.groupId === student.groupId)
    .sort((a, b) => a.number - b.number)

  const stats = calculateStudentStats(student.id, groupLessons, data.records)
  const paymentMeta = getPaymentStatusMeta(student.paymentStatus)

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar
        roleLabel="O'quvchi"
        userName={`${student.fullName} (#${student.code})`}
        homePath="/student"
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome banner */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#2563EB] border border-blue-200">
                Shaxsiy kabinet • Kod: #{student.code}
              </span>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
                Xush kelibsiz, {student.fullName}!
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Dars natijalaringiz, davomat va uyga vazifa ko&apos;rsatkichlaringiz
              </p>
            </div>
          </div>

          {student.status === 'left' && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-[#DC2626]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Guruhdan ketgan deb belgilangan. Sabab:{' '}
                {student.leftReason || "Ko'rsatilmagan"}
              </span>
            </div>
          )}
        </div>

        {/* Personal statistics cards */}
        <section
          aria-label="Shaxsiy statistika"
          className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wide">
                Guruhi
              </span>
              <BookOpen className="h-4 w-4 text-[#2563EB]" />
            </div>
            <p className="mt-3 text-base font-bold text-slate-900">
              {group ? group.name : 'Biriktirilmagan'}
            </p>
            {group && (
              <p className="mt-1 text-xs text-slate-500">{group.schedule}</p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wide">
                Birinchi kelgan kuni
              </span>
              <CalendarDays className="h-4 w-4 text-[#2563EB]" />
            </div>
            <p className="mt-3 text-xl font-extrabold text-slate-900">
              {formatDateUz(student.firstDate)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wide">
                To&apos;lov holati
              </span>
              <CreditCard className="h-4 w-4 text-[#2563EB]" />
            </div>
            <div className="mt-3">
              <span
                className={`inline-flex rounded-lg border px-3 py-1 text-sm font-bold ${paymentMeta.className}`}
              >
                {paymentMeta.label}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wide">
                Umumiy davomat
              </span>
              <ClipboardCheck className="h-4 w-4 text-[#16A34A]" />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-slate-900">
              {stats.attendancePercent}%
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {stats.attendedCount} / {stats.recordedCount} darsga keldi
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wide">
                Umumiy vazifa foizi
              </span>
              <TrendingUp className="h-4 w-4 text-[#2563EB]" />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-slate-900">
              {stats.averageHomework}%
            </p>
            <p className="mt-1 text-xs text-slate-500">
              O&apos;rtacha baho ko&apos;rsatkichi
            </p>
          </div>
        </section>

        {/* Daily lesson results table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-lg font-bold text-slate-900">
              Kunlik darslar natijalari
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Har bir dars bo&apos;yicha davomat, uyga vazifa foizi va o&apos;qituvchi izohi
            </p>
          </div>

          {groupLessons.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Hozircha darslar kiritilmagan.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-3.5">Dars</th>
                    <th className="px-6 py-3.5">Sana</th>
                    <th className="px-6 py-3.5">Mavzu</th>
                    <th className="px-6 py-3.5">Davomat</th>
                    <th className="px-6 py-3.5">Uyga vazifa</th>
                    <th className="px-6 py-3.5">O&apos;qituvchi izohi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {groupLessons.map((lesson) => {
                    const record = data.records[makeRecordKey(lesson.id, student.id)]
                    const scoreColors = getScoreColorClasses(record)

                    return (
                      <tr key={lesson.id} className="hover:bg-slate-50/70">
                        <td className="px-6 py-4 font-bold text-[#2563EB]">
                          {lesson.number}-DARS
                        </td>
                        <td className="px-6 py-4 font-medium text-slate-600">
                          {formatDateUz(lesson.date)}
                        </td>
                        <td className="px-6 py-4 font-semibold text-slate-900">
                          {lesson.topic}
                        </td>
                        <td className="px-6 py-4">
                          {!record ? (
                            <span className="text-xs font-medium text-slate-400">
                              Belgilanmagan
                            </span>
                          ) : record.attended ? (
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-green-200 bg-green-50 px-2.5 py-1 text-xs font-bold text-[#16A34A]">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Keldi
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-bold text-[#DC2626]">
                              <XCircle className="h-3.5 w-3.5" />
                              Kelmadi
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {!record ? (
                            <span className="text-xs font-medium text-slate-400">—</span>
                          ) : (
                            <span
                              className={`inline-flex rounded-lg border px-2.5 py-1 text-xs font-extrabold ${scoreColors.badge}`}
                            >
                              {record.homeworkPercent}%
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {record?.comment ? (
                            record.comment
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
