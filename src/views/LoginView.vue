<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '@/store/auth.js'

const router = useRouter()
const email = ref('')
const password = ref('')
const error = ref('')

const demos = [
  { role: 'Admin', email: 'admin@sms.edu', password: 'admin123' },
  { role: 'Teacher', email: 'teacher@sms.edu', password: 'teacher123' },
  { role: 'Student', email: 'student@sms.edu', password: 'student123' },
]

function submit() {
  error.value = ''
  try {
    const user = login(email.value, password.value)
    router.push(
      user.role === 'admin' ? '/admin' : user.role === 'teacher' ? '/teacher' : '/student',
    )
  } catch (e) {
    error.value = e.message
  }
}

function useDemo(d) {
  email.value = d.email
  password.value = d.password
  submit()
}
</script>

<template>
  <div class="auth-wrap">
    <div class="card shadow-sm" style="width: 100%; max-width: 400px">
      <div class="card-body p-4">
        <div class="text-center mb-4">
          <div class="logo-badge">SMS</div>
          <h1 class="h5 mt-3 mb-1">Student Management System</h1>
          <p class="text-muted mb-0">Sign in to continue</p>
        </div>

        <form @submit.prevent="submit">
          <div class="mb-3">
            <label class="form-label">Email</label>
            <input v-model="email" type="email" class="form-control" placeholder="you@sms.edu" autocomplete="username" />
          </div>
          <div class="mb-3">
            <label class="form-label">Password</label>
            <input v-model="password" type="password" class="form-control" placeholder="••••••••" autocomplete="current-password" />
          </div>
          <div v-if="error" class="alert alert-danger py-2 px-3">{{ error }}</div>
          <button class="btn btn-primary w-100" type="submit">Sign in</button>
        </form>

        <div class="mt-4 pt-3 border-top">
          <div class="text-center text-muted small mb-2">Quick demo login</div>
          <div class="d-flex gap-2 justify-content-center">
            <button v-for="d in demos" :key="d.role" class="btn btn-outline-primary btn-sm" @click="useDemo(d)">
              {{ d.role }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
