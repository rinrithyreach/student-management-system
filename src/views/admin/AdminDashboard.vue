<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { db } from '@/store/db.js'

const stats = computed(() => ({
  students: db.users.filter((u) => u.role === 'student').length,
  teachers: db.users.filter((u) => u.role === 'teacher').length,
  subjects: db.subjects.length,
  classes: db.classes.length,
  pendingLeave: db.leaveRequests.filter((l) => l.status === 'pending').length,
}))

const cards = computed(() => [
  { label: 'Students', value: stats.value.students, to: '/admin/users', color: '#198754' },
  { label: 'Teachers', value: stats.value.teachers, to: '/admin/users', color: '#0d6efd' },
  { label: 'Subjects', value: stats.value.subjects, to: '/admin/subjects', color: '#fd7e14' },
  { label: 'Classes', value: stats.value.classes, to: '/admin/classes', color: '#6f42c1' },
])
</script>

<template>
  <div>
    <div class="mb-4">
      <h1 class="h3 mb-1">Admin Dashboard</h1>
      <p class="text-muted mb-0">Overview of the whole system</p>
    </div>

    <div class="row g-3">
      <div v-for="c in cards" :key="c.label" class="col-6 col-lg-3">
        <RouterLink :to="c.to" class="card text-decoration-none text-body h-100 position-relative overflow-hidden">
          <div class="stat-bar" :style="{ background: c.color }"></div>
          <div class="card-body">
            <div class="stat-val">{{ c.value }}</div>
            <div class="stat-label">{{ c.label }}</div>
          </div>
        </RouterLink>
      </div>
    </div>

    <div class="card mt-4">
      <div class="card-body">
        <h2 class="h5">Quick actions</h2>
        <p class="text-muted">As the diagram shows, the admin sets up the system.</p>
        <div class="d-flex gap-2 flex-wrap">
          <RouterLink class="btn btn-primary" to="/admin/subjects">+ Create Subject</RouterLink>
          <RouterLink class="btn btn-primary" to="/admin/classes">+ Create Class</RouterLink>
          <RouterLink class="btn btn-outline-secondary" to="/admin/users">+ Add User</RouterLink>
        </div>
        <p v-if="stats.pendingLeave" class="text-muted mt-3 mb-0">
          ✉ {{ stats.pendingLeave }} leave request(s) currently pending review by teachers.
        </p>
      </div>
    </div>
  </div>
</template>
