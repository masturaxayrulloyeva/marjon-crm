import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calendar,
  FolderPlus,
  Layers,
  RotateCcw,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Modal from '../components/Modal'
import Navbar from '../components/Navbar'
import { useApp } from '../context/appContextValue'
import { calculateStudentStats } from '../utils/helpers'

export default function AdminDashboard() {
  const {
    data,
    nextSuggestedStudentCode,
    addGroup,
    addStudent,
    resetDemoData,
  } = useApp()

  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false)
  const [groupForm, setGroupForm] = useState({
    name: '',
    teacher: '',
    schedule: '',
  })

  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false)
  const [studentForm, setStudentForm] = useState(() => ({
    fullName: '',
    groupId: data.groups[0]?.id || '',
    code: nextSuggestedStudentCode,
    firstDate: new Date().toISOString().slice(0, 10),
    paymentStatus: 'paid',
  }))
  const [studentError, setStudentError] = useState('')

  const totalGroups = data.groups.length
  const activeStudentsCount = data.students.filter((s) => s.status === 'active').length
  const leftStudentsCount = data.students.filter((s) => s.status === 'left').length
  const totalLessonsCount = data.lessons.length

  const statCards = [
    {
      label: 'Guruhlar soni',
      value: totalGroups,
      icon: Layers,
      iconBg: 'bg-blue-50 text-[#2563EB]',
      border: 'border-slate-200',
    },
    {
      label: "Faol o'quvchilar",
      value: activeStudentsCount,
      icon: UserCheck,
      iconBg: 'bg-green-50 text-[#16A34A]',
      border: 'border-slate-200',
    },
    {
      label: "Ketgan o'quvchilar",
      value: leftStudentsCount,
      icon: UserMinus,
      iconBg: 'bg-red-50 text-[#DC2626]',
      border: 'border-slate-200',
    },
    {
      label: 'Jami darslar',
      value: totalLessonsCount,
      icon: BookOpen,
      iconBg: 'bg-indigo-50 text-indigo-600',
      border: 'border-slate-200',
    },
  ]

  const openStudentModal = () => {
    setStudentForm({
      fullName: '',
      groupId: data.groups[0]?.id || '',
      code: nextSuggestedStudentCode,
      firstDate: new Date().toISOString().slice(0, 10),
      paymentStatus: 'paid',
    })
    setStudentError('')
    setIsStudentModalOpen(true)
  }

  const handleCreateGroup = (e) => {
    e.preventDefault()
    if (!groupForm.name.trim()) return
    addGroup(groupForm)
    setGroupForm({ name: '', teacher: '', schedule: '' })
    setIsGroupModalOpen(false)
  }

  const handleCreateStudent = (e) => {
    e.preventDefault()
    if (!studentForm.fullName.trim() || !studentForm.groupId || !studentForm.code.trim()) {
      setStudentError("Barcha majburiy maydonlarni to'ldiring.")
      return
    }
    const res = addStudent(studentForm)
    if (!res.ok) {
      setStudentError(res.error)
      return
    }
    setIsStudentModalOpen(false)
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar roleLabel="Rol" userName="Boshqaruvchi (2026)" homePath="/admin" />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Top Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Boshqaruv paneli
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              O&apos;quv markazi ko&apos;rsatkichlari, guruhlar va o&apos;quvchilar boshqaruvi
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={resetDemoData}
              title="Namuna ma'lumotlarni asl holiga qaytarish"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">Tiklash</span>
            </button>

            <button
              type="button"
              onClick={() => setIsGroupModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#2563EB] bg-white px-4 py-2.5 text-sm font-semibold text-[#2563EB] shadow-xs transition hover:bg-blue-50 cursor-pointer"
            >
              <FolderPlus className="h-4 w-4" />
              <span>+ Yangi guruh</span>
            </button>

            <button
              type="button"
              onClick={openStudentModal}
              disabled={data.groups.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              <UserPlus className="h-4 w-4" />
              <span>+ Yangi o&apos;quvchi</span>
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <section aria-label="Umumiy statistika" className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon
            return (
              <div
                key={stat.label}
                className={`rounded-2xl border ${stat.border} bg-white p-5 shadow-xs`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600">
                    {stat.label}
                  </span>
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.iconBg}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                  {stat.value}
                </p>
              </div>
            )
          })}
        </section>

        {/* Groups Grid */}
        <section aria-label="Guruhlar ro'yxati">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Guruhlar ({data.groups.length})
            </h2>
            <span className="text-xs font-medium text-slate-500">
              Jurnalga o&apos;tish uchun guruh kartochkasini bosing
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.groups.map((group) => {
              const groupStudents = data.students.filter((s) => s.groupId === group.id)
              const activeInGroup = groupStudents.filter((s) => s.status === 'active').length
              const leftInGroup = groupStudents.filter((s) => s.status === 'left').length
              const groupLessons = data.lessons.filter((l) => l.groupId === group.id)

              const activeStats = groupStudents
                .filter((s) => s.status === 'active')
                .map((s) => calculateStudentStats(s.id, groupLessons, data.records))
                .filter((st) => st.recordedCount > 0)

              const avgGroupHomework =
                activeStats.length > 0
                  ? Math.round(
                      activeStats.reduce((sum, st) => sum + st.averageHomework, 0) /
                        activeStats.length
                    )
                  : 0

              return (
                <Link
                  key={group.id}
                  to={`/admin/group/${group.id}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-[#2563EB] hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#2563EB]">
                        {group.name}
                      </h3>
                      <span className="shrink-0 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#2563EB] border border-blue-200">
                        {groupLessons.length} dars
                      </span>
                    </div>

                    <p className="mt-1.5 text-sm font-medium text-slate-600">
                      O&apos;qituvchi: <span className="text-slate-800">{group.teacher}</span>
                    </p>

                    <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      <span>{group.schedule}</span>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#16A34A]">
                          <Users className="h-4 w-4" />
                          {activeInGroup} faol
                        </span>
                        {leftInGroup > 0 && (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#DC2626]">
                            {leftInGroup} ketgan
                          </span>
                        )}
                      </div>

                      <span className="text-xs font-semibold text-slate-600">
                        O&apos;rtacha vazifa:{' '}
                        <span className="text-slate-900">{avgGroupHomework}%</span>
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-[#2563EB] transition group-hover:bg-blue-50">
                      <span>Guruh jurnalini ochish</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      </main>

      {/* Modal: Yangi guruh */}
      <Modal
        isOpen={isGroupModalOpen}
        onClose={() => setIsGroupModalOpen(false)}
        title="Yangi guruh qo'shish"
        subtitle="Yangi o'quv guruhining asosiy ma'lumotlarini kiriting"
      >
        <form onSubmit={handleCreateGroup} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">
              Guruh nomi *
            </label>
            <input
              type="text"
              required
              value={groupForm.name}
              onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
              placeholder="Masalan: 103-Guruh Ingliz tili"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-4 focus:ring-blue-500/15"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">
              O&apos;qituvchi F.I.Sh.
            </label>
            <input
              type="text"
              value={groupForm.teacher}
              onChange={(e) => setGroupForm({ ...groupForm, teacher: e.target.value })}
              placeholder="Masalan: Malika Olimova"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-4 focus:ring-blue-500/15"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">
              Dars kunlari va vaqti
            </label>
            <input
              type="text"
              value={groupForm.schedule}
              onChange={(e) => setGroupForm({ ...groupForm, schedule: e.target.value })}
              placeholder="Masalan: Du / Chor / Ju • 10:00"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-4 focus:ring-blue-500/15"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setIsGroupModalOpen(false)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              Saqlash
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Yangi o'quvchi */}
      <Modal
        isOpen={isStudentModalOpen}
        onClose={() => setIsStudentModalOpen(false)}
        title="Yangi o'quvchi qo'shish"
        subtitle="O'quvchiga guruh va shaxsiy kirish kodi biriktiring"
      >
        <form onSubmit={handleCreateStudent} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">
              F.I.Sh. *
            </label>
            <input
              type="text"
              required
              value={studentForm.fullName}
              onChange={(e) => setStudentForm({ ...studentForm, fullName: e.target.value })}
              placeholder="Masalan: Dilshodbek Tursunov"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-4 focus:ring-blue-500/15"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                Guruh *
              </label>
              <select
                value={studentForm.groupId}
                onChange={(e) => setStudentForm({ ...studentForm, groupId: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-4 focus:ring-blue-500/15"
              >
                {data.groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                Kirish kodi *
              </label>
              <input
                type="text"
                required
                value={studentForm.code}
                onChange={(e) => {
                  setStudentForm({ ...studentForm, code: e.target.value })
                  if (studentError) setStudentError('')
                }}
                placeholder="Masalan: 1008"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-4 focus:ring-blue-500/15"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                Birinchi kelgan kuni
              </label>
              <input
                type="date"
                value={studentForm.firstDate}
                onChange={(e) => setStudentForm({ ...studentForm, firstDate: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-4 focus:ring-blue-500/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                To&apos;lov holati
              </label>
              <select
                value={studentForm.paymentStatus}
                onChange={(e) =>
                  setStudentForm({ ...studentForm, paymentStatus: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-4 focus:ring-blue-500/15"
              >
                <option value="paid">To&apos;langan</option>
                <option value="debt">Qarzdor</option>
                <option value="pending">Kutilmoqda</option>
              </select>
            </div>
          </div>

          {studentError && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-[#DC2626]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{studentError}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setIsStudentModalOpen(false)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              Qo&apos;shish
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
