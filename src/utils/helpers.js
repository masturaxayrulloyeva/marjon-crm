/**
 * Returns Tailwind classes for a homework percentage cell or badge.
 * 80-100% -> green (#16A34A), 50-79% -> yellow/amber, 0-49% -> red (#DC2626).
 */
export function getScoreColorClasses(record) {
  if (!record) {
    return {
      cell: 'bg-slate-50 text-slate-400 border-dashed border-slate-300 hover:bg-slate-100 hover:border-slate-400',
      badge: 'bg-slate-100 text-slate-600 border-slate-200',
      dot: 'bg-slate-400',
    }
  }

  const pct = Number(record.homeworkPercent ?? 0)

  if (pct >= 80) {
    return {
      cell: 'bg-green-50 text-[#16A34A] border-green-300 hover:bg-green-100/80',
      badge: 'bg-green-50 text-[#16A34A] border-green-200',
      dot: 'bg-[#16A34A]',
    }
  }

  if (pct >= 50) {
    return {
      cell: 'bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100/80',
      badge: 'bg-amber-50 text-amber-700 border-amber-200',
      dot: 'bg-amber-500',
    }
  }

  return {
    cell: 'bg-red-50 text-[#DC2626] border-red-300 hover:bg-red-100/80',
    badge: 'bg-red-50 text-[#DC2626] border-red-200',
    dot: 'bg-[#DC2626]',
  }
}

export function makeRecordKey(lessonId, studentId) {
  return `${lessonId}__${studentId}`
}

export function formatDateUz(isoDate) {
  if (!isoDate) return '—'
  const parts = isoDate.split('-')
  if (parts.length !== 3) return isoDate
  return `${parts[2]}.${parts[1]}.${parts[0]}`
}

export function calculateStudentStats(studentId, groupLessons, records) {
  const entries = groupLessons
    .map((lesson) => records[makeRecordKey(lesson.id, studentId)])
    .filter(Boolean)

  if (entries.length === 0) {
    return {
      recordedCount: 0,
      attendedCount: 0,
      attendancePercent: 0,
      averageHomework: 0,
    }
  }

  const attendedCount = entries.filter((entry) => entry.attended).length
  const totalHomework = entries.reduce(
    (sum, entry) => sum + Number(entry.homeworkPercent ?? 0),
    0
  )

  return {
    recordedCount: entries.length,
    attendedCount,
    attendancePercent: Math.round((attendedCount / entries.length) * 100),
    averageHomework: Math.round(totalHomework / entries.length),
  }
}

export function getPaymentStatusMeta(paymentStatus) {
  switch (paymentStatus) {
    case 'paid':
      return {
        label: "To'langan",
        className: 'bg-green-50 text-[#16A34A] border-green-200',
      }
    case 'debt':
      return {
        label: 'Qarzdor',
        className: 'bg-red-50 text-[#DC2626] border-red-200',
      }
    default:
      return {
        label: 'Kutilmoqda',
        className: 'bg-amber-50 text-amber-700 border-amber-200',
      }
  }
}
