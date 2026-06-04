<script setup>
import { computed } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { currentUser, role, logout } from '@/store/auth.js'

const router = useRouter()

const navByRole = {
  admin: [
    { to: '/admin', label: 'Dashboard', icon: '▦' },
    { to: '/admin/users', label: 'Users', icon: '👥' },
    { to: '/admin/subjects', label: 'Subjects', icon: '📚' },
    { to: '/admin/classes', label: 'Classes', icon: '🏫' },
  ],
  teacher: [
    { to: '/teacher', label: 'Dashboard', icon: '▦' },
    { to: '/teacher/scores', label: 'Scores', icon: '✓' },
    { to: '/teacher/leave', label: 'Leave Requests', icon: '✉' },
  ],
  student: [
    { to: '/student', label: 'Dashboard', icon: '▦' },
    { to: '/student/scores', label: 'My Scores', icon: '📈' },
    { to: '/student/leave', label: 'Leave Request', icon: '✉' },
  ],
}

const links = computed(() => navByRole[role.value] ?? [])

function doLogout() {
  logout()
  router.push('/login')
}
</script>

<template>
  <div class="shell">
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-mark">SMS</div>
        <div>
          <div class="brand-title">Student</div>
          <div class="brand-sub">Management System</div>
        </div>
      </div>

      <nav class="nav-side">
        <RouterLink v-for="l in links" :key="l.to" :to="l.to">
          <span class="nav-ico">{{ l.icon }}</span>{{ l.label }}
        </RouterLink>
      </nav>

      <div class="side-foot">
        <div class="d-flex align-items-center gap-2">
          <div class="avatar">{{ (currentUser?.name || '?').charAt(0) }}</div>
          <div>
            <div class="fw-bold" style="font-size: 13px">{{ currentUser?.name }}</div>
            <span class="badge text-bg-light text-capitalize">{{ role }}</span>
          </div>
        </div>
        <button class="btn btn-light btn-sm w-100" @click="doLogout">Log out</button>
      </div>
    </aside>

    <main class="content">
      <!-- Animate every page change inside the shell. Keying by route.path
           makes the leave/enter fire on each navigation. -->
      <RouterView v-if="currentUser" v-slot="{ Component, route }">
        <Transition name="page" mode="out-in" appear>
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>
  </div>
</template>
