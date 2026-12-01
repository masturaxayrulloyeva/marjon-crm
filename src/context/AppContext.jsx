import { useEffect, useMemo, useState } from 'react'
import { ADMIN_CODE, INITIAL_DATA } from '../data/mockData'
import { makeRecordKey } from '../utils/helpers'
import { AppContext } from './appContextValue'

const DATA_STORAGE_KEY = 'marjon_crm_data_v1'
const SESSION_STORAGE_KEY = 'marjon_crm_session_v1'

function loadInitialData() {
  try {
    const raw = localStorage.getItem(DATA_STORAGE_KEY)
    if (!raw) return INITIAL_DATA
    const parsed = JSON.parse(raw)
    if (
      parsed &&
      Array.isArray(parsed.groups) &&
      Array.isArray(parsed.students) &&
      Array.isArray(parsed.lessons) &&
      parsed.records
    ) {
      return parsed
    }
  } catch {
    // Fallback to mock data if localStorage is corrupted
  }
  return INITIAL_DATA
}

function loadInitialSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AppProvider({ children }) {
  const [data, setData] = useState(loadInitialData)
  const [session, setSession] = useState(loadInitialSession)

  useEffect(() => {
    localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(data))
  }, [data])

  useEffect(() => {
    if (session) {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY)
    }
  }, [session])

  const loginWithCode = (rawCode) => {
    const code = String(rawCode ?? '').trim()
    if (!code) {
      return { ok: false, error: 'Iltimos, kirish kodini kiriting.' }
    }

    if (code === ADMIN_CODE) {
      const nextSession = { role: 'admin' }
      setSession(nextSession)
      return { ok: true, session: nextSession }
    }

    const matchedStudent = data.students.find((s) => s.code === code)
    if (matchedStudent) {
      const nextSession = { role: 'student', studentId: matchedStudent.id }
      setSession(nextSession)
      return { ok: true, session: nextSession }
    }

    return {
      ok: false,
      error: "Kiritilgan kod topilmadi. Boshqaruvchi (2026) yoki o'quvchi kodini tekshiring.",
    }
  }

  const logout = () => {
    setSession(null)
  }

  const addGroup = ({ name, teacher, schedule }) => {
    const newGroup = {
      id: `g-${Date.now()}`,
      name: name.trim(),
      teacher: teacher.trim() || 'Belgilanmagan',
      schedule: schedule.trim() || 'Kelishilgan jadval',
    }
    setData((prev) => ({
      ...prev,
      groups: [...prev.groups, newGroup],
    }))
    return newGroup
  }

  const addStudent = ({ fullName, groupId, code, firstDate, paymentStatus }) => {
    const cleanCode = String(code).trim()
    if (cleanCode === ADMIN_CODE || data.students.some((s) => s.code === cleanCode)) {
      return { ok: false, error: "Bu kod band. Boshqa o'quvchi kodini kiriting." }
    }

    const newStudent = {
      id: `s-${Date.now()}`,
      code: cleanCode,
      fullName: fullName.trim(),
      groupId,
      firstDate: firstDate || new Date().toISOString().slice(0, 10),
      paymentStatus: paymentStatus || 'paid',
      status: 'active',
      leftReason: '',
    }

    setData((prev) => ({
      ...prev,
      students: [...prev.students, newStudent],
    }))
    return { ok: true, student: newStudent }
  }

  const updateStudent = (studentId, updates) => {
    setData((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId ? { ...s, ...updates } : s
      ),
    }))
  }

  const addLesson = ({ groupId, date, topic }) => {
    const existingGroupLessons = data.lessons.filter((l) => l.groupId === groupId)
    const nextNumber =
      existingGroupLessons.reduce((max, l) => Math.max(max, l.number), 0) + 1

    const newLesson = {
      id: `l-${Date.now()}`,
      groupId,
      number: nextNumber,
      date: date || new Date().toISOString().slice(0, 10),
      topic: topic.trim(),
    }

    setData((prev) => ({
      ...prev,
      lessons: [...prev.lessons, newLesson],
    }))
    return newLesson
  }

  const upsertRecord = ({ lessonId, studentId, attended, homeworkPercent, comment }) => {
    const key = makeRecordKey(lessonId, studentId)
    const clampedPct = Math.max(0, Math.min(100, Number(homeworkPercent) || 0))
    setData((prev) => ({
      ...prev,
      records: {
        ...prev.records,
        [key]: {
          attended: Boolean(attended),
          homeworkPercent: clampedPct,
          comment: (comment ?? '').trim(),
        },
      },
    }))
  }

  const resetDemoData = () => {
    setData(INITIAL_DATA)
    localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(INITIAL_DATA))
  }

  const nextSuggestedStudentCode = useMemo(() => {
    const numericCodes = data.students
      .map((s) => Number(s.code))
      .filter((n) => Number.isFinite(n))
    const maxCode = numericCodes.length > 0 ? Math.max(...numericCodes) : 1000
    return String(maxCode + 1)
  }, [data.students])

  const value = {
    data,
    session,
    nextSuggestedStudentCode,
    loginWithCode,
    logout,
    addGroup,
    addStudent,
    updateStudent,
    addLesson,
    upsertRecord,
    resetDemoData,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
