import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Edit3,
  MessageSquare,
  Plus,
  XCircle,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Modal from '../components/Modal'
import Navbar from '../components/Navbar'
import { useApp } from '../context/appContextValue'
import {
  calculateStudentStats,
  formatDateUz,
  getPaymentStatusMeta,
  getScoreColorClasses,
  makeRecordKey,
} from '../utils/helpers'

export default function GroupJournalPage() {
  const { groupId } = useParams()
  const { data, addLesson, upsertRecord, updateStudent } = useApp()

  const group = data.groups.find((g) => g.id === groupId)
  const groupStudents = data.students.filter((s) => s.groupId === groupId)
  const groupLessons = data.lessons
    .filter((l) => l.groupId === groupId)
    .sort((a, b) => a.number - b.number)

  // Cell Modal state
  const [selectedCell, setSelectedCell] = useState(null)
  const [cellForm, setCellForm] = useState({
    attended: true,
    homeworkPercent: 100,
    comment: '',
  })

  // Add Lesson Modal state
  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false)
  const [lessonForm, setLessonForm] = useState(() => ({
    date: new Date().toISOString().slice(0, 10),
    topic: '',
  }))

  // Edit Student Status Modal state
  const [editingStudent, setEditingStudent] = useState(null)
  const [studentEditForm, setStudentEditForm] = useState({
    status: 'active',
    leftReason: '',
    paymentStatus: 'paid',
  })

  if (!group) {
    return (
      <div className="min-h-screen bg-[#F8FAFC]">
        <Navbar roleLabel="Rol" userName="Boshqaruvchi (2026)" homePath="/admin" />
        <main className="mx-auto max-w-3xl px-4 py-16 text-center">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
            <h1 className="text-xl font-bold text-slate-900">Guruh topilmadi</h1>
            <p className="mt-2 text-sm text-slate-600">
              Ushbu guruh mavjud emas yoki o&apos;chirilgan.
            </p>
            <Link
              to="/admin"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Boshqaruv paneliga qaytish</span>
            </Link>
          </div>
        </main>
      </div>
    )
  }

  const openCellModal = (student, lesson) => {
    const existing = data.records[makeRecordKey(lesson.id, student.id)]
    setSelectedCell({ student, lesson })
    setCellForm({
      attended: existing ? existing.attended : true,
      homeworkPercent: existing ? existing.homeworkPercent : 100,
      comment: existing ? existing.comment : '',
    })
  }

  const handleSaveCell = (e) => {
    e.preventDefault()
    if (!selectedCell) return
    upsertRecord({
      lessonId: selectedCell.lesson.id,
      studentId: selectedCell.student.id,
      attended: cellForm.attended,
      homeworkPercent: cellForm.homeworkPercent,
      comment: cellForm.comment,
    })
    setSelectedCell(null)
  }

  const handleAddLesson = (e) => {
    e.preventDefault()
    if (!lessonForm.topic.trim()) return
    addLesson({
      groupId: group.id,
      date: lessonForm.date,
      topic: lessonForm.topic,
    })
    setLessonForm({
      date: new Date().toISOString().slice(0, 10),
      topic: '',
    })
    setIsLessonModalOpen(false)
  }

  const openEditStudentModal = (student) => {
    setEditingStudent(student)
    setStudentEditForm({
      status: student.status,
      leftReason: student.leftReason || '',
      paymentStatus: student.paymentStatus || 'paid',
    })
  }

  const handleSaveStudentStatus = (e) => {
    e.preventDefault()
    if (!editingStudent) return
    updateStudent(editingStudent.id, {
      status: studentEditForm.status,
      leftReason:
        studentEditForm.status === 'left'
          ? studentEditForm.leftReason.trim() || "Sababi ko'rsatilmagan"
          : '',
      paymentStatus: studentEditForm.paymentStatus,
    })
    setEditingStudent(null)
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar roleLabel="Rol" userName="Boshqaruvchi (2026)" homePath="/admin" />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Top breadcrumb & group header */}
        <div className="mb-6">
          <Link
            to="/admin"
            className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-[#2563EB]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Boshqaruv paneliga qaytish</span>
          </Link>

          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                  {group.name}
                </h1>
                <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#2563EB] border border-blue-200">
                  {groupStudents.length} o&apos;quvchi
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-600">
                <span>
                  O&apos;qituvchi:{' '}
                  <strong className="font-semibold text-slate-900">
                    {group.teacher}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  {group.schedule}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsLessonModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>+ Yangi dars</span>
            </button>
          </div>
        </div>

        {/* Color legend */}
        <div className="mb-4 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-700">
          <span className="text-slate-500">Uyga vazifa rangi:</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm border border-green-300 bg-green-100" />
            <span className="text-[#16A34A]">80–100% (Yashil)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm border border-amber-300 bg-amber-100" />
            <span className="text-amber-700">50–79% (Sariq)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm border border-red-300 bg-red-100" />
            <span className="text-[#DC2626]">0–49% (Qizil)</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-500">
            <span className="h-3 w-3 rounded-sm border border-dashed border-slate-300 bg-slate-50" />
            Belgilanmagan
          </span>
        </div>

        {/* Journal Matrix Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          {groupStudents.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-base font-semibold text-slate-800">
                Bu guruhda hali o&apos;quvchilar yo&apos;q
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Boshqaruv panelidan &quot;+ Yangi o&apos;quvchi&quot; tugmasi orqali o&apos;quvchi qo&apos;shing.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="sticky left-0 z-20 min-w-[270px] border-r border-slate-200 bg-slate-50 px-5 py-4 align-top">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        O&apos;quvchilar
                      </div>
                      <div className="mt-1 text-xs font-medium text-slate-500">
                        F.I.Sh., kod va o&apos;rtacha vazifa %
                      </div>
                    </th>

                    {groupLessons.map((lesson) => (
                      <th
                        key={lesson.id}
                        className="min-w-[165px] border-r border-slate-200 px-4 py-3.5 align-top last:border-r-0"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-extrabold text-[#2563EB] border border-blue-200">
                            {lesson.number}-DARS
                          </span>
                          <span className="text-xs font-medium text-slate-500">
                            {formatDateUz(lesson.date)}
                          </span>
                        </div>
                        <p className="mt-2 line-clamp-2 text-xs font-semibold text-slate-800">
                          {lesson.topic}
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {groupStudents.map((student) => {
                    const stats = calculateStudentStats(
                      student.id,
                      groupLessons,
                      data.records
                    )
                    const paymentMeta = getPaymentStatusMeta(student.paymentStatus)
                    const isLeft = student.status === 'left'

                    return (
                      <tr
                        key={student.id}
                        className={isLeft ? 'bg-red-50/20' : 'hover:bg-slate-50/70'}
                      >
                        <td className="sticky left-0 z-10 border-r border-slate-200 bg-white px-5 py-4 align-top">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`text-sm font-bold ${
                                    isLeft ? 'text-slate-700' : 'text-slate-900'
                                  }`}
                                >
                                  {student.fullName}
                                </span>
                                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold text-slate-600">
                                  #{student.code}
                                </span>
                              </div>

                              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-semibold text-slate-600">
                                  O&apos;rtacha vazifa:{' '}
                                  <span className="font-bold text-slate-900">
                                    {stats.averageHomework}%
                                  </span>
                                </span>
                                <span
                                  className={`rounded-md border px-1.5 py-0.5 text-[11px] font-semibold ${paymentMeta.className}`}
                                >
                                  {paymentMeta.label}
                                </span>
                              </div>

                              {isLeft && (
                                <p className="mt-1.5 text-xs font-semibold text-[#DC2626]">
                                  Ketgan: {student.leftReason || "Sababi ko'rsatilmagan"}
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => openEditStudentModal(student)}
                              title="O'quvchi holatini tahrirlash"
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-[#2563EB] cursor-pointer"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>

                        {groupLessons.map((lesson) => {
                          const record =
                            data.records[makeRecordKey(lesson.id, student.id)]
                          const colors = getScoreColorClasses(record)

                          return (
                            <td
                              key={lesson.id}
                              className="border-r border-slate-200 p-2.5 align-middle last:border-r-0"
                            >
                              <button
                                type="button"
                                onClick={() => openCellModal(student, lesson)}
                                className={`flex w-full flex-col items-start justify-between rounded-xl border p-3 text-left transition cursor-pointer ${colors.cell}`}
                              >
                                {!record ? (
                                  <span className="w-full py-2 text-center text-xs font-medium">
                                    + Belgilash
                                  </span>
                                ) : (
                                  <>
                                    <div className="flex w-full items-center justify-between gap-1">
                                      <span className="inline-flex items-center gap-1 text-xs font-bold">
                                        {record.attended ? (
                                          <>
                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                            Keldi
                                          </>
                                        ) : (
                                          <>
                                            <XCircle className="h-3.5 w-3.5" />
                                            Kelmadi
                                          </>
                                        )}
                                      </span>
                                      <span className="text-sm font-extrabold">
                                        {record.homeworkPercent}%
                                      </span>
                                    </div>

                                    {record.comment && (
                                      <div className="mt-1.5 flex w-full items-center gap-1 text-[11px] opacity-85">
                                        <MessageSquare className="h-3 w-3 shrink-0" />
                                        <span className="truncate">
                                          {record.comment}
                                        </span>
                                      </div>
                                    )}
                                  </>
                                )}
                              </button>
                            </td>
                          )
                        })}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Modal: Dars natijasini kiritish */}
      <Modal
        isOpen={Boolean(selectedCell)}
        onClose={() => setSelectedCell(null)}
        title={
          selectedCell
            ? `${selectedCell.student.fullName} — ${selectedCell.lesson.number}-DARS`
            : ''
        }
        subtitle={
          selectedCell
            ? `${formatDateUz(selectedCell.lesson.date)} • ${selectedCell.lesson.topic}`
            : ''
        }
      >
        <form onSubmit={handleSaveCell} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800">
              Davomat holati
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  setCellForm((prev) => ({
                    ...prev,
                    attended: true,
                    homeworkPercent: prev.homeworkPercent === 0 ? 80 : prev.homeworkPercent,
                  }))
                }
                className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition cursor-pointer ${
                  cellForm.attended
                    ? 'border-[#16A34A] bg-green-50 text-[#16A34A]'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Keldi</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setCellForm((prev) => ({
                    ...prev,
                    attended: false,
                    homeworkPercent: 0,
                  }))
                }
                className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition cursor-pointer ${
                  !cellForm.attended
                    ? 'border-[#DC2626] bg-red-50 text-[#DC2626]'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <XCircle className="h-4 w-4" />
                <span>Kelmadi</span>
              </button>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="hw-percent"
                className="text-sm font-semibold text-slate-800"
              >
                Uyga vazifa (%)
              </label>
              <span
                className={`rounded-md border px-2.5 py-0.5 text-xs font-bold ${
                  getScoreColorClasses({ homeworkPercent: cellForm.homeworkPercent }).badge
                }`}
              >
                {cellForm.homeworkPercent}%
              </span>
            </div>

            <div className="flex items-center gap-4">
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={cellForm.homeworkPercent}
                onChange={(e) =>
                  setCellForm({
                    ...cellForm,
                    homeworkPercent: Number(e.target.value),
                  })
                }
                className="h-2 w-full cursor-pointer accent-[#2563EB]"
              />
              <input
                id="hw-percent"
                type="number"
                min="0"
                max="100"
                value={cellForm.homeworkPercent}
                onChange={(e) => {
                  const val = Math.max(0, Math.min(100, Number(e.target.value) || 0))
                  setCellForm({ ...cellForm, homeworkPercent: val })
                }}
                className="w-20 rounded-xl border border-slate-300 px-3 py-2 text-center text-sm font-bold text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-4 focus:ring-blue-500/15"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="lesson-comment"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              Izoh
            </label>
            <textarea
              id="lesson-comment"
              rows={3}
              value={cellForm.comment}
              onChange={(e) => setCellForm({ ...cellForm, comment: e.target.value })}
              placeholder="O'quvchining darsdagi faolligi yoki vazifa bo'yicha izoh..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-4 focus:ring-blue-500/15"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setSelectedCell(null)}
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

      {/* Modal: Yangi dars qo'shish */}
      <Modal
        isOpen={isLessonModalOpen}
        onClose={() => setIsLessonModalOpen(false)}
        title="Yangi dars qo'shish"
        subtitle={`${group.name} guruhiga ${groupLessons.length + 1}-DARS`}
      >
        <form onSubmit={handleAddLesson} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">
              Dars sanasi *
            </label>
            <input
              type="date"
              required
              value={lessonForm.date}
              onChange={(e) => setLessonForm({ ...lessonForm, date: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-4 focus:ring-blue-500/15"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">
              Dars mavzusi *
            </label>
            <input
              type="text"
              required
              value={lessonForm.topic}
              onChange={(e) => setLessonForm({ ...lessonForm, topic: e.target.value })}
              placeholder="Masalan: Tengsizliklar sistemasi"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-4 focus:ring-blue-500/15"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setIsLessonModalOpen(false)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              Darsni qo&apos;shish
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: O'quvchi holatini tahrirlash */}
      <Modal
        isOpen={Boolean(editingStudent)}
        onClose={() => setEditingStudent(null)}
        title={editingStudent ? editingStudent.fullName : ''}
        subtitle="O'quvchi holati va to'lov ma'lumotini yangilash"
      >
        <form onSubmit={handleSaveStudentStatus} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">
              O&apos;qish holati
            </label>
            <select
              value={studentEditForm.status}
              onChange={(e) =>
                setStudentEditForm({ ...studentEditForm, status: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-4 focus:ring-blue-500/15"
            >
              <option value="active">Faol</option>
              <option value="left">Ketgan</option>
            </select>
          </div>

          {studentEditForm.status === 'left' && (
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[#DC2626]">
                Ketish sababi
              </label>
              <input
                type="text"
                required
                value={studentEditForm.leftReason}
                onChange={(e) =>
                  setStudentEditForm({
                    ...studentEditForm,
                    leftReason: e.target.value,
                  })
                }
                placeholder="Masalan: Vaqti to'g'ri kelmadi"
                className="w-full rounded-xl border border-red-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#DC2626] focus:outline-none focus:ring-4 focus:ring-red-500/15"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">
              To&apos;lov holati
            </label>
            <select
              value={studentEditForm.paymentStatus}
              onChange={(e) =>
                setStudentEditForm({
                  ...studentEditForm,
                  paymentStatus: e.target.value,
                })
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-4 focus:ring-blue-500/15"
            >
              <option value="paid">To&apos;langan</option>
              <option value="debt">Qarzdor</option>
              <option value="pending">Kutilmoqda</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setEditingStudent(null)}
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
    </div>
  )
}
