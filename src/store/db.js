// Simple reactive "database" persisted to localStorage.
// This makes the whole Student Management System work fully in the browser
// with no backend server required.
import { reactive, watch } from 'vue'

const STORAGE_KEY = 'sms_db_v1'

export function uid(prefix = 'id') {
  return (
    prefix +
    '_' +
    Date.now().toString(36).slice(-4) +
    Math.random().toString(36).slice(2, 8)
  )
}

function seed() {
  return {
    users: [
      { id: 'u_admin', name: 'System Admin', email: 'admin@sms.edu', password: 'admin123', role: 'admin' },
      { id: 'u_t1', name: 'John Teacher', email: 'teacher@sms.edu', password: 'teacher123', role: 'teacher' },
      { id: 'u_t2', name: 'Mary Lecturer', email: 'mary@sms.edu', password: 'teacher123', role: 'teacher' },
      { id: 'u_s1', name: 'Jane Student', email: 'student@sms.edu', password: 'student123', role: 'student' },
      { id: 'u_s2', name: 'Bob Learner', email: 'bob@sms.edu', password: 'student123', role: 'student' },
      { id: 'u_s3', name: 'Alice Pupil', email: 'alice@sms.edu', password: 'student123', role: 'student' },
    ],
    subjects: [
      { id: 'sub_math', name: 'Mathematics', code: 'MATH101' },
      { id: 'sub_eng', name: 'English', code: 'ENG101' },
      { id: 'sub_sci', name: 'Science', code: 'SCI101' },
    ],
    // A class ties together a subject, a teacher and enrolled students.
    classes: [
      {
        id: 'cls_1',
        name: 'Math - Grade 10A',
        subjectId: 'sub_math',
        teacherId: 'u_t1',
        studentIds: ['u_s1', 'u_s2'],
      },
      {
        id: 'cls_2',
        name: 'English - Grade 10A',
        subjectId: 'sub_eng',
        teacherId: 'u_t2',
        studentIds: ['u_s1', 'u_s3'],
      },
    ],
    // score: a teacher's grade for one student in one class.
    scores: [
      { id: 'sc_1', classId: 'cls_1', studentId: 'u_s1', term: 'Term 1', score: 88, updatedAt: Date.now() },
      { id: 'sc_2', classId: 'cls_1', studentId: 'u_s2', term: 'Term 1', score: 72, updatedAt: Date.now() },
    ],
    // leaveRequest: submitted by a student, reviewed by a teacher.
    leaveRequests: [
      {
        id: 'lv_1',
        studentId: 'u_s1',
        classId: 'cls_1',
        reason: 'Medical appointment',
        fromDate: '2026-06-10',
        toDate: '2026-06-11',
        status: 'pending',
        reviewedBy: null,
        reviewNote: '',
        createdAt: Date.now(),
      },
    ],
  }
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    console.warn('Failed to read DB, reseeding.', e)
  }
  return seed()
}

export const db = reactive(load())

// Persist any change automatically.
watch(
  db,
  () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  },
  { deep: true },
)

export function resetDatabase() {
  const fresh = seed()
  db.users = fresh.users
  db.subjects = fresh.subjects
  db.classes = fresh.classes
  db.scores = fresh.scores
  db.leaveRequests = fresh.leaveRequests
}

/* ---------- Lookups ---------- */
export const findUser = (id) => db.users.find((u) => u.id === id)
export const findSubject = (id) => db.subjects.find((s) => s.id === id)
export const findClass = (id) => db.classes.find((c) => c.id === id)

export const userName = (id) => findUser(id)?.name ?? 'Unknown'
export const subjectName = (id) => findSubject(id)?.name ?? '—'

export function gradeFor(score) {
  if (score === null || score === undefined || score === '') return '—'
  const n = Number(score)
  if (n >= 90) return 'A'
  if (n >= 80) return 'B'
  if (n >= 70) return 'C'
  if (n >= 60) return 'D'
  return 'F'
}

/* ---------- Users ---------- */
export function addUser({ name, email, password, role }) {
  if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error('A user with that email already exists.')
  }
  const user = { id: uid('u'), name, email, password, role }
  db.users.push(user)
  return user
}

export function updateUser(id, patch) {
  const u = findUser(id)
  if (u) Object.assign(u, patch)
}

export function deleteUser(id) {
  const i = db.users.findIndex((u) => u.id === id)
  if (i === -1) return
  // Clean up references.
  db.classes.forEach((c) => {
    if (c.teacherId === id) c.teacherId = null
    c.studentIds = c.studentIds.filter((sid) => sid !== id)
  })
  db.scores = db.scores.filter((s) => s.studentId !== id)
  db.leaveRequests = db.leaveRequests.filter((l) => l.studentId !== id)
  db.users.splice(i, 1)
}

/* ---------- Subjects ---------- */
export function addSubject({ name, code }) {
  const subject = { id: uid('sub'), name, code }
  db.subjects.push(subject)
  return subject
}
export function updateSubject(id, patch) {
  const s = findSubject(id)
  if (s) Object.assign(s, patch)
}
export function deleteSubject(id) {
  // Remove classes (and their scores) that use this subject.
  const removedClasses = db.classes.filter((c) => c.subjectId === id).map((c) => c.id)
  db.scores = db.scores.filter((s) => !removedClasses.includes(s.classId))
  db.classes = db.classes.filter((c) => c.subjectId !== id)
  db.subjects = db.subjects.filter((s) => s.id !== id)
}

/* ---------- Classes ---------- */
export function addClass({ name, subjectId, teacherId, studentIds = [] }) {
  const cls = { id: uid('cls'), name, subjectId, teacherId, studentIds: [...studentIds] }
  db.classes.push(cls)
  return cls
}
export function updateClass(id, patch) {
  const c = findClass(id)
  if (c) Object.assign(c, patch)
}
export function deleteClass(id) {
  db.scores = db.scores.filter((s) => s.classId !== id)
  db.leaveRequests = db.leaveRequests.filter((l) => l.classId !== id)
  db.classes = db.classes.filter((c) => c.id !== id)
}

/* ---------- Scores ---------- */
export function setScore({ classId, studentId, term, score }) {
  let row = db.scores.find(
    (s) => s.classId === classId && s.studentId === studentId && s.term === term,
  )
  if (row) {
    row.score = Number(score)
    row.updatedAt = Date.now()
  } else {
    row = { id: uid('sc'), classId, studentId, term, score: Number(score), updatedAt: Date.now() }
    db.scores.push(row)
  }
  return row
}
export function scoresForStudent(studentId) {
  return db.scores.filter((s) => s.studentId === studentId)
}

/* ---------- Leave Requests ---------- */
export function addLeaveRequest({ studentId, classId, reason, fromDate, toDate }) {
  const lr = {
    id: uid('lv'),
    studentId,
    classId: classId || null,
    reason,
    fromDate,
    toDate,
    status: 'pending',
    reviewedBy: null,
    reviewNote: '',
    createdAt: Date.now(),
  }
  db.leaveRequests.push(lr)
  return lr
}
export function reviewLeaveRequest(id, { status, reviewedBy, reviewNote }) {
  const lr = db.leaveRequests.find((l) => l.id === id)
  if (lr) {
    lr.status = status
    lr.reviewedBy = reviewedBy
    lr.reviewNote = reviewNote || ''
  }
}
