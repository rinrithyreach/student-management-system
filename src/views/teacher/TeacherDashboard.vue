<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { db, subjectName } from '@/store/db.js'
import { currentUser } from '@/store/auth.js'

const myClasses = computed(() => db.classes.filter((c) => c.teacherId === currentUser.value?.id))

const myStudentCount = computed(() => {
  const ids = new Set()
  myClasses.value.forEach((c) => c.studentIds.forEach((s) => ids.add(s)))
  return ids.size
})

const myClassIds = computed(() => myClasses.value.map((c) => c.id))
const pendingLeave = computed(() =>
  db.leaveRequests.filter(
    (l) => l.status === 'pending' && (l.classId === null || myClassIds.value.includes(l.classId)),
  ).length,
)
</script>

<template>
  <div>
    <div class="mb-4">
      <h1 class="h3 mb-1">Welcome, {{ currentUser?.name }}</h1>
      <p class="text-muted mb-0">Here are the classes you teach</p>
    </div>

    <div class="row g-3">
      <div class="col-6 col-lg-4">
        <div class="card h-100"><div class="card-body"><div class="stat-val">{{ myClasses.length }}</div><div class="stat-label">My Classes</div></div></div>
      </div>
      <div class="col-6 col-lg-4">
        <div class="card h-100"><div class="card-body"><div class="stat-val">{{ myStudentCount }}</div><div class="stat-label">My Students</div></div></div>
      </div>
      <div class="col-6 col-lg-4">
        <RouterLink to="/teacher/leave" class="card h-100 text-decoration-none text-body">
          <div class="card-body"><div class="stat-val">{{ pendingLeave }}</div><div class="stat-label">Pending Leave</div></div>
        </RouterLink>
      </div>
    </div>

    <div class="card mt-4">
      <div class="card-body">
        <h2 class="h5 mb-3">My classes</h2>
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr><th>Class</th><th>Subject</th><th>Students</th><th></th></tr>
            </thead>
            <tbody>
              <tr v-for="c in myClasses" :key="c.id">
                <td><strong>{{ c.name }}</strong></td>
                <td>{{ subjectName(c.subjectId) }}</td>
                <td>{{ c.studentIds.length }}</td>
                <td><RouterLink class="btn btn-outline-primary btn-sm" to="/teacher/scores">Enter scores</RouterLink></td>
              </tr>
              <tr v-if="!myClasses.length">
                <td colspan="4" class="text-center text-muted py-4">You have no classes assigned yet. Ask the admin to assign you.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
