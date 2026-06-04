// Authentication state — tracks the currently logged-in user.
import { reactive, computed, watch } from 'vue'
import { db } from './db.js'

const SESSION_KEY = 'sms_session_v1'

const state = reactive({
  userId: localStorage.getItem(SESSION_KEY) || null,
})

watch(
  () => state.userId,
  (id) => {
    if (id) localStorage.setItem(SESSION_KEY, id)
    else localStorage.removeItem(SESSION_KEY)
  },
)

export const currentUser = computed(() =>
  state.userId ? db.users.find((u) => u.id === state.userId) ?? null : null,
)

export const isLoggedIn = computed(() => !!currentUser.value)
export const role = computed(() => currentUser.value?.role ?? null)

export function login(email, password) {
  const user = db.users.find(
    (u) => u.email.toLowerCase() === String(email).toLowerCase().trim() && u.password === password,
  )
  if (!user) throw new Error('Invalid email or password.')
  state.userId = user.id
  return user
}

export function logout() {
  state.userId = null
}
