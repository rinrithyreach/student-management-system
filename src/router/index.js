import { createRouter, createWebHistory } from 'vue-router'
import { currentUser, role } from '@/store/auth.js'
import AppLayout from '@/components/AppLayout.vue'

function homeForRole(r) {
  if (r === 'admin') return '/admin'
  if (r === 'teacher') return '/teacher'
  if (r === 'student') return '/student'
  return '/login'
}

const routes = [
  { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue') },
  {
    path: '/',
    component: AppLayout,
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: () => homeForRole(role.value) },

      // Admin
      { path: 'admin', name: 'admin-dashboard', meta: { roles: ['admin'] }, component: () => import('@/views/admin/AdminDashboard.vue') },
      { path: 'admin/users', meta: { roles: ['admin'] }, component: () => import('@/views/admin/UsersView.vue') },
      { path: 'admin/subjects', meta: { roles: ['admin'] }, component: () => import('@/views/admin/SubjectsView.vue') },
      { path: 'admin/classes', meta: { roles: ['admin'] }, component: () => import('@/views/admin/ClassesView.vue') },

      // Teacher
      { path: 'teacher', name: 'teacher-dashboard', meta: { roles: ['teacher'] }, component: () => import('@/views/teacher/TeacherDashboard.vue') },
      { path: 'teacher/scores', meta: { roles: ['teacher'] }, component: () => import('@/views/teacher/ScoresView.vue') },
      { path: 'teacher/leave', meta: { roles: ['teacher'] }, component: () => import('@/views/teacher/LeaveReviewView.vue') },

      // Student
      { path: 'student', name: 'student-dashboard', meta: { roles: ['student'] }, component: () => import('@/views/student/StudentDashboard.vue') },
      { path: 'student/scores', meta: { roles: ['student'] }, component: () => import('@/views/student/MyScoresView.vue') },
      { path: 'student/leave', meta: { roles: ['student'] }, component: () => import('@/views/student/LeaveRequestView.vue') },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach((to) => {
  const user = currentUser.value

  if (to.meta.requiresAuth && !user) {
    return { path: '/login' }
  }
  if (to.path === '/login' && user) {
    return homeForRole(user.role)
  }
  // Role enforcement: send users back to their own home if they try to open
  // a page that belongs to a different role.
  if (user && to.meta.roles && !to.meta.roles.includes(user.role)) {
    return homeForRole(user.role)
  }
  return true
})

export default router
